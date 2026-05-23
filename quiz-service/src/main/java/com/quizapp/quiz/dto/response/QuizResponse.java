package com.quizapp.quiz.dto.response;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.quizapp.quiz.entity.QuizDifficulty;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data @NoArgsConstructor @AllArgsConstructor
public class QuizResponse {
    private Long id;
    private String title;
    private String description;
    private String subject;
    private String topic;
    private QuizDifficulty difficulty;
    @JsonProperty("isAdaptive") private boolean isAdaptive;
    private String teacherName;
    private int totalQuestions;
    private int timeLimit;
    private int passingScore;
    private int easyCount;
    private int mediumCount;
    private int hardCount;
    private int totalAttempts;
    private double averageScore;
    @JsonProperty("isPublished") private boolean isPublished;
    private LocalDateTime startTime;
    private LocalDateTime endTime;
    private LocalDateTime createdAt;
}
