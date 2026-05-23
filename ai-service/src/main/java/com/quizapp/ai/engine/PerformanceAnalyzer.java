package com.quizapp.ai.engine;

import com.quizapp.ai.entity.DifficultyLevel;
import com.quizapp.ai.entity.StudentPerformanceEntity;
import com.quizapp.ai.entity.UserEntity;
import com.quizapp.ai.repository.StudentPerformanceRepository;
import com.quizapp.ai.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
@RequiredArgsConstructor
public class PerformanceAnalyzer {

    private static final double BASE_ADJUSTMENT = 8.0;
    private static final int FAST_THRESHOLD = 15;
    private static final int SLOW_THRESHOLD = 45;

    private final StudentPerformanceRepository performanceRepository;
    private final UserRepository userRepository;

    @Transactional
    public StudentPerformanceEntity updatePerformance(Long studentId, String subject, String topic,
                                                       boolean isCorrect, int timeTakenSeconds) {
        StudentPerformanceEntity perf = performanceRepository
                .findByStudentIdAndSubjectAndTopic(studentId, subject, topic)
                .orElseGet(() -> {
                    UserEntity ref = userRepository.getReferenceById(studentId);
                    return StudentPerformanceEntity.builder()
                            .student(ref).subject(subject).topic(topic)
                            .performanceScore(50.0).build();
                });

        double adjustment = calculateAdjustment(isCorrect, timeTakenSeconds);
        double newScore = Math.max(0, Math.min(100, perf.getPerformanceScore() + adjustment));

        perf.setTotalAnswered(perf.getTotalAnswered() + 1);
        if (isCorrect) perf.setCorrectAnswered(perf.getCorrectAnswered() + 1);
        perf.setPerformanceScore(newScore);
        perf.setCurrentDifficulty(DifficultyLevel.valueOf(AiDifficultyLevel.fromScore(newScore).name()));

        return performanceRepository.save(perf);
    }

    private double calculateAdjustment(boolean isCorrect, int timeTakenSeconds) {
        if (isCorrect) {
            if (timeTakenSeconds <= FAST_THRESHOLD) return BASE_ADJUSTMENT + 3.0;
            if (timeTakenSeconds <= SLOW_THRESHOLD) return BASE_ADJUSTMENT + 1.5;
            return BASE_ADJUSTMENT;
        } else {
            if (timeTakenSeconds > SLOW_THRESHOLD) return -(BASE_ADJUSTMENT + 2.0);
            return -BASE_ADJUSTMENT;
        }
    }

    public double getPerformanceScore(Long studentId, String subject, String topic) {
        return performanceRepository
                .findByStudentIdAndSubjectAndTopic(studentId, subject, topic)
                .map(StudentPerformanceEntity::getPerformanceScore)
                .orElse(50.0);
    }
}
