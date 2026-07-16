package com.chatapp.controller;

import com.chatapp.dto.ApiResponse;
import com.chatapp.dto.auth.UserDto;
import com.chatapp.entity.Report;
import com.chatapp.repository.*;
import com.chatapp.service.UserService;
import com.chatapp.service.VideoService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
@RequiredArgsConstructor
public class AdminController {

    private final UserService userService;
    private final VideoService videoService;
    private final UserRepository userRepository;
    private final VideoRepository videoRepository;
    private final MessageRepository messageRepository;
    private final ReportRepository reportRepository;

    @GetMapping("/dashboard")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getDashboard() {
        Map<String, Object> stats = new HashMap<>();
        stats.put("totalUsers", userRepository.count());
        stats.put("onlineUsers", userRepository.countByOnlineTrue());
        stats.put("totalVideos", videoRepository.count());
        stats.put("totalMessages", messageRepository.count());
        return ResponseEntity.ok(ApiResponse.success(stats));
    }

    @GetMapping("/users")
    public ResponseEntity<ApiResponse<List<UserDto>>> getAllUsers() {
        return ResponseEntity.ok(ApiResponse.success(userService.getAllUsers()));
    }

    @DeleteMapping("/users/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteUser(@PathVariable Long id) {
        userRepository.deleteById(id);
        return ResponseEntity.ok(ApiResponse.success("User deleted", null));
    }

    @PutMapping("/users/{id}/suspend")
    public ResponseEntity<ApiResponse<Void>> suspendUser(@PathVariable Long id) {
        userService.suspendUser(id);
        return ResponseEntity.ok(ApiResponse.success("User suspension toggled", null));
    }

    @DeleteMapping("/videos/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteVideo(@PathVariable Long id) {
        videoService.deleteVideo(id, null, true);
        return ResponseEntity.ok(ApiResponse.success("Video deleted", null));
    }

    @GetMapping("/reports")
    public ResponseEntity<ApiResponse<Page<Report>>> getReports(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(ApiResponse.success(reportRepository.findByResolvedFalseOrderByCreatedAtDesc(PageRequest.of(page, size))));
    }
}
