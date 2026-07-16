package com.chatapp.dto.chat;

import lombok.Data;

import java.util.List;

@Data
public class CreateGroupRequest {
    private String name;
    private String groupImage;
    private List<Long> memberIds;
}
