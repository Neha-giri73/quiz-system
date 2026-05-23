package com.quizapp.user.controller;

import com.quizapp.user.dto.response.AdminDashboardResponse;
import com.quizapp.user.dto.response.ApiResponse;
import com.quizapp.user.dto.response.UserResponse;
import com.quizapp.user.service.UserService;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;

    @GetMapping("/api/users/profile")
    public ResponseEntity<ApiResponse<UserResponse>> getProfile(HttpServletRequest req) {
        Long userId = (Long) req.getAttribute("userId");
        return ResponseEntity.ok(ApiResponse.success(userService.getProfile(userId)));
    }

    @GetMapping("/api/admin/dashboard")
    public ResponseEntity<ApiResponse<AdminDashboardResponse>> adminDashboard() {
        return ResponseEntity.ok(ApiResponse.success(userService.getAdminDashboard()));
    }

    @GetMapping("/api/admin/users")
    public ResponseEntity<ApiResponse<Page<UserResponse>>> getAllUsers(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(required = false) String role,
            @RequestParam(required = false) Boolean active) {
        com.quizapp.user.entity.UserRole userRole = null;
        if (role != null && !role.isBlank()) {
            try { userRole = com.quizapp.user.entity.UserRole.valueOf(role.toUpperCase()); } catch (Exception ignored) {}
        }
        Page<UserResponse> users = userService.getAllUsers(userRole, active,
                PageRequest.of(page, size, Sort.by("createdAt").descending()));
        return ResponseEntity.ok(ApiResponse.success(users));
    }

    @PutMapping("/api/admin/user/{userId}/status")
    public ResponseEntity<ApiResponse<Void>> toggleStatus(
            @PathVariable Long userId,
            @RequestBody Map<String, Boolean> body,
            HttpServletRequest req) {
        Long adminId = (Long) req.getAttribute("userId");
        userService.toggleActive(adminId, userId, Boolean.TRUE.equals(body.get("active")));
        return ResponseEntity.ok(ApiResponse.success("Status updated", null));
    }

    @PutMapping("/api/admin/user/{userId}/role")
    public ResponseEntity<ApiResponse<Void>> updateRole(
            @PathVariable Long userId,
            @RequestBody Map<String, String> body,
            HttpServletRequest req) {
        Long adminId = (Long) req.getAttribute("userId");
        userService.updateRole(adminId, userId, body.get("role"));
        return ResponseEntity.ok(ApiResponse.success("Role updated", null));
    }
}
