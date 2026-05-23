package com.quizapp.quiz.repository;

import com.quizapp.quiz.entity.QuizEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface QuizRepository extends JpaRepository<QuizEntity, Long> {
    List<QuizEntity> findByTeacherId(Long teacherId);
    List<QuizEntity> findByIsPublishedTrue();
    long countByTeacherId(Long teacherId);
}
