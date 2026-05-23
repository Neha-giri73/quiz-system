package com.quizapp.attempt.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "attempt_answers")
@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class AttemptAnswerEntity {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "attempt_id", nullable = false)
    private QuizAttemptEntity attempt;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "question_id", nullable = false)
    private QuestionEntity question;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "selected_option_id")
    private AnswerOptionEntity selectedOption;

    private boolean isCorrect;
    private int timeTakenSeconds;
    private double scoreEarned;

    @CreationTimestamp @Column(updatable = false)
    private LocalDateTime answeredAt;
}
