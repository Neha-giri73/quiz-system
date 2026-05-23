package com.quizapp.notification.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "quiz_schedules")
@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class QuizScheduleEntity {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "quiz_id", nullable = false)
    private QuizEntity quiz;

    private LocalDateTime scheduledStart;
    private LocalDateTime scheduledEnd;
    private boolean reminderSent;

    @CreationTimestamp @Column(updatable = false)
    private LocalDateTime createdAt;
}
