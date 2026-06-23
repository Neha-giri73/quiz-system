package com.quizapp.quiz.dto.request;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.quizapp.quiz.entity.DifficultyLevel;
import com.quizapp.quiz.entity.QuestionType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Data;

import java.util.List;

@Data
public class QuestionRequest {
    @NotBlank private String questionText;
    @NotNull private QuestionType questionType;
    @NotNull private DifficultyLevel difficulty;
    private int points = 1;
    private String explanation;
    private String imageUrl;
    private int orderIndex;
    @NotNull @Size(min = 2, max = 6) private List<OptionRequest> options;

    @Data
    public static class OptionRequest {
        @NotBlank private String optionText;
        @JsonProperty("isCorrect") private boolean isCorrect;
        private int orderIndex;
    }
}
