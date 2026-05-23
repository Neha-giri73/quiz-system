package com.quizapp.ai.service;

import com.quizapp.ai.dto.*;
import com.quizapp.ai.engine.AdaptiveDifficultyEngine;
import com.quizapp.ai.engine.AiDifficultyLevel;
import com.quizapp.ai.entity.DifficultyLevel;
import com.quizapp.ai.entity.StudentPerformanceEntity;
import com.quizapp.ai.repository.StudentPerformanceRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AiService {

    private final AdaptiveDifficultyEngine engine;
    private final StudentPerformanceRepository performanceRepository;

    @Transactional
    public ProcessAnswerResponse processAnswer(ProcessAnswerRequest req) {
        AdaptiveDifficultyEngine.ProcessResult result = engine.processAnswer(
                req.getStudentId(), req.isCorrect(),
                req.getTimeTakenSeconds(),
                req.getSubject() != null ? req.getSubject() : "General",
                req.getTopic());
        return ProcessAnswerResponse.builder()
                .isCorrect(req.isCorrect())
                .nextDifficulty(result.nextDifficulty().name())
                .updatedScore(result.updatedScore())
                .feedbackMessage(result.feedbackMessage())
                .build();
    }

    public NextQuestionResponse nextQuestion(NextQuestionRequest req) {
        DifficultyLevel diff;
        try { diff = DifficultyLevel.valueOf(req.getCurrentDifficulty()); }
        catch (Exception e) { diff = DifficultyLevel.EASY; }
        Long nextId = engine.selectNextQuestion(req.getQuizId(), diff,
                req.getAnsweredQuestionIds() != null ? req.getAnsweredQuestionIds() : List.of());
        return new NextQuestionResponse(nextId);
    }

    public InitialDifficultyResponse getInitialDifficulty(Long studentId, String subject, String topic) {
        List<StudentPerformanceEntity> perfs = performanceRepository.findByStudentId(studentId);
        double score = perfs.stream()
                .filter(p -> (subject == null || subject.equals(p.getSubject()))
                        && (topic == null || topic.equals(p.getTopic())))
                .mapToDouble(StudentPerformanceEntity::getPerformanceScore)
                .average().orElse(50.0);
        return new InitialDifficultyResponse(AiDifficultyLevel.fromScore(score).name());
    }

    public InsightsResponse getInsights(Long studentId) {
        List<StudentPerformanceEntity> perfs = performanceRepository.findByStudentId(studentId);
        double overall = perfs.stream().mapToDouble(StudentPerformanceEntity::getPerformanceScore)
                .average().orElse(50.0);
        Map<String, Double> subjectScores = perfs.stream()
                .collect(Collectors.groupingBy(StudentPerformanceEntity::getSubject,
                        Collectors.averagingDouble(StudentPerformanceEntity::getPerformanceScore)));
        List<String> strong = subjectScores.entrySet().stream()
                .filter(e -> e.getValue() >= 70).map(Map.Entry::getKey).collect(Collectors.toList());
        List<String> weak = subjectScores.entrySet().stream()
                .filter(e -> e.getValue() < 50).map(Map.Entry::getKey).collect(Collectors.toList());
        return InsightsResponse.builder()
                .studentId(studentId).overallScore(overall)
                .recommendedDifficulty(AiDifficultyLevel.fromScore(overall).name())
                .strongSubjects(strong).weakSubjects(weak).subjectScores(subjectScores).build();
    }

    public List<SubjectPerformanceResponse> getSubjectPerformance(Long studentId) {
        return performanceRepository.findByStudentId(studentId).stream()
                .map(p -> SubjectPerformanceResponse.builder()
                        .subject(p.getSubject()).topic(p.getTopic())
                        .performanceScore(p.getPerformanceScore())
                        .totalAnswered(p.getTotalAnswered()).correctAnswered(p.getCorrectAnswered())
                        .currentDifficulty(p.getCurrentDifficulty().name()).build())
                .collect(Collectors.toList());
    }
}
