package com.quizapp.attempt.dto.response;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.quizapp.attempt.entity.DifficultyLevel;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class AnswerSubmitResponse {
    @JsonProperty("isCorrect") private boolean isCorrect;
    private double scoreEarned;
    private String feedbackMessage;
    private String explanation;
    private Long correctOptionId;
    private DifficultyLevel nextDifficulty;
    private QuestionResponse nextQuestion;
    @JsonProperty("isComplete") private boolean isComplete;
}
