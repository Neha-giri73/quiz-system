package com.quizapp.quiz.service;

import com.quizapp.quiz.dto.request.QuizRequest;
import com.quizapp.quiz.dto.response.QuizResponse;
import com.quizapp.quiz.entity.*;
import com.quizapp.quiz.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class QuizService {

    private final QuizRepository quizRepository;
    private final UserRepository userRepository;
    private final QuizAttemptRepository quizAttemptRepository;

    @Transactional
    public QuizResponse createQuiz(QuizRequest req, Long teacherId) {
        UserEntity teacher = userRepository.findById(teacherId)
                .orElseThrow(() -> new RuntimeException("NOT_FOUND: Teacher not found"));
        QuizEntity quiz = QuizEntity.builder()
                .title(req.getTitle())
                .description(req.getDescription())
                .subject(req.getSubject())
                .topic(req.getTopic())
                .difficulty(req.getDifficulty())
                .isAdaptive(req.isAdaptive())
                .timeLimit(req.getTimeLimit())
                .passingScore(req.getPassingScore())
                .maxAttempts(req.getMaxAttempts())
                .shuffleQuestions(req.isShuffleQuestions())
                .showResultsImmediately(req.isShowResultsImmediately())
                .startTime(req.getStartTime())
                .endTime(req.getEndTime())
                .teacher(teacher)
                .build();
        return toResponse(quizRepository.save(quiz));
    }

    @Transactional
    public QuizResponse updateQuiz(Long quizId, QuizRequest req, Long teacherId) {
        QuizEntity quiz = getOwnedQuiz(quizId, teacherId);
        quiz.setTitle(req.getTitle());
        quiz.setDescription(req.getDescription());
        quiz.setSubject(req.getSubject());
        quiz.setTopic(req.getTopic());
        quiz.setDifficulty(req.getDifficulty());
        quiz.setAdaptive(req.isAdaptive());
        quiz.setTimeLimit(req.getTimeLimit());
        quiz.setPassingScore(req.getPassingScore());
        quiz.setMaxAttempts(req.getMaxAttempts());
        quiz.setShuffleQuestions(req.isShuffleQuestions());
        quiz.setShowResultsImmediately(req.isShowResultsImmediately());
        quiz.setStartTime(req.getStartTime());
        quiz.setEndTime(req.getEndTime());
        return toResponse(quizRepository.save(quiz));
    }

    @Transactional
    public void deleteQuiz(Long quizId, Long teacherId, String role) {
        QuizEntity quiz = quizRepository.findById(quizId)
                .orElseThrow(() -> new RuntimeException("NOT_FOUND: Quiz not found"));
        if (!role.equals("ADMIN") && !quiz.getTeacher().getId().equals(teacherId)) {
            throw new RuntimeException("FORBIDDEN: Not your quiz");
        }
        quizRepository.delete(quiz);
    }

    @Transactional
    public QuizResponse publishQuiz(Long quizId, Long teacherId) {
        QuizEntity quiz = getOwnedQuiz(quizId, teacherId);
        if (quiz.getQuestions() == null || quiz.getQuestions().size() < 3) {
            throw new RuntimeException("BAD_REQUEST: Quiz must have at least 3 questions before publishing");
        }
        quiz.setPublished(true);
        return toResponse(quizRepository.save(quiz));
    }

    @Transactional(readOnly = true)
    public List<QuizResponse> getAllPublished() {
        return quizRepository.findByIsPublishedTrue().stream().map(this::toResponse).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<QuizResponse> getAllQuizzes() {
        return quizRepository.findAll().stream().map(this::toResponse).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public QuizResponse getQuizById(Long quizId) {
        return toResponse(quizRepository.findById(quizId)
                .orElseThrow(() -> new RuntimeException("NOT_FOUND: Quiz not found")));
    }

    @Transactional(readOnly = true)
    public List<QuizResponse> getMyQuizzes(Long teacherId) {
        return quizRepository.findByTeacherId(teacherId).stream().map(this::toResponse).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public QuizResponse getQuizStats(Long quizId, Long teacherId) {
        QuizEntity quiz = getOwnedQuiz(quizId, teacherId);
        long attempts = quizAttemptRepository.countByQuizId(quizId);
        List<QuizAttemptEntity> attemptList = quizAttemptRepository.findByQuizId(quizId);
        double avg = attemptList.stream()
                .mapToDouble(a -> a.getScore() != null ? a.getScore() : 0.0)
                .average().orElse(0.0);
        QuizResponse r = toResponse(quiz);
        r.setTotalAttempts((int) attempts);
        r.setAverageScore(avg);
        return r;
    }

    private QuizEntity getOwnedQuiz(Long quizId, Long teacherId) {
        QuizEntity quiz = quizRepository.findById(quizId)
                .orElseThrow(() -> new RuntimeException("NOT_FOUND: Quiz not found"));
        if (!quiz.getTeacher().getId().equals(teacherId)) {
            throw new RuntimeException("FORBIDDEN: Not your quiz");
        }
        return quiz;
    }

    public QuizResponse toResponse(QuizEntity q) {
        int easy = 0, medium = 0, hard = 0;
        if (q.getQuestions() != null) {
            for (QuestionEntity qn : q.getQuestions()) {
                if (qn.getDifficulty() == DifficultyLevel.EASY) easy++;
                else if (qn.getDifficulty() == DifficultyLevel.MEDIUM) medium++;
                else hard++;
            }
        }
        List<QuizAttemptEntity> attemptList = quizAttemptRepository.findByQuizId(q.getId());
        long attempts = attemptList.size();
        double avg = attemptList.stream()
                .mapToDouble(a -> a.getScore() != null ? a.getScore() : 0.0)
                .average().orElse(0.0);
        return new QuizResponse(
                q.getId(), q.getTitle(), q.getDescription(), q.getSubject(), q.getTopic(),
                q.getDifficulty(), q.isAdaptive(),
                q.getTeacher() != null ? q.getTeacher().getFullName() : null,
                q.getQuestions() != null ? q.getQuestions().size() : 0,
                q.getTimeLimit(), q.getPassingScore(),
                easy, medium, hard,
                (int) attempts, avg,
                q.isPublished(), q.getStartTime(), q.getEndTime(), q.getCreatedAt()
        );
    }
}
