package com.chatapp.service;

import com.chatapp.dto.auth.UserDto;
import com.chatapp.entity.*;
import com.chatapp.enums.FriendRequestStatus;
import com.chatapp.exception.BadRequestException;
import com.chatapp.exception.ResourceNotFoundException;
import com.chatapp.mapper.UserMapper;
import com.chatapp.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class FriendService {

    private final FriendRequestRepository friendRequestRepository;
    private final FriendshipRepository friendshipRepository;
    private final BlockedUserRepository blockedUserRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;

    @Transactional
    public void sendFriendRequest(Long senderId, Long receiverId) {
        if (senderId.equals(receiverId)) throw new BadRequestException("Cannot send request to yourself");
        if (friendshipRepository.areFriends(senderId, receiverId)) throw new BadRequestException("Already friends");
        if (blockedUserRepository.existsByBlockerIdAndBlockedId(receiverId, senderId)) throw new BadRequestException("You are blocked by this user");

        // If there is an existing pending request in the opposite direction, auto-accept it
        java.util.Optional<FriendRequest> oppositeRequest = friendRequestRepository.findBySenderIdAndReceiverId(receiverId, senderId);
        if (oppositeRequest.isPresent() && oppositeRequest.get().getStatus() == FriendRequestStatus.PENDING) {
            acceptFriendRequest(oppositeRequest.get().getId(), senderId);
            return;
        }

        if (friendRequestRepository.existsBySenderIdAndReceiverIdAndStatus(senderId, receiverId, FriendRequestStatus.PENDING))
            throw new BadRequestException("Request already sent");

        User sender = userRepository.findById(senderId).orElseThrow(() -> new ResourceNotFoundException("Sender not found"));
        User receiver = userRepository.findById(receiverId).orElseThrow(() -> new ResourceNotFoundException("Receiver not found"));

        FriendRequest request = FriendRequest.builder().sender(sender).receiver(receiver).status(FriendRequestStatus.PENDING).build();
        friendRequestRepository.save(request);
        
        notificationService.createNotification(
                receiverId, 
                senderId, 
                com.chatapp.enums.NotificationType.FRIEND_REQUEST, 
                sender.getName() + " sent you a friend request", 
                request.getId()
        );
    }

    @Transactional
    public void acceptFriendRequest(Long requestId, Long userId) {
        FriendRequest request = friendRequestRepository.findById(requestId)
                .orElseThrow(() -> new ResourceNotFoundException("Request not found"));
        if (!request.getReceiver().getId().equals(userId)) throw new BadRequestException("Not authorized");

        request.setStatus(FriendRequestStatus.ACCEPTED);
        friendRequestRepository.save(request);

        friendshipRepository.save(Friendship.builder().user(request.getSender()).friend(request.getReceiver()).build());
        friendshipRepository.save(Friendship.builder().user(request.getReceiver()).friend(request.getSender()).build());
    }

    @Transactional
    public void rejectFriendRequest(Long requestId, Long userId) {
        FriendRequest request = friendRequestRepository.findById(requestId)
                .orElseThrow(() -> new ResourceNotFoundException("Request not found"));
        if (!request.getReceiver().getId().equals(userId)) throw new BadRequestException("Not authorized");
        request.setStatus(FriendRequestStatus.REJECTED);
        friendRequestRepository.save(request);
    }

    @Transactional
    public void cancelFriendRequest(Long requestId, Long userId) {
        FriendRequest request = friendRequestRepository.findById(requestId)
                .orElseThrow(() -> new ResourceNotFoundException("Request not found"));
        if (!request.getSender().getId().equals(userId)) throw new BadRequestException("Not authorized");
        friendRequestRepository.delete(request);
    }

    @Transactional
    public void removeFriend(Long userId, Long friendId) {
        Friendship friendship = friendshipRepository.findByUserIdAndFriendId(userId, friendId)
                .orElseThrow(() -> new ResourceNotFoundException("Friendship not found"));
        friendshipRepository.delete(friendship);
        friendshipRepository.findByUserIdAndFriendId(friendId, userId).ifPresent(friendshipRepository::delete);
    }

    @Transactional
    public void blockUser(Long blockerId, Long blockedId) {
        if (blockedUserRepository.existsByBlockerIdAndBlockedId(blockerId, blockedId)) throw new BadRequestException("Already blocked");
        User blocker = userRepository.findById(blockerId).orElseThrow(() -> new ResourceNotFoundException("User not found"));
        User blocked = userRepository.findById(blockedId).orElseThrow(() -> new ResourceNotFoundException("User not found"));
        blockedUserRepository.save(BlockedUser.builder().blocker(blocker).blocked(blocked).build());
        friendshipRepository.findByUserIdAndFriendId(blockerId, blockedId).ifPresent(friendshipRepository::delete);
        friendshipRepository.findByUserIdAndFriendId(blockedId, blockerId).ifPresent(friendshipRepository::delete);
    }

    @Transactional
    public void unblockUser(Long blockerId, Long blockedId) {
        BlockedUser blocked = blockedUserRepository.findByBlockerIdAndBlockedId(blockerId, blockedId)
                .orElseThrow(() -> new ResourceNotFoundException("Block record not found"));
        blockedUserRepository.delete(blocked);
    }

    public List<UserDto> getFriends(Long userId) {
        return friendshipRepository.findAllByUserId(userId).stream()
                .map(f -> f.getUser().getId().equals(userId) ? f.getFriend() : f.getUser())
                .map(UserMapper::toDto)
                .collect(Collectors.toList());
    }

    public List<FriendRequest> getPendingRequests(Long userId) {
        return friendRequestRepository.findByReceiverIdAndStatus(userId, FriendRequestStatus.PENDING);
    }

    public List<FriendRequest> getSentRequests(Long userId) {
        return friendRequestRepository.findBySenderIdAndStatus(userId, FriendRequestStatus.PENDING);
    }

    public List<UserDto> getBlockedUsers(Long userId) {
        return blockedUserRepository.findByBlockerId(userId).stream()
                .map(b -> UserMapper.toDto(b.getBlocked()))
                .collect(Collectors.toList());
    }
}
