package com.quizapp.ai.controller;

import com.quizapp.ai.dto.*;
import com.quizapp.ai.service.AiService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/ai")
@RequiredArgsConstructor
public class AiController {

    private final AiService aiService;

    @PostMapping("/process-answer")
    public ResponseEntity<ApiResponse<ProcessAnswerResponse>> processAnswer(
            @RequestBody ProcessAnswerRequest req) {
        return ResponseEntity.ok(ApiResponse.success(aiService.processAnswer(req)));
    }

    @PostMapping("/next-question")
    public ResponseEntity<ApiResponse<NextQuestionResponse>> nextQuestion(
            @RequestBody NextQuestionRequest req) {
        return ResponseEntity.ok(ApiResponse.success(aiService.nextQuestion(req)));
    }

    @GetMapping("/initial-difficulty")
    public ResponseEntity<ApiResponse<InitialDifficultyResponse>> initialDifficulty(
            @RequestParam Long studentId,
            @RequestParam String subject,
            @RequestParam(required = false) String topic) {
        return ResponseEntity.ok(ApiResponse.success(aiService.getInitialDifficulty(studentId, subject, topic)));
    }

    @GetMapping("/insights/{studentId}")
    public ResponseEntity<ApiResponse<InsightsResponse>> insights(@PathVariable Long studentId) {
        return ResponseEntity.ok(ApiResponse.success(aiService.getInsights(studentId)));
    }

    @GetMapping("/performance/{studentId}")
    public ResponseEntity<ApiResponse<List<SubjectPerformanceResponse>>> performance(
            @PathVariable Long studentId) {
        return ResponseEntity.ok(ApiResponse.success(aiService.getSubjectPerformance(studentId)));
    }
}
