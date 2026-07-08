package com.chatapp.mapper;

import com.chatapp.dto.NotificationDto;
import com.chatapp.entity.Notification;

public class NotificationMapper {
    public static NotificationDto toDto(Notification notification) {
        if (notification == null) return null;
        return NotificationDto.builder()
                .id(notification.getId())
                .user(UserMapper.toDto(notification.getUser()))
                .fromUser(UserMapper.toDto(notification.getFromUser()))
                .type(notification.getType())
                .message(notification.getMessage())
                .referenceId(notification.getReferenceId())
                .read(notification.isRead())
                .createdAt(notification.getCreatedAt())
                .build();
    }
}
