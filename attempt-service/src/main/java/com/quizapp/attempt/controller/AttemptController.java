package com.quizapp.attempt.controller;

import com.quizapp.attempt.dto.request.SubmitAnswerRequest;
import com.quizapp.attempt.dto.response.*;
import com.quizapp.attempt.service.AttemptService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/attempts")
@RequiredArgsConstructor
public class AttemptController {

    private final AttemptService attemptService;

    @PostMapping("/quiz/{quizId}/start")
    public ResponseEntity<ApiResponse<AttemptResponse>> start(@PathVariable Long quizId,
                                                               HttpServletRequest req) {
        Long studentId = (Long) req.getAttribute("userId");
        return ResponseEntity.ok(ApiResponse.success(attemptService.startQuiz(quizId, studentId)));
    }

    @PostMapping("/{attemptId}/answer")
    public ResponseEntity<ApiResponse<AnswerSubmitResponse>> answer(@PathVariable Long attemptId,
                                                                     @Valid @RequestBody SubmitAnswerRequest body,
                                                                     HttpServletRequest req) {
        Long studentId = (Long) req.getAttribute("userId");
        return ResponseEntity.ok(ApiResponse.success(attemptService.submitAnswer(attemptId, studentId, body)));
    }

    @GetMapping("/my")
    public ResponseEntity<ApiResponse<List<AttemptResponse>>> myAttempts(HttpServletRequest req) {
        Long studentId = (Long) req.getAttribute("userId");
        return ResponseEntity.ok(ApiResponse.success(attemptService.getMyAttempts(studentId)));
    }

    @GetMapping("/{attemptId}/result")
    public ResponseEntity<ApiResponse<ResultResponse>> result(@PathVariable Long attemptId,
                                                               HttpServletRequest req) {
        Long studentId = (Long) req.getAttribute("userId");
        return ResponseEntity.ok(ApiResponse.success(attemptService.getResult(attemptId, studentId)));
    }

    @PostMapping("/{attemptId}/abandon")
    public ResponseEntity<ApiResponse<Void>> abandon(@PathVariable Long attemptId,
                                                      HttpServletRequest req) {
        Long studentId = (Long) req.getAttribute("userId");
        attemptService.abandonAttempt(attemptId, studentId);
        return ResponseEntity.ok(ApiResponse.success(null));
    }

    @GetMapping("/quiz/{quizId}")
    public ResponseEntity<ApiResponse<List<AttemptResponse>>> byQuiz(@PathVariable Long quizId) {
        return ResponseEntity.ok(ApiResponse.success(attemptService.getAttemptsByQuiz(quizId)));
    }
}
