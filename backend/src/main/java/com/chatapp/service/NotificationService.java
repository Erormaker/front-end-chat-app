package com.chatapp.service;

import com.chatapp.entity.Notification;
import com.chatapp.entity.User;
import com.chatapp.enums.NotificationType;
import com.chatapp.exception.ResourceNotFoundException;
import com.chatapp.repository.NotificationRepository;
import com.chatapp.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final UserRepository userRepository;
    private final SimpMessagingTemplate messagingTemplate;

    @Transactional
    public void createNotification(Long userId, Long fromUserId, NotificationType type, String message, Long referenceId) {
        User user = userRepository.findById(userId).orElse(null);
        User fromUser = fromUserId != null ? userRepository.findById(fromUserId).orElse(null) : null;
        if (user == null) return;

        Notification notification = Notification.builder()
                .user(user)
                .fromUser(fromUser)
                .type(type)
                .message(message)
                .referenceId(referenceId)
                .build();

        notification = notificationRepository.save(notification);

        // Send real-time notification via WebSocket
        messagingTemplate.convertAndSendToUser(
                user.getEmail(),
                "/queue/notifications",
                com.chatapp.mapper.NotificationMapper.toDto(notification)
        );
    }

    public Page<Notification> getUserNotifications(Long userId, int page, int size) {
        return notificationRepository.findByUserIdAndTypeNotOrderByCreatedAtDesc(userId, NotificationType.FRIEND_REQUEST, PageRequest.of(page, size));
    }

    public long getUnreadCount(Long userId) {
        return notificationRepository.countByUserIdAndReadFalseAndTypeNot(userId, NotificationType.FRIEND_REQUEST);
    }

    @Transactional
    public void markAsRead(Long notificationId) {
        Notification notification = notificationRepository.findById(notificationId)
                .orElseThrow(() -> new ResourceNotFoundException("Notification not found"));
        notification.setRead(true);
        notificationRepository.save(notification);
    }

    @Transactional
    public void markAllAsRead(Long userId) {
        Page<Notification> unread = notificationRepository.findByUserIdOrderByCreatedAtDesc(userId, PageRequest.of(0, 100));
        unread.getContent().forEach(n -> {
            n.setRead(true);
            notificationRepository.save(n);
        });
    }
}
