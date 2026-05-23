package com.quizapp.notification.repository;

import com.quizapp.notification.entity.QuizScheduleEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface QuizScheduleRepository extends JpaRepository<QuizScheduleEntity, Long> {
    @Query("SELECT s FROM QuizScheduleEntity s WHERE s.reminderSent = false AND s.scheduledStart BETWEEN :now AND :threshold")
    List<QuizScheduleEntity> findPendingReminders(LocalDateTime now, LocalDateTime threshold);
}
