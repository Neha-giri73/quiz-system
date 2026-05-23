package com.quizapp.quiz.repository;

import com.quizapp.quiz.entity.QuizAttemptEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface QuizAttemptRepository extends JpaRepository<QuizAttemptEntity, Long> {
    List<QuizAttemptEntity> findByQuizId(Long quizId);
    long countByQuizId(Long quizId);
}
