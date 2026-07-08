package com.chatapp.dto.chat;

import com.chatapp.enums.MessageType;
import lombok.Data;

@Data
public class SendMessageRequest {
    private Long chatId;
    private String content;
    private String mediaUrl;
    private MessageType type = MessageType.TEXT;
    private Long replyToId;
}
