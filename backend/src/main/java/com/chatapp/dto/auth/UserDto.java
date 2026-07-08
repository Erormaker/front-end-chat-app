package com.chatapp.dto.auth;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserDto {
    private Long id;
    private String name;
    private String username;
    private String email;
    private String bio;
    private String profilePicture;
    private String coverImage;
    private boolean online;
    private LocalDateTime lastSeen;
    private String role;
    private LocalDateTime createdAt;
    private Long contactsCount;
}
