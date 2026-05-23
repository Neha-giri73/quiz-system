package com.quizapp.auth.service;

import com.quizapp.auth.dto.request.LoginRequest;
import com.quizapp.auth.dto.request.RegisterRequest;
import com.quizapp.auth.dto.response.LoginResponse;
import com.quizapp.auth.entity.UserEntity;
import com.quizapp.auth.entity.UserRole;
import com.quizapp.auth.repository.UserRepository;
import com.quizapp.auth.util.JwtUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final BCryptPasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;

    @Transactional(readOnly = true)
    public LoginResponse login(LoginRequest request) {
        UserEntity user = userRepository.findByUsername(request.getUsername())
                .orElseThrow(() -> new RuntimeException("UNAUTHORIZED:Invalid username or password"));

        if (!user.isActive()) {
            throw new RuntimeException("FORBIDDEN:Account is disabled");
        }

        if (!passwordEncoder.matches(request.getPassword(), user.getPasswordHash())) {
            throw new RuntimeException("UNAUTHORIZED:Invalid username or password");
        }

        String token = jwtUtil.generateToken(user.getUsername(), user.getRole().name(), user.getId());
        return new LoginResponse(token, user.getId(), user.getUsername(), user.getEmail(),
                user.getFullName(), user.getRole().name(), 86400000L);
    }

    @Transactional
    public LoginResponse register(RegisterRequest request) {
        if (userRepository.existsByUsername(request.getUsername())) {
            throw new RuntimeException("CONFLICT:Username already taken");
        }
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new RuntimeException("CONFLICT:Email already registered");
        }

        UserRole role;
        try {
            role = UserRole.valueOf(request.getRole().toUpperCase());
        } catch (IllegalArgumentException e) {
            throw new RuntimeException("BAD_REQUEST:Invalid role");
        }
        if (role == UserRole.ADMIN) {
            throw new RuntimeException("FORBIDDEN:Cannot self-register as ADMIN");
        }

        UserEntity user = UserEntity.builder()
                .username(request.getUsername())
                .email(request.getEmail())
                .fullName(request.getFullName())
                .passwordHash(passwordEncoder.encode(request.getPassword()))
                .role(role)
                .isActive(true)
                .build();

        user = userRepository.save(user);
        String token = jwtUtil.generateToken(user.getUsername(), user.getRole().name(), user.getId());
        return new LoginResponse(token, user.getId(), user.getUsername(), user.getEmail(),
                user.getFullName(), user.getRole().name(), 86400000L);
    }

    @Transactional(readOnly = true)
    public LoginResponse getCurrentUser(Long userId) {
        UserEntity user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("NOT_FOUND:User not found"));
        return new LoginResponse(null, user.getId(), user.getUsername(), user.getEmail(),
                user.getFullName(), user.getRole().name(), 0L);
    }
}
