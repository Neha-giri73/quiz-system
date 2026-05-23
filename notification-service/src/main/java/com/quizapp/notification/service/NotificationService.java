package com.quizapp.notification.service;

import com.quizapp.notification.dto.response.NotificationResponse;
import com.quizapp.notification.entity.NotificationEntity;
import com.quizapp.notification.entity.NotificationType;
import com.quizapp.notification.entity.QuizScheduleEntity;
import com.quizapp.notification.entity.UserEntity;
import com.quizapp.notification.repository.NotificationRepository;
import com.quizapp.notification.repository.QuizScheduleRepository;
import com.quizapp.notification.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final QuizScheduleRepository scheduleRepository;
    private final UserRepository userRepository;

    public List<NotificationResponse> getMyNotifications(Long userId) {
        return notificationRepository.findByUserIdOrderByCreatedAtDesc(userId).stream()
                .map(this::toResponse).collect(Collectors.toList());
    }

    public long getUnreadCount(Long userId) {
        return notificationRepository.countByUserIdAndIsReadFalse(userId);
    }

    @Transactional
    public NotificationResponse markRead(Long notificationId, Long userId) {
        NotificationEntity n = notificationRepository.findById(notificationId)
                .orElseThrow(() -> new RuntimeException("NOT_FOUND: Notification not found"));
        if (!n.getUser().getId().equals(userId)) {
            throw new RuntimeException("FORBIDDEN: Not your notification");
        }
        n.setRead(true);
        return toResponse(notificationRepository.save(n));
    }

    @Transactional
    public void sendQuizResultNotification(Long userId, Long quizId, String quizTitle, double score) {
        UserEntity user = userRepository.getReferenceById(userId);
        String msg = String.format("You scored %.1f%% on \"%s\".", score, quizTitle);
        notificationRepository.save(NotificationEntity.builder()
                .user(user).type(NotificationType.QUIZ_RESULT)
                .title("Quiz Result").message(msg).referenceId(quizId).build());
    }

    @Transactional
    public void markAllAsRead(Long userId) {
        notificationRepository.findByUserIdOrderByCreatedAtDesc(userId).stream()
                .filter(n -> !n.isRead())
                .forEach(n -> { n.setRead(true); notificationRepository.save(n); });
    }

    @Scheduled(fixedDelay = 300000)
    @Transactional
    public void sendUpcomingQuizReminders() {
        LocalDateTime now = LocalDateTime.now();
        LocalDateTime threshold = now.plusHours(1);
        List<QuizScheduleEntity> pending = scheduleRepository.findPendingReminders(now, threshold);
        for (QuizScheduleEntity schedule : pending) {
            log.info("Sending reminder for quiz: {}", schedule.getQuiz().getTitle());
            schedule.setReminderSent(true);
            scheduleRepository.save(schedule);
        }
    }

    private NotificationResponse toResponse(NotificationEntity n) {
        return NotificationResponse.builder()
                .id(n.getId()).type(n.getType()).title(n.getTitle()).message(n.getMessage())
                .isRead(n.isRead()).referenceId(n.getReferenceId())
                .actionUrl(n.getActionUrl()).createdAt(n.getCreatedAt()).build();
    }
}
