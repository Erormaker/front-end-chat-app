package com.chatapp.dto;

import com.chatapp.dto.auth.UserDto;
import com.chatapp.enums.NotificationType;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class NotificationDto {
    private Long id;
    private UserDto user;
    private UserDto fromUser;
    private NotificationType type;
    private String message;
    private Long referenceId;
    private boolean read;
    private LocalDateTime createdAt;
}
