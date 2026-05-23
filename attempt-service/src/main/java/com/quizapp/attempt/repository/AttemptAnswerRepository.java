package com.quizapp.attempt.repository;

import com.quizapp.attempt.entity.AttemptAnswerEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface AttemptAnswerRepository extends JpaRepository<AttemptAnswerEntity, Long> {
    List<AttemptAnswerEntity> findByAttemptId(Long attemptId);
    Optional<AttemptAnswerEntity> findByAttemptIdAndQuestionId(Long attemptId, Long questionId);
    @org.springframework.data.jpa.repository.Query("SELECT a.question.id FROM AttemptAnswerEntity a WHERE a.attempt.id = :attemptId")
    List<Long> findAnsweredQuestionIdsByAttemptId(Long attemptId);
}
