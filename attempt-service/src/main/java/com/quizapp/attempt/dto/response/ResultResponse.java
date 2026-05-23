package com.quizapp.attempt.dto.response;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.quizapp.attempt.entity.QuizAttemptStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class ResultResponse {
    private Long attemptId;
    private Long quizId;
    private String quizTitle;
    private QuizAttemptStatus status;
    private double score;
    private int totalQuestions;
    private int correctAnswers;
    private int timeTakenSeconds;
    @JsonProperty("isPassed") private boolean isPassed;
    private LocalDateTime completedAt;
    private List<AnswerBreakdown> breakdown;

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class AnswerBreakdown {
        private Long questionId;
        private String questionText;
        private String selectedOption;
        private String correctOption;
        @JsonProperty("isCorrect") private boolean isCorrect;
        private double scoreEarned;
        private String explanation;
    }
}
