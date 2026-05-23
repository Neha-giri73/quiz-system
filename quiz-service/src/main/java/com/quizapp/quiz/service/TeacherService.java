package com.quizapp.quiz.service;

import com.quizapp.quiz.dto.response.QuizResponse;
import com.quizapp.quiz.dto.response.TeacherDashboardResponse;
import com.quizapp.quiz.entity.QuizAttemptEntity;
import com.quizapp.quiz.repository.QuizAttemptRepository;
import com.quizapp.quiz.repository.QuizRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class TeacherService {

    private final QuizRepository quizRepository;
    private final QuizAttemptRepository quizAttemptRepository;
    private final QuizService quizService;

    @Transactional(readOnly = true)
    public TeacherDashboardResponse getDashboard(Long teacherId) {
        var quizzes = quizRepository.findByTeacherId(teacherId);
        long published = quizzes.stream().filter(q -> q.isPublished()).count();
        long totalAttempts = quizzes.stream()
                .mapToLong(q -> quizAttemptRepository.countByQuizId(q.getId()))
                .sum();
        double avgScore = quizzes.stream()
                .flatMap(q -> quizAttemptRepository.findByQuizId(q.getId()).stream())
                .mapToDouble(a -> a.getScore() != null ? a.getScore() : 0.0)
                .average().orElse(0.0);
        List<TeacherDashboardResponse.QuizSummary> summaries = quizzes.stream()
                .limit(5)
                .map(q -> {
                    long attempts = quizAttemptRepository.countByQuizId(q.getId());
                    double avg = quizAttemptRepository.findByQuizId(q.getId()).stream()
                            .mapToDouble(a -> a.getScore() != null ? a.getScore() : 0.0).average().orElse(0.0);
                    return TeacherDashboardResponse.QuizSummary.builder()
                            .id(q.getId()).title(q.getTitle()).subject(q.getSubject())
                            .attemptCount(attempts).avgScore(avg).isPublished(q.isPublished())
                            .build();
                }).collect(Collectors.toList());
        return TeacherDashboardResponse.builder()
                .totalQuizzes(quizzes.size()).publishedQuizzes(published)
                .totalAttempts(totalAttempts).averageScore(avgScore)
                .recentQuizzes(summaries).build();
    }

    @Transactional(readOnly = true)
    public List<QuizResponse> getMyQuizzes(Long teacherId) {
        return quizRepository.findByTeacherId(teacherId).stream()
                .map(quizService::toResponse).collect(Collectors.toList());
    }

    public QuizResponse getQuizOverview(Long quizId, Long teacherId) {
        return quizService.getQuizStats(quizId, teacherId);
    }
}
