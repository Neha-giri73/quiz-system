package com.quizapp.ai.engine;

public enum AiDifficultyLevel {
    EASY, MEDIUM, HARD;

    public static AiDifficultyLevel fromScore(double score) {
        if (score <= 40) return EASY;
        if (score <= 75) return MEDIUM;
        return HARD;
    }
}
