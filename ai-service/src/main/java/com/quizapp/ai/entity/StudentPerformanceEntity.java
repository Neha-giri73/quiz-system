package com.quizapp.ai.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "student_performance")
@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class StudentPerformanceEntity {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "student_id", nullable = false)
    private UserEntity student;

    private String subject;
    private String topic;
    private int totalAnswered;
    private int correctAnswered;

    @Builder.Default
    private double performanceScore = 50.0;

    @Enumerated(EnumType.STRING)
    @Builder.Default
    private DifficultyLevel currentDifficulty = DifficultyLevel.EASY;

    @UpdateTimestamp
    private LocalDateTime updatedAt;
}
