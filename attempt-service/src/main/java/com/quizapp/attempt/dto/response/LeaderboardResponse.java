package com.quizapp.attempt.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class LeaderboardResponse {
    private Long quizId;
    private String quizTitle;
    private List<Entry> entries;

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class Entry {
        private int rank;
        private Long studentId;
        private String studentName;
        private double score;
        private int timeTakenSeconds;
        private LocalDateTime completedAt;
    }
}
