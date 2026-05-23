package com.quizapp.quiz.service;

import com.quizapp.quiz.dto.request.QuestionRequest;
import com.quizapp.quiz.dto.response.QuestionResponse;
import com.quizapp.quiz.entity.*;
import com.quizapp.quiz.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class QuestionService {

    private final QuestionRepository questionRepository;
    private final QuizRepository quizRepository;
    private final AnswerOptionRepository answerOptionRepository;

    @Transactional(readOnly = true)
    public List<QuestionResponse> getQuestions(Long quizId, boolean showAnswers) {
        return questionRepository.findByQuizIdOrderByOrderIndex(quizId).stream()
                .map(q -> toResponse(q, showAnswers))
                .collect(Collectors.toList());
    }

    @Transactional
    public QuestionResponse addQuestion(Long quizId, QuestionRequest req, Long teacherId) {
        QuizEntity quiz = getOwnedQuiz(quizId, teacherId);
        validateOptions(req);
        QuestionEntity q = buildQuestion(req, quiz);
        return toResponse(questionRepository.save(q), true);
    }

    @Transactional
    public QuestionResponse updateQuestion(Long questionId, QuestionRequest req, Long teacherId) {
        QuestionEntity q = questionRepository.findById(questionId)
                .orElseThrow(() -> new RuntimeException("NOT_FOUND: Question not found"));
        if (!q.getQuiz().getTeacher().getId().equals(teacherId)) {
            throw new RuntimeException("FORBIDDEN: Not your question");
        }
        validateOptions(req);
        answerOptionRepository.deleteAll(q.getOptions());
        q.getOptions().clear();
        q.setQuestionText(req.getQuestionText());
        q.setQuestionType(req.getQuestionType());
        q.setDifficulty(req.getDifficulty());
        q.setPoints(req.getPoints());
        q.setExplanation(req.getExplanation());
        q.setImageUrl(req.getImageUrl());
        q.setOrderIndex(req.getOrderIndex());
        List<AnswerOptionEntity> opts = buildOptions(req, q);
        q.setOptions(opts);
        return toResponse(questionRepository.save(q), true);
    }

    @Transactional
    public void deleteQuestion(Long questionId, Long teacherId) {
        QuestionEntity q = questionRepository.findById(questionId)
                .orElseThrow(() -> new RuntimeException("NOT_FOUND: Question not found"));
        if (!q.getQuiz().getTeacher().getId().equals(teacherId)) {
            throw new RuntimeException("FORBIDDEN: Not your question");
        }
        questionRepository.delete(q);
    }

    @Transactional
    public List<QuestionResponse> bulkAdd(Long quizId, List<QuestionRequest> reqs, Long teacherId) {
        QuizEntity quiz = getOwnedQuiz(quizId, teacherId);
        return reqs.stream().map(req -> {
            validateOptions(req);
            return toResponse(questionRepository.save(buildQuestion(req, quiz)), true);
        }).collect(Collectors.toList());
    }

    private void validateOptions(QuestionRequest req) {
        long correctCount = req.getOptions().stream().filter(QuestionRequest.OptionRequest::isCorrect).count();
        if (req.getQuestionType() == QuestionType.MCQ || req.getQuestionType() == QuestionType.TRUE_FALSE) {
            if (correctCount != 1) {
                throw new RuntimeException("BAD_REQUEST: Exactly one correct answer required for " + req.getQuestionType());
            }
        } else if (req.getQuestionType() == QuestionType.MULTI_SELECT) {
            if (correctCount < 1) {
                throw new RuntimeException("BAD_REQUEST: At least one correct answer required for MULTI_SELECT");
            }
        }
    }

    private QuizEntity getOwnedQuiz(Long quizId, Long teacherId) {
        QuizEntity quiz = quizRepository.findById(quizId)
                .orElseThrow(() -> new RuntimeException("NOT_FOUND: Quiz not found"));
        if (!quiz.getTeacher().getId().equals(teacherId)) {
            throw new RuntimeException("FORBIDDEN: Not your quiz");
        }
        return quiz;
    }

    private QuestionEntity buildQuestion(QuestionRequest req, QuizEntity quiz) {
        QuestionEntity q = QuestionEntity.builder()
                .questionText(req.getQuestionText())
                .questionType(req.getQuestionType())
                .difficulty(req.getDifficulty())
                .points(req.getPoints())
                .explanation(req.getExplanation())
                .imageUrl(req.getImageUrl())
                .orderIndex(req.getOrderIndex())
                .quiz(quiz)
                .build();
        q.setOptions(buildOptions(req, q));
        return q;
    }

    private List<AnswerOptionEntity> buildOptions(QuestionRequest req, QuestionEntity q) {
        List<AnswerOptionEntity> opts = new ArrayList<>();
        for (QuestionRequest.OptionRequest or : req.getOptions()) {
            opts.add(AnswerOptionEntity.builder()
                    .optionText(or.getOptionText())
                    .isCorrect(or.isCorrect())
                    .orderIndex(or.getOrderIndex())
                    .question(q)
                    .build());
        }
        return opts;
    }

    public QuestionResponse toResponse(QuestionEntity q, boolean showAnswers) {
        List<QuestionResponse.AnswerOptionResponse> opts = q.getOptions().stream()
                .map(o -> new QuestionResponse.AnswerOptionResponse(
                        o.getId(), o.getOptionText(),
                        showAnswers ? o.isCorrect() : null,
                        o.getOrderIndex()))
                .collect(Collectors.toList());
        return new QuestionResponse(q.getId(), q.getQuestionText(), q.getQuestionType(),
                q.getDifficulty(), q.getPoints(), q.getExplanation(), q.getImageUrl(),
                q.getOrderIndex(), opts);
    }
}
