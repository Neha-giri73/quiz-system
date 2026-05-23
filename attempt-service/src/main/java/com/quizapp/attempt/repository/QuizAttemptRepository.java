package com.quizapp.attempt.repository;

import com.quizapp.attempt.entity.QuizAttemptEntity;
import com.quizapp.attempt.entity.QuizAttemptStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface QuizAttemptRepository extends JpaRepository<QuizAttemptEntity, Long> {
    List<QuizAttemptEntity> findByStudentIdOrderByCreatedAtDesc(Long studentId);
    List<QuizAttemptEntity> findByQuizIdAndStatus(Long quizId, QuizAttemptStatus status);
    long countByStudentIdAndQuizId(Long studentId, Long quizId);
    Optional<QuizAttemptEntity> findByIdAndStudentId(Long id, Long studentId);
    List<QuizAttemptEntity> findByQuizIdOrderByCreatedAtDesc(Long quizId);
    Optional<QuizAttemptEntity> findByStudentIdAndQuizIdAndStatus(Long studentId, Long quizId, QuizAttemptStatus status);
    long countByStudentIdAndQuizIdAndStatusNot(Long studentId, Long quizId, QuizAttemptStatus status);
    @Query("SELECT a FROM QuizAttemptEntity a WHERE a.quiz.id = :quizId AND a.status = 'COMPLETED' ORDER BY a.score DESC")
    List<QuizAttemptEntity> findLeaderboard(Long quizId);
}
