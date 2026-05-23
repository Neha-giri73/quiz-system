package com.quizapp.quiz.repository;

import com.quizapp.quiz.entity.AnswerOptionEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface AnswerOptionRepository extends JpaRepository<AnswerOptionEntity, Long> {
    List<AnswerOptionEntity> findByQuestionId(Long questionId);
}
