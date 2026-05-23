package com.quizapp.ai.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class SubjectPerformanceResponse {
    private String subject;
    private String topic;
    private double performanceScore;
    private int totalAnswered;
    private int correctAnswered;
    private String currentDifficulty;
}
