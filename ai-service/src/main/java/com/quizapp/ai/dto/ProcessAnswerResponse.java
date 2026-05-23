package com.quizapp.ai.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class ProcessAnswerResponse {
    @JsonProperty("isCorrect") private boolean isCorrect;
    private String nextDifficulty;
    private double updatedScore;
    private String feedbackMessage;
}
