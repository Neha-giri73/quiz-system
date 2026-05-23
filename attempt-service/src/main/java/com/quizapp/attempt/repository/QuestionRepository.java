package com.quizapp.attempt.repository;

import com.quizapp.attempt.entity.DifficultyLevel;
import com.quizapp.attempt.entity.QuestionEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface QuestionRepository extends JpaRepository<QuestionEntity, Long> {
    List<QuestionEntity> findByQuizIdOrderByOrderIndex(Long quizId);
    List<QuestionEntity> findByQuizIdAndDifficulty(Long quizId, DifficultyLevel difficulty);
}
