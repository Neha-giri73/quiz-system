package com.quizapp.attempt.client;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;

import java.util.HashMap;
import java.util.Map;

@Component
public class NotificationServiceClient {

    private final RestClient restClient;

    public NotificationServiceClient(@Value("${notification.service.url}") String notificationUrl) {
        this.restClient = RestClient.builder().baseUrl(notificationUrl).build();
    }

    private String getAuthHeader() {
        var attrs = (ServletRequestAttributes) RequestContextHolder.getRequestAttributes();
        if (attrs == null) return null;
        return attrs.getRequest().getHeader("Authorization");
    }

    public void sendQuizResult(Long quizId, String quizTitle, double score) {
        Map<String, Object> req = new HashMap<>();
        req.put("quizId", quizId);
        req.put("quizTitle", quizTitle);
        req.put("score", score);
        try {
            restClient.post().uri("/api/notifications/quiz-result")
                    .header("Authorization", getAuthHeader())
                    .body(req).retrieve().toBodilessEntity();
        } catch (Exception ignored) {}
    }
}
