package com.chatapp.mapper;

import com.chatapp.dto.auth.UserDto;
import com.chatapp.entity.User;

public class UserMapper {

    public static UserDto toDto(User user) {
        if (user == null) return null;
        return UserDto.builder()
                .id(user.getId())
                .name(user.getName())
                .username(user.getUsername())
                .email(user.getEmail())
                .bio(user.getBio())
                .profilePicture(user.getProfilePicture())
                .coverImage(user.getCoverImage())
                .online(user.isOnline())
                .lastSeen(user.getLastSeen())
                .role(user.getRole().name())
                .createdAt(user.getCreatedAt())
                .build();
    }
}
