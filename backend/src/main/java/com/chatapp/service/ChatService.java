package com.chatapp.service;

import com.chatapp.dto.auth.UserDto;
import com.chatapp.dto.chat.*;
import com.chatapp.entity.*;
import com.chatapp.enums.ChatType;
import com.chatapp.enums.MessageStatus;
import com.chatapp.exception.BadRequestException;
import com.chatapp.exception.ResourceNotFoundException;
import com.chatapp.mapper.UserMapper;
import com.chatapp.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ChatService {

    private final ChatRepository chatRepository;
    private final MessageRepository messageRepository;
    private final MessageReactionRepository reactionRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;

    public List<ChatDto> getUserChats(Long userId) {
        return chatRepository.findAllByMemberId(userId).stream()
                .map(chat -> mapChatToDto(chat, userId))
                .collect(Collectors.toList());
    }

    @Transactional
    public ChatDto getOrCreatePrivateChat(Long userId, Long friendId) {
        Optional<Chat> existing = chatRepository.findPrivateChatBetween(userId, friendId);
        if (existing.isPresent()) return mapChatToDto(existing.get(), userId);

        User user = userRepository.findById(userId).orElseThrow(() -> new ResourceNotFoundException("User not found"));
        User friend = userRepository.findById(friendId).orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Chat chat = Chat.builder()
                .type(ChatType.PRIVATE)
                .createdBy(user)
                .members(new HashSet<>(Arrays.asList(user, friend)))
                .build();
        chat = chatRepository.save(chat);
        return mapChatToDto(chat, userId);
    }

    @Transactional
    public ChatDto createGroup(Long userId, CreateGroupRequest request) {
        User creator = userRepository.findById(userId).orElseThrow(() -> new ResourceNotFoundException("User not found"));
        Set<User> members = new HashSet<>(userRepository.findAllById(request.getMemberIds()));
        members.add(creator);

        Chat chat = Chat.builder()
                .name(request.getName())
                .groupImage(request.getGroupImage())
                .type(ChatType.GROUP)
                .createdBy(creator)
                .members(members)
                .admins(new HashSet<>(Collections.singletonList(creator)))
                .build();
        chat = chatRepository.save(chat);
        return mapChatToDto(chat, userId);
    }

    @Transactional
    public MessageDto sendMessage(Long userId, SendMessageRequest request) {
        Chat chat = chatRepository.findById(request.getChatId())
                .orElseThrow(() -> new ResourceNotFoundException("Chat not found"));
        User sender = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        if (!chat.getMembers().contains(sender)) throw new BadRequestException("Not a member of this chat");

        Message message = Message.builder()
                .chat(chat)
                .sender(sender)
                .content(request.getContent())
                .mediaUrl(request.getMediaUrl())
                .type(request.getType())
                .status(MessageStatus.SENT)
                .build();

        if (request.getReplyToId() != null) {
            Message replyTo = messageRepository.findById(request.getReplyToId()).orElse(null);
            message.setReplyTo(replyTo);
        }

        message = messageRepository.save(message);

        try {
            Long senderId = userId;
            Chat finalChat = chat;
            User finalSender = sender;
            Message finalMsg = message;
            chat.getMembers().stream()
                .filter(m -> !m.getId().equals(senderId))
                .forEach(m -> notificationService.createNotification(
                    m.getId(),
                    senderId,
                    com.chatapp.enums.NotificationType.MESSAGE,
                    finalSender.getName() + ": " + finalMsg.getContent(),
                    finalChat.getId()
                ));
        } catch (Exception e) {
            System.err.println("Failed to send message notifications: " + e.getMessage());
        }

        chat.setUpdatedAt(LocalDateTime.now());
        chatRepository.save(chat);
        return mapMessageToDto(message);
    }

    public Page<MessageDto> getChatMessages(Long chatId, int page, int size) {
        return messageRepository.findByChatIdOrderByCreatedAtDesc(chatId, PageRequest.of(page, size))
                .map(this::mapMessageToDto);
    }

    @Transactional
    public MessageDto editMessage(Long messageId, Long userId, String newContent) {
        Message message = messageRepository.findById(messageId)
                .orElseThrow(() -> new ResourceNotFoundException("Message not found"));
        if (!message.getSender().getId().equals(userId)) throw new BadRequestException("Not authorized");
        message.setContent(newContent);
        message.setEdited(true);
        message.setEditedAt(LocalDateTime.now());
        return mapMessageToDto(messageRepository.save(message));
    }

    @Transactional
    public void deleteMessage(Long messageId, Long userId, boolean forEveryone) {
        Message message = messageRepository.findById(messageId)
                .orElseThrow(() -> new ResourceNotFoundException("Message not found"));
        if (forEveryone) {
            if (!message.getSender().getId().equals(userId)) throw new BadRequestException("Not authorized");
            message.setDeletedForEveryone(true);
            message.setContent("This message was deleted");
            messageRepository.save(message);
        } else {
            // For "delete for me", we'd need a separate table - simplified here
            messageRepository.delete(message);
        }
    }

    @Transactional
    public void reactToMessage(Long messageId, Long userId, String emoji) {
        Message message = messageRepository.findById(messageId)
                .orElseThrow(() -> new ResourceNotFoundException("Message not found"));
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Optional<MessageReaction> existing = reactionRepository.findByMessageIdAndUserId(messageId, userId);
        if (existing.isPresent()) {
            MessageReaction reaction = existing.get();
            if (reaction.getEmoji().equals(emoji)) {
                reactionRepository.delete(reaction);
            } else {
                reaction.setEmoji(emoji);
                reactionRepository.save(reaction);
            }
        } else {
            reactionRepository.save(MessageReaction.builder().message(message).user(user).emoji(emoji).build());
        }
    }

    @Transactional
    public void togglePin(Long messageId, Long userId) {
        Message message = messageRepository.findById(messageId)
                .orElseThrow(() -> new ResourceNotFoundException("Message not found"));
        message.setPinned(!message.isPinned());
        messageRepository.save(message);
    }

    @Transactional
    public void toggleStar(Long messageId, Long userId) {
        Message message = messageRepository.findById(messageId)
                .orElseThrow(() -> new ResourceNotFoundException("Message not found"));
        message.setStarred(!message.isStarred());
        messageRepository.save(message);
    }

    private ChatDto mapChatToDto(Chat chat, Long currentUserId) {
        List<UserDto> memberDtos = chat.getMembers().stream().map(UserMapper::toDto).collect(Collectors.toList());
        return ChatDto.builder()
                .id(chat.getId())
                .name(chat.getType() == ChatType.GROUP ? chat.getName() :
                        chat.getMembers().stream().filter(m -> !m.getId().equals(currentUserId)).findFirst().map(User::getName).orElse("Chat"))
                .groupImage(chat.getGroupImage())
                .type(chat.getType())
                .members(memberDtos)
                .createdAt(chat.getCreatedAt())
                .updatedAt(chat.getUpdatedAt())
                .build();
    }

    private MessageDto mapMessageToDto(Message message) {
        List<MessageDto.ReactionDto> reactions = reactionRepository.findByMessageId(message.getId()).stream()
                .map(r -> MessageDto.ReactionDto.builder().userId(r.getUser().getId()).emoji(r.getEmoji()).build())
                .collect(Collectors.toList());

        return MessageDto.builder()
                .id(message.getId())
                .chatId(message.getChat().getId())
                .sender(UserMapper.toDto(message.getSender()))
                .content(message.getContent())
                .mediaUrl(message.getMediaUrl())
                .type(message.getType())
                .status(message.getStatus())
                .replyToId(message.getReplyTo() != null ? message.getReplyTo().getId() : null)
                .edited(message.isEdited())
                .deletedForEveryone(message.isDeletedForEveryone())
                .pinned(message.isPinned())
                .starred(message.isStarred())
                .reactions(reactions)
                .createdAt(message.getCreatedAt())
                .build();
    }
}
