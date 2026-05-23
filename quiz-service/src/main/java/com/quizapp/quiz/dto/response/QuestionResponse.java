package com.quizapp.quiz.dto.response;

import com.quizapp.quiz.entity.DifficultyLevel;
import com.quizapp.quiz.entity.QuestionType;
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
    private String explanation;
    private String imageUrl;
    private int orderIndex;
    private List<AnswerOptionResponse> options;

    @Data @NoArgsConstructor @AllArgsConstructor
    public static class AnswerOptionResponse {
        private Long id;
        private String optionText;
        private Boolean isCorrect;
        private int orderIndex;
    }
}
