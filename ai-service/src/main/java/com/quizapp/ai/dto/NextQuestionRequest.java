package com.quizapp.ai.dto;

import lombok.Data;

import java.util.List;

@Data
public class NextQuestionRequest {
    private Long attemptId;
    private Long quizId;
    private String currentDifficulty;
    private List<Long> answeredQuestionIds;
}
