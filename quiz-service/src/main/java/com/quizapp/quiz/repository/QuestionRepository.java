package com.quizapp.quiz.repository;

import com.quizapp.quiz.entity.DifficultyLevel;
import com.quizapp.quiz.entity.QuestionEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface QuestionRepository extends JpaRepository<QuestionEntity, Long> {
    List<QuestionEntity> findByQuizId(Long quizId);
    List<QuestionEntity> findByQuizIdOrderByOrderIndex(Long quizId);
    List<QuestionEntity> findByQuizIdAndDifficulty(Long quizId, DifficultyLevel difficulty);
    long countByQuizId(Long quizId);
}
