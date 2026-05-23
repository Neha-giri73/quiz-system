package com.quizapp.notification.controller;

import com.quizapp.notification.dto.request.QuizResultNotificationRequest;
import com.quizapp.notification.dto.response.ApiResponse;
import com.quizapp.notification.dto.response.NotificationResponse;
import com.quizapp.notification.service.NotificationService;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/notifications")
@RequiredArgsConstructor
public class NotificationController {

    private final NotificationService notificationService;

    @GetMapping("/my")
    public ResponseEntity<ApiResponse<List<NotificationResponse>>> myNotifications(HttpServletRequest req) {
        Long userId = (Long) req.getAttribute("userId");
        return ResponseEntity.ok(ApiResponse.success(notificationService.getMyNotifications(userId)));
    }

    @GetMapping("/my/unread-count")
    public ResponseEntity<ApiResponse<Map<String, Long>>> unreadCount(HttpServletRequest req) {
        Long userId = (Long) req.getAttribute("userId");
        return ResponseEntity.ok(ApiResponse.success(Map.of("count", notificationService.getUnreadCount(userId))));
    }

    @PutMapping("/{id}/read")
    public ResponseEntity<ApiResponse<NotificationResponse>> markRead(@PathVariable Long id,
                                                                       HttpServletRequest req) {
        Long userId = (Long) req.getAttribute("userId");
        return ResponseEntity.ok(ApiResponse.success(notificationService.markRead(id, userId)));
    }

    @PutMapping("/read-all")
    public ResponseEntity<ApiResponse<Void>> markAllRead(HttpServletRequest req) {
        Long userId = (Long) req.getAttribute("userId");
        notificationService.markAllAsRead(userId);
        return ResponseEntity.ok(ApiResponse.success(null));
    }

    @PostMapping("/quiz-result")
    public ResponseEntity<ApiResponse<Void>> quizResult(@RequestBody QuizResultNotificationRequest req,
                                                         HttpServletRequest httpReq) {
        Long userId = (Long) httpReq.getAttribute("userId");
        notificationService.sendQuizResultNotification(userId, req.getQuizId(), req.getQuizTitle(), req.getScore());
        return ResponseEntity.ok(ApiResponse.success(null));
    }
}
