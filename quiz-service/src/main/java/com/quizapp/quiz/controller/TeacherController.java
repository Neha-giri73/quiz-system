package com.quizapp.quiz.controller;

import com.quizapp.quiz.dto.response.ApiResponse;
import com.quizapp.quiz.dto.response.QuizResponse;
import com.quizapp.quiz.dto.response.TeacherDashboardResponse;
import com.quizapp.quiz.service.TeacherService;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/teacher")
@RequiredArgsConstructor
public class TeacherController {

    private final TeacherService teacherService;

    @GetMapping("/dashboard")
    public ResponseEntity<ApiResponse<TeacherDashboardResponse>> dashboard(HttpServletRequest req) {
        Long teacherId = (Long) req.getAttribute("userId");
        return ResponseEntity.ok(ApiResponse.success(teacherService.getDashboard(teacherId)));
    }

    @GetMapping("/quizzes")
    public ResponseEntity<ApiResponse<List<QuizResponse>>> myQuizzes(HttpServletRequest req) {
        Long teacherId = (Long) req.getAttribute("userId");
        return ResponseEntity.ok(ApiResponse.success(teacherService.getMyQuizzes(teacherId)));
    }

    @GetMapping("/quiz/{id}/overview")
    public ResponseEntity<ApiResponse<QuizResponse>> overview(@PathVariable Long id, HttpServletRequest req) {
        Long teacherId = (Long) req.getAttribute("userId");
        return ResponseEntity.ok(ApiResponse.success(teacherService.getQuizOverview(id, teacherId)));
    }
}
