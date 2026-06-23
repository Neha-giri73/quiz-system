package com.quizapp.quiz.dto.request;

import com.fasterxml.jackson.annotation.JsonProperty;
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
    @JsonProperty("isAdaptive") private boolean isAdaptive;
    private int timeLimit = 30;
    private int passingScore = 60;
    private int maxAttempts = 1;
    @JsonProperty("shuffleQuestions") private boolean shuffleQuestions;
    @JsonProperty("showResultsImmediately") private boolean showResultsImmediately = true;
    private LocalDateTime startTime;
    private LocalDateTime endTime;
}
