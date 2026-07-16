package com.chatapp.controller;

import com.chatapp.dto.ApiResponse;
import com.chatapp.dto.chat.*;
import com.chatapp.entity.User;
import com.chatapp.exception.ResourceNotFoundException;
import com.chatapp.repository.UserRepository;
import com.chatapp.service.ChatService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/chats")
@RequiredArgsConstructor
public class ChatController {

    private final ChatService chatService;
    private final UserRepository userRepository;
    private final SimpMessagingTemplate messagingTemplate;

    private Long getUserId(Authentication auth) {
        User user = userRepository.findByEmail(auth.getName())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        return user.getId();
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<ChatDto>>> getUserChats(Authentication auth) {
        return ResponseEntity.ok(ApiResponse.success(chatService.getUserChats(getUserId(auth))));
    }

    @PostMapping("/private/{friendId}")
    public ResponseEntity<ApiResponse<ChatDto>> getOrCreatePrivateChat(Authentication auth, @PathVariable Long friendId) {
        return ResponseEntity.ok(ApiResponse.success(chatService.getOrCreatePrivateChat(getUserId(auth), friendId)));
    }

    @PostMapping("/group")
    public ResponseEntity<ApiResponse<ChatDto>> createGroup(Authentication auth, @RequestBody CreateGroupRequest request) {
        return ResponseEntity.ok(ApiResponse.success(chatService.createGroup(getUserId(auth), request)));
    }

    @PostMapping("/messages")
    public ResponseEntity<ApiResponse<MessageDto>> sendMessage(Authentication auth, @RequestBody SendMessageRequest request) {
        MessageDto message = chatService.sendMessage(getUserId(auth), request);
        // Broadcast message via WebSocket
        messagingTemplate.convertAndSend("/topic/chat/" + request.getChatId(), message);
        return ResponseEntity.ok(ApiResponse.success(message));
    }

    @GetMapping("/{chatId}/messages")
    public ResponseEntity<ApiResponse<Page<MessageDto>>> getMessages(
            @PathVariable Long chatId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "50") int size) {
        return ResponseEntity.ok(ApiResponse.success(chatService.getChatMessages(chatId, page, size)));
    }

    @PutMapping("/messages/{messageId}")
    public ResponseEntity<ApiResponse<MessageDto>> editMessage(
            Authentication auth, @PathVariable Long messageId, @RequestBody Map<String, String> body) {
        MessageDto msg = chatService.editMessage(messageId, getUserId(auth), body.get("content"));
        messagingTemplate.convertAndSend("/topic/chat/" + msg.getChatId(), msg);
        return ResponseEntity.ok(ApiResponse.success(msg));
    }

    @DeleteMapping("/messages/{messageId}")
    public ResponseEntity<ApiResponse<Void>> deleteMessage(
            Authentication auth, @PathVariable Long messageId,
            @RequestParam(defaultValue = "false") boolean forEveryone) {
        chatService.deleteMessage(messageId, getUserId(auth), forEveryone);
        return ResponseEntity.ok(ApiResponse.success("Message deleted", null));
    }

    @PostMapping("/messages/{messageId}/react")
    public ResponseEntity<ApiResponse<Void>> reactToMessage(
            Authentication auth, @PathVariable Long messageId, @RequestBody Map<String, String> body) {
        chatService.reactToMessage(messageId, getUserId(auth), body.get("emoji"));
        return ResponseEntity.ok(ApiResponse.success("Reaction updated", null));
    }

    @PostMapping("/messages/{messageId}/pin")
    public ResponseEntity<ApiResponse<Void>> togglePin(Authentication auth, @PathVariable Long messageId) {
        chatService.togglePin(messageId, getUserId(auth));
        return ResponseEntity.ok(ApiResponse.success("Pin toggled", null));
    }

    @PostMapping("/messages/{messageId}/star")
    public ResponseEntity<ApiResponse<Void>> toggleStar(Authentication auth, @PathVariable Long messageId) {
        chatService.toggleStar(messageId, getUserId(auth));
        return ResponseEntity.ok(ApiResponse.success("Star toggled", null));
    }

    // WebSocket handler for real-time messages
    @MessageMapping("/chat.send")
    public void handleWebSocketMessage(@Payload SendMessageRequest request) {
        // Additional WebSocket handler for STOMP messages
        messagingTemplate.convertAndSend("/topic/chat/" + request.getChatId(), request);
    }

    @MessageMapping("/chat.typing")
    public void handleTyping(@Payload Map<String, Object> payload) {
        Long chatId = Long.parseLong(payload.get("chatId").toString());
        messagingTemplate.convertAndSend("/topic/chat/" + chatId + "/typing", payload);
    }
}
