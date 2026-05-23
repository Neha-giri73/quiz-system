package com.quizapp.ai.engine;

import com.quizapp.ai.entity.DifficultyLevel;
import com.quizapp.ai.entity.QuestionEntity;
import com.quizapp.ai.repository.QuestionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.stream.Collectors;

@Component
@RequiredArgsConstructor
public class QuestionSelector {

    private final QuestionRepository questionRepository;

    public Long selectNext(Long quizId, DifficultyLevel currentDifficulty, List<Long> answeredIds) {
        QuestionEntity q = findAvailable(quizId, currentDifficulty, answeredIds);
        if (q != null) return q.getId();

        // Adjacent fallback: try adjacent difficulty levels
        if (currentDifficulty == DifficultyLevel.EASY) {
            q = findAvailable(quizId, DifficultyLevel.MEDIUM, answeredIds);
        } else if (currentDifficulty == DifficultyLevel.HARD) {
            q = findAvailable(quizId, DifficultyLevel.MEDIUM, answeredIds);
        } else {
            q = findAvailable(quizId, DifficultyLevel.EASY, answeredIds);
            if (q == null) q = findAvailable(quizId, DifficultyLevel.HARD, answeredIds);
        }
        return q != null ? q.getId() : null;
    }

    private QuestionEntity findAvailable(Long quizId, DifficultyLevel diff, List<Long> answeredIds) {
        return questionRepository.findByQuizIdAndDifficulty(quizId, diff).stream()
                .filter(q -> !answeredIds.contains(q.getId()))
                .findFirst().orElse(null);
    }
}
