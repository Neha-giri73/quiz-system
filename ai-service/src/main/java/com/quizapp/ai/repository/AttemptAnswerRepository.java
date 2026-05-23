package com.quizapp.ai.repository;

import com.quizapp.ai.entity.AttemptAnswerEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface AttemptAnswerRepository extends JpaRepository<AttemptAnswerEntity, Long> {
    List<AttemptAnswerEntity> findByAttemptId(Long attemptId);
    List<AttemptAnswerEntity> findByAttempt_Student_Id(Long studentId);
}
