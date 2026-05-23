package com.quizapp.ai.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;
import java.util.Map;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class InsightsResponse {
    private Long studentId;
    private double overallScore;
    private String recommendedDifficulty;
    private List<String> strongSubjects;
    private List<String> weakSubjects;
    private Map<String, Double> subjectScores;
}
