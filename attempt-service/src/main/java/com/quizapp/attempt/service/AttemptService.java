package com.quizapp.attempt.service;

import com.quizapp.attempt.client.AiServiceClient;
import com.quizapp.attempt.client.NotificationServiceClient;
import com.quizapp.attempt.dto.request.SubmitAnswerRequest;
import com.quizapp.attempt.dto.response.*;
import com.quizapp.attempt.entity.*;
import com.quizapp.attempt.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AttemptService {

    private final QuizAttemptRepository attemptRepository;
    private final AttemptAnswerRepository answerRepository;
    private final QuizRepository quizRepository;
    private final QuestionRepository questionRepository;
    private final AnswerOptionRepository optionRepository;
    private final UserRepository userRepository;
    private final AiServiceClient aiClient;
    private final NotificationServiceClient notificationClient;

    @Transactional
    public AttemptResponse startQuiz(Long quizId, Long studentId) {
        QuizEntity quiz = quizRepository.findById(quizId)
                .orElseThrow(() -> new RuntimeException("NOT_FOUND: Quiz not found"));
        if (!quiz.isPublished()) throw new RuntimeException("BAD_REQUEST: Quiz is not published");

        LocalDateTime now = LocalDateTime.now();
        if (quiz.getStartTime() != null && now.isBefore(quiz.getStartTime()))
            throw new RuntimeException("BAD_REQUEST: Quiz has not started yet");
        if (quiz.getEndTime() != null && now.isAfter(quiz.getEndTime()))
            throw new RuntimeException("BAD_REQUEST: Quiz has ended");

        // Resume existing IN_PROGRESS attempt
        var existing = attemptRepository.findByStudentIdAndQuizIdAndStatus(
                studentId, quizId, QuizAttemptStatus.IN_PROGRESS);
        if (existing.isPresent()) {
            QuizAttemptEntity attempt = existing.get();
            List<Long> answeredIds = answerRepository.findAnsweredQuestionIdsByAttemptId(attempt.getId());
            QuestionResponse nextQ = getNextQuestion(attempt, quiz, answeredIds);
            return buildAttemptResponse(attempt, nextQ);
        }

        // Count only finished attempts against the limit (0 = unlimited)
        if (quiz.getMaxAttempts() > 0) {
            long finishedCount = attemptRepository.countByStudentIdAndQuizIdAndStatusNot(
                    studentId, quizId, QuizAttemptStatus.IN_PROGRESS);
            if (finishedCount >= quiz.getMaxAttempts())
                throw new RuntimeException("BAD_REQUEST: Maximum attempts reached");
        }

        UserEntity student = userRepository.getReferenceById(studentId);
        DifficultyLevel initialDiff = DifficultyLevel.EASY;
        if (quiz.isAdaptive()) {
            initialDiff = aiClient.getInitialDifficulty(studentId, quiz.getSubject(), quiz.getTopic());
        }

        QuizAttemptEntity attempt = attemptRepository.save(QuizAttemptEntity.builder()
                .quiz(quiz).student(student)
                .status(QuizAttemptStatus.IN_PROGRESS)
                .currentDifficulty(initialDiff)
                .startedAt(now)
                .totalQuestions(quiz.getQuestions().size())
                .build());

        QuestionResponse firstQuestion = getNextQuestion(attempt, quiz, new ArrayList<>());
        return buildAttemptResponse(attempt, firstQuestion);
    }

    @Transactional
    public AnswerSubmitResponse submitAnswer(Long attemptId, Long studentId, SubmitAnswerRequest req) {
        QuizAttemptEntity attempt = attemptRepository.findByIdAndStudentId(attemptId, studentId)
                .orElseThrow(() -> new RuntimeException("NOT_FOUND: Attempt not found"));
        if (attempt.getStatus() != QuizAttemptStatus.IN_PROGRESS)
            throw new RuntimeException("BAD_REQUEST: Attempt is not in progress");

        QuestionEntity question = questionRepository.findById(req.getQuestionId())
                .orElseThrow(() -> new RuntimeException("NOT_FOUND: Question not found"));

        if (answerRepository.findByAttemptIdAndQuestionId(attemptId, req.getQuestionId()).isPresent())
            throw new RuntimeException("BAD_REQUEST: Question already answered");

        AnswerOptionEntity selectedOpt = null;
        if (req.getSelectedOptionId() != null)
            selectedOpt = optionRepository.findById(req.getSelectedOptionId()).orElse(null);

        boolean correct = selectedOpt != null && selectedOpt.isCorrect();
        double scoreEarned = correct ? question.getPoints() : 0;
        String feedback = null;
        DifficultyLevel nextDiff = attempt.getCurrentDifficulty();

        if (attempt.getQuiz().isAdaptive()) {
            AiServiceClient.ProcessAnswerResponse aiResp = aiClient.processAnswer(
                    studentId, correct, req.getTimeTakenSeconds(),
                    attempt.getQuiz().getSubject(), attempt.getQuiz().getTopic());
            if (aiResp != null) {
                feedback = aiResp.getFeedbackMessage();
                try { nextDiff = DifficultyLevel.valueOf(aiResp.getNextDifficulty()); } catch (Exception ignored) {}
            }
        }

        Long correctOptionId = question.getOptions().stream()
                .filter(AnswerOptionEntity::isCorrect).findFirst()
                .map(AnswerOptionEntity::getId).orElse(null);

        answerRepository.save(AttemptAnswerEntity.builder()
                .attempt(attempt).question(question).selectedOption(selectedOpt)
                .isCorrect(correct).timeTakenSeconds(req.getTimeTakenSeconds())
                .scoreEarned(scoreEarned).build());

        attempt.setCorrectAnswers(attempt.getCorrectAnswers() + (correct ? 1 : 0));
        attempt.setScore(attempt.getScore() + scoreEarned);
        attempt.setCurrentDifficulty(nextDiff);
        attemptRepository.save(attempt);

        List<Long> answeredIds = answerRepository.findAnsweredQuestionIdsByAttemptId(attemptId);
        boolean complete = answeredIds.size() >= attempt.getTotalQuestions();

        QuestionResponse nextQ = null;
        if (!complete) {
            nextQ = getNextQuestion(attempt, attempt.getQuiz(), answeredIds);
        } else {
            completeAttempt(attempt);
            notificationClient.sendQuizResult(
                    attempt.getQuiz().getId(), attempt.getQuiz().getTitle(), attempt.getScore());
        }

        return AnswerSubmitResponse.builder()
                .isCorrect(correct).scoreEarned(scoreEarned).feedbackMessage(feedback)
                .explanation(question.getExplanation())
                .correctOptionId(correctOptionId)
                .nextDifficulty(nextDiff).nextQuestion(nextQ).isComplete(complete).build();
    }

    private void completeAttempt(QuizAttemptEntity attempt) {
        attempt.setStatus(QuizAttemptStatus.COMPLETED);
        LocalDateTime now = LocalDateTime.now();
        attempt.setCompletedAt(now);
        if (attempt.getStartedAt() != null) {
            long secs = java.time.temporal.ChronoUnit.SECONDS.between(attempt.getStartedAt(), now);
            attempt.setTimeTakenSeconds((int) secs);
        }
        int total = attempt.getTotalQuestions();
        double pct = total > 0 ? (attempt.getScore() / total) * 100.0 : 0;
        attempt.setScore(Math.round(pct * 10.0) / 10.0);
        attemptRepository.save(attempt);
    }

    @Transactional
    public ResultResponse getResult(Long attemptId, Long studentId) {
        QuizAttemptEntity attempt = attemptRepository.findByIdAndStudentId(attemptId, studentId)
                .orElseThrow(() -> new RuntimeException("NOT_FOUND: Result not found"));
        if (attempt.getStatus() == QuizAttemptStatus.IN_PROGRESS) {
            completeAttempt(attempt);
        } else if (attempt.getStatus() != QuizAttemptStatus.COMPLETED) {
            throw new RuntimeException("BAD_REQUEST: Attempt not yet completed");
        }

        List<AttemptAnswerEntity> answers = answerRepository.findByAttemptId(attemptId);
        List<ResultResponse.AnswerBreakdown> breakdown = answers.stream().map(a -> {
            String selected = a.getSelectedOption() != null ? a.getSelectedOption().getOptionText() : "No answer";
            String correctOpt = a.getQuestion().getOptions().stream()
                    .filter(AnswerOptionEntity::isCorrect).findFirst()
                    .map(AnswerOptionEntity::getOptionText).orElse("N/A");
            return ResultResponse.AnswerBreakdown.builder()
                    .questionId(a.getQuestion().getId())
                    .questionText(a.getQuestion().getQuestionText())
                    .selectedOption(selected).correctOption(correctOpt)
                    .isCorrect(a.isCorrect()).scoreEarned(a.getScoreEarned())
                    .explanation(a.getQuestion().getExplanation())
                    .build();
        }).collect(Collectors.toList());

        boolean passed = attempt.getScore() >= attempt.getQuiz().getPassingScore();
        return ResultResponse.builder()
                .attemptId(attempt.getId()).quizId(attempt.getQuiz().getId())
                .quizTitle(attempt.getQuiz().getTitle()).status(attempt.getStatus())
                .score(attempt.getScore()).totalQuestions(attempt.getTotalQuestions())
                .correctAnswers(attempt.getCorrectAnswers()).timeTakenSeconds(attempt.getTimeTakenSeconds())
                .isPassed(passed).completedAt(attempt.getCompletedAt()).breakdown(breakdown).build();
    }

    @Transactional(readOnly = true)
    public List<AttemptResponse> getMyAttempts(Long studentId) {
        return attemptRepository.findByStudentIdOrderByCreatedAtDesc(studentId).stream()
                .map(a -> buildAttemptResponse(a, null)).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public LeaderboardResponse getLeaderboard(Long quizId) {
        QuizEntity quiz = quizRepository.findById(quizId)
                .orElseThrow(() -> new RuntimeException("NOT_FOUND: Quiz not found"));
        List<QuizAttemptEntity> attempts = attemptRepository.findLeaderboard(quizId);
        List<LeaderboardResponse.Entry> entries = new ArrayList<>();
        for (int i = 0; i < attempts.size(); i++) {
            QuizAttemptEntity a = attempts.get(i);
            entries.add(LeaderboardResponse.Entry.builder()
                    .rank(i + 1).studentId(a.getStudent().getId())
                    .studentName(a.getStudent().getFullName())
                    .score(a.getScore()).timeTakenSeconds(a.getTimeTakenSeconds())
                    .completedAt(a.getCompletedAt()).build());
        }
        return LeaderboardResponse.builder().quizId(quizId).quizTitle(quiz.getTitle()).entries(entries).build();
    }

    @Transactional
    public void abandonAttempt(Long attemptId, Long studentId) {
        QuizAttemptEntity attempt = attemptRepository.findByIdAndStudentId(attemptId, studentId)
                .orElseThrow(() -> new RuntimeException("NOT_FOUND: Attempt not found"));
        if (attempt.getStatus() != QuizAttemptStatus.IN_PROGRESS)
            throw new RuntimeException("BAD_REQUEST: Attempt is not in progress");
        attempt.setStatus(QuizAttemptStatus.ABANDONED);
        attempt.setCompletedAt(LocalDateTime.now());
        attemptRepository.save(attempt);
    }

    @Transactional(readOnly = true)
    public List<AttemptResponse> getAttemptsByQuiz(Long quizId) {
        return attemptRepository.findByQuizIdOrderByCreatedAtDesc(quizId).stream()
                .map(a -> buildAttemptResponse(a, null)).collect(Collectors.toList());
    }

    public Object getMyPerformance(Long studentId) {
        return aiClient.getSubjectPerformance(studentId);
    }

    public Object getInsights(Long studentId) {
        return aiClient.getInsights(studentId);
    }

    private QuestionResponse getNextQuestion(QuizAttemptEntity attempt, QuizEntity quiz, List<Long> answeredIds) {
        if (quiz.isAdaptive() && !answeredIds.isEmpty()) {
            AiServiceClient.NextQuestionResponse aiResp = aiClient.nextQuestion(
                    attempt.getId(), quiz.getId(), attempt.getCurrentDifficulty(), answeredIds);
            if (aiResp != null && aiResp.getQuestionId() != null) {
                return questionRepository.findById(aiResp.getQuestionId())
                        .map(this::toQuestionResponse).orElse(null);
            }
        }
        return questionRepository.findByQuizIdOrderByOrderIndex(quiz.getId()).stream()
                .filter(q -> !answeredIds.contains(q.getId()))
                .findFirst().map(this::toQuestionResponse).orElse(null);
    }

    private QuestionResponse toQuestionResponse(QuestionEntity q) {
        List<QuestionResponse.OptionResponse> opts = q.getOptions().stream()
                .map(o -> new QuestionResponse.OptionResponse(o.getId(), o.getOptionText(), o.getOrderIndex()))
                .collect(Collectors.toList());
        return new QuestionResponse(q.getId(), q.getQuestionText(), q.getQuestionType(),
                q.getDifficulty(), q.getPoints(), q.getOrderIndex(), opts);
    }

    private AttemptResponse buildAttemptResponse(QuizAttemptEntity a, QuestionResponse currentQ) {
        boolean passed = a.getStatus() == QuizAttemptStatus.COMPLETED
                && a.getScore() >= a.getQuiz().getPassingScore();
        return AttemptResponse.builder()
                .id(a.getId()).quizId(a.getQuiz().getId()).quizTitle(a.getQuiz().getTitle())
                .status(a.getStatus()).score(a.getScore()).totalQuestions(a.getTotalQuestions())
                .correctAnswers(a.getCorrectAnswers()).currentDifficulty(a.getCurrentDifficulty())
                .timeLimit(a.getQuiz().getTimeLimit())
                .startedAt(a.getStartedAt()).completedAt(a.getCompletedAt())
                .currentQuestion(currentQ).isPassed(passed).build();
    }
}
