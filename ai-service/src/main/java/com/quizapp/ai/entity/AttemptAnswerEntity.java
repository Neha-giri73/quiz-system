package com.quizapp.ai.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "attempt_answers")
@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class AttemptAnswerEntity {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "attempt_id")
    private QuizAttemptEntity attempt;
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "question_id")
    private QuestionEntity question;
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "selected_option_id")
    private AnswerOptionEntity selectedOption;
    private boolean isCorrect;
    private int timeTakenSeconds;
    private double scoreEarned;
    private LocalDateTime answeredAt;
}
