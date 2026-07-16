package com.chatapp.dto.chat;

import com.chatapp.dto.auth.UserDto;
import com.chatapp.enums.MessageStatus;
import com.chatapp.enums.MessageType;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MessageDto {
    private Long id;
    private Long chatId;
    private UserDto sender;
    private String content;
    private String mediaUrl;
    private MessageType type;
    private MessageStatus status;
    private Long replyToId;
    private boolean edited;
    private boolean deletedForEveryone;
    private boolean pinned;
    private boolean starred;
    private List<ReactionDto> reactions;
    private LocalDateTime createdAt;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ReactionDto {
        private Long userId;
        private String emoji;
    }
}
