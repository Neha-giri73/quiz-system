package com.quizapp.quiz;

import com.quizapp.quiz.entity.*;
import com.quizapp.quiz.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Component
@RequiredArgsConstructor
@Slf4j
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final QuizRepository quizRepository;
    private final QuestionRepository questionRepository;
    private final AnswerOptionRepository answerOptionRepository;
    private final BCryptPasswordEncoder passwordEncoder;

    @Override
    @Transactional
    public void run(String... args) {
        if (userRepository.existsByUsername("admin")) {
            log.info("Seed data already present — skipping");
            return;
        }

        String pw = passwordEncoder.encode("password123");

        UserEntity admin = userRepository.save(UserEntity.builder()
                .username("admin").email("admin@quiz.com").fullName("System Admin")
                .passwordHash(pw).role(UserRole.ADMIN).build());

        UserEntity teacher1 = userRepository.save(UserEntity.builder()
                .username("teacher1").email("teacher1@quiz.com").fullName("Alice Johnson")
                .passwordHash(pw).role(UserRole.TEACHER).build());

        UserEntity teacher2 = userRepository.save(UserEntity.builder()
                .username("teacher2").email("teacher2@quiz.com").fullName("Bob Smith")
                .passwordHash(pw).role(UserRole.TEACHER).build());

        userRepository.save(UserEntity.builder()
                .username("student1").email("student1@quiz.com").fullName("Carol White")
                .passwordHash(pw).role(UserRole.STUDENT).build());
        userRepository.save(UserEntity.builder()
                .username("student2").email("student2@quiz.com").fullName("David Brown")
                .passwordHash(pw).role(UserRole.STUDENT).build());
        userRepository.save(UserEntity.builder()
                .username("student3").email("student3@quiz.com").fullName("Eva Martinez")
                .passwordHash(pw).role(UserRole.STUDENT).build());

        // Quiz 1 — adaptive, 9 questions (3 EASY / 3 MEDIUM / 3 HARD)
        QuizEntity quiz1 = quizRepository.save(QuizEntity.builder()
                .title("Java Programming Fundamentals").description("Test your Java knowledge")
                .subject("Computer Science").topic("Java").difficulty(QuizDifficulty.ADAPTIVE)
                .isAdaptive(true).timeLimit(30).passingScore(60).maxAttempts(3)
                .shuffleQuestions(true).showResultsImmediately(true).teacher(teacher1)
                .isPublished(true).build());

        addQuestion(quiz1, "What is the default value of an int in Java?", QuestionType.MCQ, DifficultyLevel.EASY, 1, 0,
                new String[]{"0", "null", "-1", "undefined"}, new boolean[]{true, false, false, false});
        addQuestion(quiz1, "Which keyword is used to inherit a class in Java?", QuestionType.MCQ, DifficultyLevel.EASY, 1, 1,
                new String[]{"implements", "extends", "inherits", "super"}, new boolean[]{false, true, false, false});
        addQuestion(quiz1, "Is Java platform-independent?", QuestionType.TRUE_FALSE, DifficultyLevel.EASY, 1, 2,
                new String[]{"True", "False"}, new boolean[]{true, false});

        addQuestion(quiz1, "What does JVM stand for?", QuestionType.MCQ, DifficultyLevel.MEDIUM, 2, 3,
                new String[]{"Java Virtual Machine", "Java Variable Method", "Java Verified Module", "Just Virtual Machine"}, new boolean[]{true, false, false, false});
        addQuestion(quiz1, "Which of these is NOT a Java access modifier?", QuestionType.MCQ, DifficultyLevel.MEDIUM, 2, 4,
                new String[]{"public", "private", "protected", "friend"}, new boolean[]{false, false, false, true});
        addQuestion(quiz1, "Which collections support duplicate values?", QuestionType.MULTI_SELECT, DifficultyLevel.MEDIUM, 2, 5,
                new String[]{"ArrayList", "HashSet", "LinkedList", "TreeSet"}, new boolean[]{true, false, true, false});

        addQuestion(quiz1, "What is the time complexity of HashMap.get()?", QuestionType.MCQ, DifficultyLevel.HARD, 3, 6,
                new String[]{"O(1)", "O(n)", "O(log n)", "O(n²)"}, new boolean[]{true, false, false, false});
        addQuestion(quiz1, "Which design pattern does Spring's ApplicationContext implement?", QuestionType.MCQ, DifficultyLevel.HARD, 3, 7,
                new String[]{"Singleton", "Factory", "Observer", "Strategy"}, new boolean[]{false, true, false, false});
        addQuestion(quiz1, "What is double-checked locking used for?", QuestionType.MCQ, DifficultyLevel.HARD, 3, 8,
                new String[]{"Thread-safe singleton creation", "Preventing deadlocks", "Database locking", "Memory management"}, new boolean[]{true, false, false, false});

        // Quiz 2 — non-adaptive, 6 EASY questions
        QuizEntity quiz2 = quizRepository.save(QuizEntity.builder()
                .title("Basic Mathematics").description("Elementary math quiz")
                .subject("Mathematics").topic("Arithmetic").difficulty(QuizDifficulty.EASY)
                .isAdaptive(false).timeLimit(20).passingScore(50).maxAttempts(2)
                .shuffleQuestions(false).showResultsImmediately(true).teacher(teacher2)
                .isPublished(true).build());

        addQuestion(quiz2, "What is 7 × 8?", QuestionType.MCQ, DifficultyLevel.EASY, 1, 0,
                new String[]{"54", "56", "64", "48"}, new boolean[]{false, true, false, false});
        addQuestion(quiz2, "What is the square root of 144?", QuestionType.MCQ, DifficultyLevel.EASY, 1, 1,
                new String[]{"10", "11", "12", "14"}, new boolean[]{false, false, true, false});
        addQuestion(quiz2, "Is 0 an even number?", QuestionType.TRUE_FALSE, DifficultyLevel.EASY, 1, 2,
                new String[]{"True", "False"}, new boolean[]{true, false});
        addQuestion(quiz2, "What is 15% of 200?", QuestionType.MCQ, DifficultyLevel.EASY, 1, 3,
                new String[]{"25", "30", "35", "40"}, new boolean[]{false, true, false, false});
        addQuestion(quiz2, "Which of these are prime numbers?", QuestionType.MULTI_SELECT, DifficultyLevel.EASY, 1, 4,
                new String[]{"2", "4", "7", "9"}, new boolean[]{true, false, true, false});
        addQuestion(quiz2, "What is 2^10?", QuestionType.MCQ, DifficultyLevel.EASY, 1, 5,
                new String[]{"512", "1024", "2048", "256"}, new boolean[]{false, true, false, false});

        log.info("Seed data created: 1 admin, 2 teachers, 3 students, 2 quizzes, 15 questions");
    }

    private void addQuestion(QuizEntity quiz, String text, QuestionType type,
                              DifficultyLevel diff, int points, int orderIdx,
                              String[] optTexts, boolean[] correct) {
        QuestionEntity q = questionRepository.save(QuestionEntity.builder()
                .questionText(text).questionType(type).difficulty(diff)
                .points(points).orderIndex(orderIdx).quiz(quiz).build());
        for (int i = 0; i < optTexts.length; i++) {
            answerOptionRepository.save(AnswerOptionEntity.builder()
                    .optionText(optTexts[i]).isCorrect(correct[i]).orderIndex(i).question(q).build());
        }
    }
}
