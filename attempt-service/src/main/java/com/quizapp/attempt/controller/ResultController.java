package com.quizapp.attempt.controller;

import com.quizapp.attempt.dto.response.ApiResponse;
import com.quizapp.attempt.dto.response.LeaderboardResponse;
import com.quizapp.attempt.service.AttemptService;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/results")
@RequiredArgsConstructor
public class ResultController {

    private final AttemptService attemptService;

    @GetMapping("/leaderboard/{quizId}")
    public ResponseEntity<ApiResponse<LeaderboardResponse>> leaderboard(@PathVariable Long quizId) {
        return ResponseEntity.ok(ApiResponse.success(attemptService.getLeaderboard(quizId)));
    }

    @GetMapping("/my-performance")
    public ResponseEntity<ApiResponse<Object>> myPerformance(HttpServletRequest req) {
        Long studentId = (Long) req.getAttribute("userId");
        return ResponseEntity.ok(ApiResponse.success(attemptService.getMyPerformance(studentId)));
    }

    @GetMapping("/insights")
    public ResponseEntity<ApiResponse<Object>> insights(HttpServletRequest req) {
        Long studentId = (Long) req.getAttribute("userId");
        return ResponseEntity.ok(ApiResponse.success(attemptService.getInsights(studentId)));
    }
}
