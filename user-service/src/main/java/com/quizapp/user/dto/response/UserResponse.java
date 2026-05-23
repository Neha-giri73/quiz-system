package com.quizapp.user.dto.response;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data @NoArgsConstructor @AllArgsConstructor
public class UserResponse {
    private Long id;
    private String username;
    private String fullName;
    private String email;
    private String role;
    @JsonProperty("isActive") private boolean isActive;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
