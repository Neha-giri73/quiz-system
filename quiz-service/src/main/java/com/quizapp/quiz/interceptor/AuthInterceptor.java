package com.quizapp.quiz.interceptor;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.quizapp.quiz.dto.response.ApiResponse;
import com.quizapp.quiz.util.JwtUtil;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.stereotype.Component;
import org.springframework.web.servlet.HandlerInterceptor;

import java.io.IOException;

@Component
public class AuthInterceptor implements HandlerInterceptor {
    private final JwtUtil jwtUtil;
    private final ObjectMapper objectMapper;

    public AuthInterceptor(JwtUtil jwtUtil, ObjectMapper objectMapper) {
        this.jwtUtil = jwtUtil;
        this.objectMapper = objectMapper;
    }

    @Override
    public boolean preHandle(HttpServletRequest req, HttpServletResponse res, Object handler) throws IOException {
        if ("OPTIONS".equalsIgnoreCase(req.getMethod())) return true;
        if (isPublic(req.getRequestURI(), req.getMethod())) return true;
        String auth = req.getHeader("Authorization");
        if (auth == null || !auth.startsWith("Bearer ")) { sendUnauth(res, "Missing token"); return false; }
        String token = auth.substring(7);
        if (!jwtUtil.validateToken(token)) { sendUnauth(res, "Invalid or expired token"); return false; }
        req.setAttribute("userId", jwtUtil.extractUserId(token));
        req.setAttribute("username", jwtUtil.extractUsername(token));
        req.setAttribute("role", jwtUtil.extractRole(token));
        return true;
    }

    private boolean isPublic(String path, String method) {
        if (!"GET".equalsIgnoreCase(method)) return false;
        if (path.equals("/api/quizzes")) return true;
        // /api/quizzes/{numericId} is public; /api/quizzes/my, /api/quizzes/admin, /api/quizzes/{id}/stats require auth
        return path.matches("/api/quizzes/\\d+");
    }

    private void sendUnauth(HttpServletResponse res, String msg) throws IOException {
        res.setStatus(401); res.setContentType("application/json;charset=UTF-8");
        res.getWriter().write(objectMapper.writeValueAsString(ApiResponse.error(msg)));
    }
}
