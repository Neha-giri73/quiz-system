package com.quizapp.notification.dto.request;

import lombok.Data;

@Data
public class QuizResultNotificationRequest {
    private Long quizId;
    private String quizTitle;
    private double score;
}
