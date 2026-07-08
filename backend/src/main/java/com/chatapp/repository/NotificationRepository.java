package com.chatapp.repository;

import com.chatapp.entity.Notification;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface NotificationRepository extends JpaRepository<Notification, Long> {
    Page<Notification> findByUserIdOrderByCreatedAtDesc(Long userId, Pageable pageable);
    Page<Notification> findByUserIdAndTypeOrderByCreatedAtDesc(Long userId, com.chatapp.enums.NotificationType type, Pageable pageable);
    Page<Notification> findByUserIdAndTypeNotOrderByCreatedAtDesc(Long userId, com.chatapp.enums.NotificationType type, Pageable pageable);
    long countByUserIdAndReadFalse(Long userId);
    long countByUserIdAndReadFalseAndType(Long userId, com.chatapp.enums.NotificationType type);
    long countByUserIdAndReadFalseAndTypeNot(Long userId, com.chatapp.enums.NotificationType type);
}
