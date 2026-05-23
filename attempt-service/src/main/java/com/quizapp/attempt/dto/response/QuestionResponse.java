package com.quizapp.attempt.dto.response;

import com.quizapp.attempt.entity.DifficultyLevel;
import com.quizapp.attempt.entity.QuestionType;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data @NoArgsConstructor @AllArgsConstructor
public class QuestionResponse {
    private Long id;
    private String questionText;
    private QuestionType questionType;
    private DifficultyLevel difficulty;
    private int points;
    private int orderIndex;
    private List<OptionResponse> options;

    @Data @NoArgsConstructor @AllArgsConstructor
    public static class OptionResponse {
        private Long id;
        private String optionText;
        private int orderIndex;
    }
}
