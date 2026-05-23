package com.quizapp.quiz.controller;

import com.quizapp.quiz.dto.request.QuizRequest;
import com.quizapp.quiz.dto.response.ApiResponse;
import com.quizapp.quiz.dto.response.QuizResponse;
import com.quizapp.quiz.service.QuizService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/quizzes")
@RequiredArgsConstructor
public class QuizController {

    private final QuizService quizService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<QuizResponse>>> getAllPublished() {
        return ResponseEntity.ok(ApiResponse.success(quizService.getAllPublished()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<QuizResponse>> getById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(quizService.getQuizById(id)));
    }

    @GetMapping("/my")
    public ResponseEntity<ApiResponse<List<QuizResponse>>> getMyQuizzes(HttpServletRequest req) {
        Long teacherId = (Long) req.getAttribute("userId");
        return ResponseEntity.ok(ApiResponse.success(quizService.getMyQuizzes(teacherId)));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<QuizResponse>> create(@Valid @RequestBody QuizRequest body,
                                                             HttpServletRequest req) {
        Long teacherId = (Long) req.getAttribute("userId");
        return ResponseEntity.ok(ApiResponse.success(quizService.createQuiz(body, teacherId)));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<QuizResponse>> update(@PathVariable Long id,
                                                             @Valid @RequestBody QuizRequest body,
                                                             HttpServletRequest req) {
        Long teacherId = (Long) req.getAttribute("userId");
        return ResponseEntity.ok(ApiResponse.success(quizService.updateQuiz(id, body, teacherId)));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable Long id, HttpServletRequest req) {
        Long teacherId = (Long) req.getAttribute("userId");
        String role = (String) req.getAttribute("role");
        quizService.deleteQuiz(id, teacherId, role);
        return ResponseEntity.ok(ApiResponse.success(null));
    }

    @PostMapping("/{id}/publish")
    public ResponseEntity<ApiResponse<QuizResponse>> publish(@PathVariable Long id, HttpServletRequest req) {
        Long teacherId = (Long) req.getAttribute("userId");
        return ResponseEntity.ok(ApiResponse.success(quizService.publishQuiz(id, teacherId)));
    }

    @GetMapping("/{id}/stats")
    public ResponseEntity<ApiResponse<QuizResponse>> stats(@PathVariable Long id, HttpServletRequest req) {
        Long teacherId = (Long) req.getAttribute("userId");
        return ResponseEntity.ok(ApiResponse.success(quizService.getQuizStats(id, teacherId)));
    }

    @GetMapping("/admin")
    public ResponseEntity<ApiResponse<List<QuizResponse>>> adminAll(HttpServletRequest req) {
        String role = (String) req.getAttribute("role");
        if (!"ADMIN".equals(role)) throw new RuntimeException("FORBIDDEN: Admin access required");
        return ResponseEntity.ok(ApiResponse.success(quizService.getAllQuizzes()));
    }
}
