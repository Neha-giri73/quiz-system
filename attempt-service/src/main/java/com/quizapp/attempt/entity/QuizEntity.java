package com.quizapp.attempt.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "quizzes")
@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class QuizEntity {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String title;
    private String subject;
    private String topic;
    @Enumerated(EnumType.STRING)
    private QuizDifficulty difficulty;
    private boolean isAdaptive;
    private int timeLimit;
    private int passingScore;
    private int maxAttempts;
    private boolean shuffleQuestions;
    private boolean showResultsImmediately;
    private boolean isPublished;
    private LocalDateTime startTime;
    private LocalDateTime endTime;
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "teacher_id")
    private UserEntity teacher;
    @Builder.Default
    @OneToMany(mappedBy = "quiz", fetch = FetchType.LAZY)
    private List<QuestionEntity> questions = new ArrayList<>();
}
