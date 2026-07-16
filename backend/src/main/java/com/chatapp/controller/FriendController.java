package com.chatapp.controller;

import com.chatapp.dto.ApiResponse;
import com.chatapp.dto.auth.UserDto;
import com.chatapp.entity.FriendRequest;
import com.chatapp.entity.User;
import com.chatapp.exception.ResourceNotFoundException;
import com.chatapp.repository.UserRepository;
import com.chatapp.service.FriendService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/friends")
@RequiredArgsConstructor
public class FriendController {

    private final FriendService friendService;
    private final UserRepository userRepository;

    private Long getUserId(Authentication auth) {
        User user = userRepository.findByEmail(auth.getName())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        return user.getId();
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<UserDto>>> getFriends(Authentication auth) {
        return ResponseEntity.ok(ApiResponse.success(friendService.getFriends(getUserId(auth))));
    }

    @GetMapping("/requests")
    public ResponseEntity<ApiResponse<List<FriendRequest>>> getPendingRequests(Authentication auth) {
        return ResponseEntity.ok(ApiResponse.success(friendService.getPendingRequests(getUserId(auth))));
    }

    @GetMapping("/sent")
    public ResponseEntity<ApiResponse<List<FriendRequest>>> getSentRequests(Authentication auth) {
        return ResponseEntity.ok(ApiResponse.success(friendService.getSentRequests(getUserId(auth))));
    }

    @GetMapping("/blocked")
    public ResponseEntity<ApiResponse<List<UserDto>>> getBlockedUsers(Authentication auth) {
        return ResponseEntity.ok(ApiResponse.success(friendService.getBlockedUsers(getUserId(auth))));
    }

    @PostMapping("/request/{receiverId}")
    public ResponseEntity<ApiResponse<Void>> sendRequest(Authentication auth, @PathVariable Long receiverId) {
        friendService.sendFriendRequest(getUserId(auth), receiverId);
        return ResponseEntity.ok(ApiResponse.success("Friend request sent", null));
    }

    @PostMapping("/accept/{requestId}")
    public ResponseEntity<ApiResponse<Void>> acceptRequest(Authentication auth, @PathVariable Long requestId) {
        friendService.acceptFriendRequest(requestId, getUserId(auth));
        return ResponseEntity.ok(ApiResponse.success("Friend request accepted", null));
    }

    @PostMapping("/reject/{requestId}")
    public ResponseEntity<ApiResponse<Void>> rejectRequest(Authentication auth, @PathVariable Long requestId) {
        friendService.rejectFriendRequest(requestId, getUserId(auth));
        return ResponseEntity.ok(ApiResponse.success("Friend request rejected", null));
    }

    @DeleteMapping("/request/{requestId}")
    public ResponseEntity<ApiResponse<Void>> cancelRequest(Authentication auth, @PathVariable Long requestId) {
        friendService.cancelFriendRequest(requestId, getUserId(auth));
        return ResponseEntity.ok(ApiResponse.success("Friend request cancelled", null));
    }

    @DeleteMapping("/{friendId}")
    public ResponseEntity<ApiResponse<Void>> removeFriend(Authentication auth, @PathVariable Long friendId) {
        friendService.removeFriend(getUserId(auth), friendId);
        return ResponseEntity.ok(ApiResponse.success("Friend removed", null));
    }

    @PostMapping("/block/{userId}")
    public ResponseEntity<ApiResponse<Void>> blockUser(Authentication auth, @PathVariable Long userId) {
        friendService.blockUser(getUserId(auth), userId);
        return ResponseEntity.ok(ApiResponse.success("User blocked", null));
    }

    @PostMapping("/unblock/{userId}")
    public ResponseEntity<ApiResponse<Void>> unblockUser(Authentication auth, @PathVariable Long userId) {
        friendService.unblockUser(getUserId(auth), userId);
        return ResponseEntity.ok(ApiResponse.success("User unblocked", null));
    }
}
