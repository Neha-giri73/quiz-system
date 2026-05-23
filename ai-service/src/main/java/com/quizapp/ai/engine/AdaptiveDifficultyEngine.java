package com.quizapp.ai.engine;

import com.quizapp.ai.entity.DifficultyLevel;
import com.quizapp.ai.entity.StudentPerformanceEntity;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
@RequiredArgsConstructor
public class AdaptiveDifficultyEngine {

    private final PerformanceAnalyzer performanceAnalyzer;
    private final QuestionSelector questionSelector;

    public ProcessResult processAnswer(Long studentId, boolean isCorrect,
                                       int timeTakenSeconds, String subject, String topic) {
        StudentPerformanceEntity perf = performanceAnalyzer.updatePerformance(
                studentId, subject, topic, isCorrect, timeTakenSeconds);
        String feedback = buildFeedback(isCorrect, perf.getPerformanceScore());
        return new ProcessResult(isCorrect, perf.getCurrentDifficulty(), perf.getPerformanceScore(), feedback);
    }

    private String buildFeedback(boolean correct, double score) {
        if (correct) {
            if (score >= 75) return "Excellent! You're performing at an advanced level.";
            if (score >= 50) return "Good job! Keep it up.";
            return "Correct! You're improving.";
        } else {
            if (score <= 30) return "Keep practicing — try easier questions to build confidence.";
            return "Incorrect. Review the material and try again.";
        }
    }

    public Long selectNextQuestion(Long quizId, DifficultyLevel currentDifficulty, List<Long> answeredIds) {
        return questionSelector.selectNext(quizId, currentDifficulty, answeredIds);
    }

    public record ProcessResult(boolean isCorrect, DifficultyLevel nextDifficulty,
                                double updatedScore, String feedbackMessage) {}
}
