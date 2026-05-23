package com.quizapp.attempt.dto.request;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class SubmitAnswerRequest {
    @NotNull private Long questionId;
    private Long selectedOptionId;
    private int timeTakenSeconds = 0;
}
