package com.quizapp.attempt.client;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.quizapp.attempt.entity.DifficultyLevel;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;
import org.springframework.web.client.RestClient;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Component
public class AiServiceClient {

    private final RestClient restClient;
    private final ObjectMapper objectMapper;

    public AiServiceClient(@Value("${ai.service.url}") String aiServiceUrl, ObjectMapper objectMapper) {
        this.restClient = RestClient.builder().baseUrl(aiServiceUrl).build();
        this.objectMapper = objectMapper;
    }

    private String getAuthHeader() {
        var attrs = (ServletRequestAttributes) RequestContextHolder.getRequestAttributes();
        if (attrs == null) return null;
        return attrs.getRequest().getHeader("Authorization");
    }

    @SuppressWarnings("unchecked")
    private <T> T unwrap(Map<?, ?> raw, Class<T> type) {
        if (raw == null) return null;
        Object data = raw.get("data");
        if (data == null) return null;
        return objectMapper.convertValue(data, type);
    }

    public ProcessAnswerResponse processAnswer(Long studentId, boolean isCorrect,
                                               int timeTakenSeconds, String subject, String topic) {
        Map<String, Object> req = new HashMap<>();
        req.put("studentId", studentId);
        req.put("isCorrect", isCorrect);
        req.put("timeTakenSeconds", timeTakenSeconds);
        req.put("subject", subject != null ? subject : "General");
        req.put("topic", topic);
        try {
            Map<?, ?> raw = restClient.post().uri("/api/ai/process-answer")
                    .header("Authorization", getAuthHeader())
                    .body(req)
                    .retrieve()
                    .body(Map.class);
            return unwrap(raw, ProcessAnswerResponse.class);
        } catch (Exception e) {
            return null;
        }
    }

    public NextQuestionResponse nextQuestion(Long attemptId, Long quizId,
                                              DifficultyLevel currentDifficulty, List<Long> answeredIds) {
        Map<String, Object> req = new HashMap<>();
        req.put("attemptId", attemptId);
        req.put("quizId", quizId);
        req.put("currentDifficulty", currentDifficulty.name());
        req.put("answeredQuestionIds", answeredIds);
        try {
            Map<?, ?> raw = restClient.post().uri("/api/ai/next-question")
                    .header("Authorization", getAuthHeader())
                    .body(req)
                    .retrieve()
                    .body(Map.class);
            return unwrap(raw, NextQuestionResponse.class);
        } catch (Exception e) {
            return null;
        }
    }

    public DifficultyLevel getInitialDifficulty(Long studentId, String subject, String topic) {
        String uri = "/api/ai/initial-difficulty?studentId=" + studentId
                + "&subject=" + subject + (topic != null ? "&topic=" + topic : "");
        try {
            Map<?, ?> raw = restClient.get().uri(uri)
                    .header("Authorization", getAuthHeader())
                    .retrieve()
                    .body(Map.class);
            InitialDifficultyResponse resp = unwrap(raw, InitialDifficultyResponse.class);
            if (resp == null) return DifficultyLevel.EASY;
            return DifficultyLevel.valueOf(resp.getDifficultyLevel());
        } catch (Exception e) {
            return DifficultyLevel.EASY;
        }
    }

    public Object getInsights(Long studentId) {
        try {
            Map<?, ?> raw = restClient.get().uri("/api/ai/insights/" + studentId)
                    .header("Authorization", getAuthHeader())
                    .retrieve()
                    .body(Map.class);
            return raw != null ? raw.get("data") : null;
        } catch (Exception e) {
            return null;
        }
    }

    public Object getSubjectPerformance(Long studentId) {
        try {
            Map<?, ?> raw = restClient.get().uri("/api/ai/performance/" + studentId)
                    .header("Authorization", getAuthHeader())
                    .retrieve()
                    .body(Map.class);
            return raw != null ? raw.get("data") : null;
        } catch (Exception e) {
            return null;
        }
    }

    @Data @NoArgsConstructor @AllArgsConstructor
    public static class ProcessAnswerResponse {
        private boolean isCorrect;
        private String nextDifficulty;
        private double updatedScore;
        private String feedbackMessage;
    }

    @Data @NoArgsConstructor @AllArgsConstructor
    public static class NextQuestionResponse {
        private Long questionId;
    }

    @Data @NoArgsConstructor @AllArgsConstructor
    public static class InitialDifficultyResponse {
        private String difficultyLevel;
    }
}
