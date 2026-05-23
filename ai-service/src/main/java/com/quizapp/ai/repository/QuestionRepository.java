package com.quizapp.ai.repository;

import com.quizapp.ai.entity.DifficultyLevel;
import com.quizapp.ai.entity.QuestionEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface QuestionRepository extends JpaRepository<QuestionEntity, Long> {
    List<QuestionEntity> findByQuizIdAndDifficulty(Long quizId, DifficultyLevel difficulty);
    List<QuestionEntity> findByQuizId(Long quizId);
}
