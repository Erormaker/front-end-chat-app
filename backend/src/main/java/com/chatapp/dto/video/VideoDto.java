package com.chatapp.dto.video;

import com.chatapp.dto.auth.UserDto;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class VideoDto {
    private Long id;
    private UserDto user;
    private String title;
    private String description;
    private String videoUrl;
    private String thumbnailUrl;
    private String category;
    private String hashtags;
    private Integer durationSeconds;
    private int likeCount;
    private int commentCount;
    private int viewCount;
    private boolean likedByCurrentUser;
    private LocalDateTime createdAt;
}
