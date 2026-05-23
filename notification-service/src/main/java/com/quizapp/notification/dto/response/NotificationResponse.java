package com.quizapp.notification.dto.response;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.quizapp.notification.entity.NotificationType;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class NotificationResponse {
    private Long id;
    private NotificationType type;
    private String title;
    private String message;
    @JsonProperty("isRead") private boolean isRead;
    private Long referenceId;
    private String actionUrl;
    private LocalDateTime createdAt;
}
