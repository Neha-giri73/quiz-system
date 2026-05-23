package com.quizapp.ai.repository;

import com.quizapp.ai.entity.StudentPerformanceEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface StudentPerformanceRepository extends JpaRepository<StudentPerformanceEntity, Long> {
    Optional<StudentPerformanceEntity> findByStudentIdAndSubjectAndTopic(Long studentId, String subject, String topic);
    List<StudentPerformanceEntity> findByStudentId(Long studentId);
}
