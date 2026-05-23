package com.quizapp.quiz.controller;

import com.quizapp.quiz.dto.request.QuestionRequest;
import com.quizapp.quiz.dto.response.ApiResponse;
import com.quizapp.quiz.dto.response.QuestionResponse;
import com.quizapp.quiz.service.QuestionService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/questions")
@RequiredArgsConstructor
public class QuestionController {

    private final QuestionService questionService;

    @GetMapping("/quiz/{quizId}")
    public ResponseEntity<ApiResponse<List<QuestionResponse>>> getQuestions(@PathVariable Long quizId,
                                                                             HttpServletRequest req) {
        String role = (String) req.getAttribute("role");
        boolean showAnswers = "TEACHER".equals(role) || "ADMIN".equals(role);
        return ResponseEntity.ok(ApiResponse.success(questionService.getQuestions(quizId, showAnswers)));
    }

    @PostMapping("/quiz/{quizId}")
    public ResponseEntity<ApiResponse<QuestionResponse>> add(@PathVariable Long quizId,
                                                              @Valid @RequestBody QuestionRequest body,
                                                              HttpServletRequest req) {
        Long teacherId = (Long) req.getAttribute("userId");
        return ResponseEntity.ok(ApiResponse.success(questionService.addQuestion(quizId, body, teacherId)));
    }

    @PostMapping("/quiz/{quizId}/bulk")
    public ResponseEntity<ApiResponse<List<QuestionResponse>>> bulkAdd(@PathVariable Long quizId,
                                                                        @RequestBody List<@Valid QuestionRequest> body,
                                                                        HttpServletRequest req) {
        Long teacherId = (Long) req.getAttribute("userId");
        return ResponseEntity.ok(ApiResponse.success(questionService.bulkAdd(quizId, body, teacherId)));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<QuestionResponse>> update(@PathVariable Long id,
                                                                 @Valid @RequestBody QuestionRequest body,
                                                                 HttpServletRequest req) {
        Long teacherId = (Long) req.getAttribute("userId");
        return ResponseEntity.ok(ApiResponse.success(questionService.updateQuestion(id, body, teacherId)));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable Long id, HttpServletRequest req) {
        Long teacherId = (Long) req.getAttribute("userId");
        questionService.deleteQuestion(id, teacherId);
        return ResponseEntity.ok(ApiResponse.success(null));
    }
}
