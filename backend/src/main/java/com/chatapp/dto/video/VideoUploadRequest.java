package com.chatapp.dto.video;

import lombok.Data;

@Data
public class VideoUploadRequest {
    private String title;
    private String description;
    private String category;
    private String hashtags;
}
