package com.quizapp.quiz.dto.request;

import com.quizapp.quiz.entity.QuizDifficulty;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.time.LocalDateTime;

@Data
public class QuizRequest {
    @NotBlank private String title;
    private String description;
    @NotBlank private String subject;
    private String topic;
    @NotNull private QuizDifficulty difficulty;
    private boolean isAdaptive;
    private int timeLimit = 30;
    private int passingScore = 60;
    private int maxAttempts = 1;
    private boolean shuffleQuestions;
    private boolean showResultsImmediately = true;
    private LocalDateTime startTime;
    private LocalDateTime endTime;
}
