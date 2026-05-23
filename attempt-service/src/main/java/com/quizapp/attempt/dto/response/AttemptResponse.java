package com.quizapp.attempt.dto.response;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.quizapp.attempt.entity.DifficultyLevel;
import com.quizapp.attempt.entity.QuizAttemptStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class AttemptResponse {
    private Long id;
    private Long quizId;
    private String quizTitle;
    private QuizAttemptStatus status;
    private double score;
    private int totalQuestions;
    private int correctAnswers;
    private DifficultyLevel currentDifficulty;
    private int timeLimit;
    private LocalDateTime startedAt;
    private LocalDateTime completedAt;
    private QuestionResponse currentQuestion;
    @JsonProperty("isPassed") private boolean isPassed;
}
