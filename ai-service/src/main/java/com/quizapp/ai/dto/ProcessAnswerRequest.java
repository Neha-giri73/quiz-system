package com.quizapp.ai.dto;

import lombok.Data;

@Data
public class ProcessAnswerRequest {
    private Long studentId;
    private String subject;
    private String topic;
    private boolean isCorrect;
    private int timeTakenSeconds;
}
