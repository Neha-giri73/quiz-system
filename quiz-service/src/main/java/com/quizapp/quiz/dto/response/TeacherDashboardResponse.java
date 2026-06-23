package com.quizapp.quiz.dto.response;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class TeacherDashboardResponse {
    private long totalQuizzes;
    private long publishedQuizzes;
    private long totalAttempts;
    private double averageScore;
    private List<QuizSummary> recentQuizzes;

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class QuizSummary {
        private Long id;
        private String title;
        private String subject;
        private long attemptCount;
        private double avgScore;
        @JsonProperty("isPublished") private boolean isPublished;
    }
}
