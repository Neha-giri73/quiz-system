package com.quizapp.attempt.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;
import java.util.Map;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class PerformanceResponse {
    private Long studentId;
    private int totalAttempts;
    private double averageScore;
    private double bestScore;
    private List<SubjectPerformance> subjectPerformances;
    private Map<String, Object> insights;

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class SubjectPerformance {
        private String subject;
        private double averageScore;
        private int attempts;
        private double masteryLevel;
    }
}
