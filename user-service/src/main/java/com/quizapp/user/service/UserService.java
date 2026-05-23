package com.quizapp.user.service;

import com.quizapp.user.dto.response.AdminDashboardResponse;
import com.quizapp.user.dto.response.UserResponse;
import com.quizapp.user.entity.UserEntity;
import com.quizapp.user.entity.UserRole;
import com.quizapp.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;

    @Transactional(readOnly = true)
    public UserResponse getProfile(Long userId) {
        UserEntity u = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("NOT_FOUND:User not found"));
        return toResponse(u);
    }

    @Transactional(readOnly = true)
    public Page<UserResponse> getAllUsers(UserRole role, Boolean active, Pageable pageable) {
        return userRepository.findWithFilters(role, active, pageable).map(this::toResponse);
    }

    @Transactional(readOnly = true)
    public AdminDashboardResponse getAdminDashboard() {
        long total = userRepository.count();
        long students = userRepository.countByRole(UserRole.STUDENT);
        long teachers = userRepository.countByRole(UserRole.TEACHER);
        long admins = userRepository.countByRole(UserRole.ADMIN);
        long active = userRepository.findAll().stream().filter(UserEntity::isActive).count();
        return AdminDashboardResponse.builder()
                .totalUsers(total).totalStudents(students)
                .totalTeachers(teachers).totalAdmins(admins)
                .activeUsers(active).build();
    }

    @Transactional
    public void toggleActive(Long adminId, Long userId, boolean active) {
        ensureAdmin(adminId);
        UserEntity u = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("NOT_FOUND:User not found"));
        u.setActive(active);
        userRepository.save(u);
    }

    @Transactional
    public void updateRole(Long adminId, Long userId, String role) {
        ensureAdmin(adminId);
        if (adminId.equals(userId)) throw new RuntimeException("FORBIDDEN:Cannot modify own role");
        UserEntity u = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("NOT_FOUND:User not found"));
        try {
            u.setRole(UserRole.valueOf(role.toUpperCase()));
        } catch (IllegalArgumentException e) {
            throw new RuntimeException("BAD_REQUEST:Invalid role");
        }
        userRepository.save(u);
    }

    private void ensureAdmin(Long adminId) {
        UserEntity admin = userRepository.findById(adminId)
                .orElseThrow(() -> new RuntimeException("NOT_FOUND:Admin not found"));
        if (admin.getRole() != UserRole.ADMIN) throw new RuntimeException("FORBIDDEN:Access denied");
    }

    private UserResponse toResponse(UserEntity u) {
        return new UserResponse(u.getId(), u.getUsername(), u.getFullName(), u.getEmail(),
                u.getRole() != null ? u.getRole().name() : null, u.isActive(), u.getCreatedAt(), u.getUpdatedAt());
    }
}
