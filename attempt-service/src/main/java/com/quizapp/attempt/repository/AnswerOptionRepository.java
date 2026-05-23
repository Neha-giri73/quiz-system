package com.quizapp.attempt.repository;

import com.quizapp.attempt.entity.AnswerOptionEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface AnswerOptionRepository extends JpaRepository<AnswerOptionEntity, Long> {
}
