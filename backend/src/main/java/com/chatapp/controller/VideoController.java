package com.chatapp.controller;

import com.chatapp.dto.ApiResponse;
import com.chatapp.dto.video.CommentDto;
import com.chatapp.dto.video.VideoDto;
import com.chatapp.entity.User;
import com.chatapp.exception.ResourceNotFoundException;
import com.chatapp.repository.UserRepository;
import com.chatapp.service.CloudinaryService;
import com.chatapp.service.VideoService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.Map;

@RestController
@RequestMapping("/api/videos")
@RequiredArgsConstructor
public class VideoController {

    private final VideoService videoService;
    private final CloudinaryService cloudinaryService;
    private final UserRepository userRepository;

    private Long getUserId(Authentication auth) {
        if (auth == null) return null;
        User user = userRepository.findByEmail(auth.getName())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        return user.getId();
    }

    @GetMapping("/feed")
    public ResponseEntity<ApiResponse<Page<VideoDto>>> getFeed(
            Authentication auth,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(ApiResponse.success(videoService.getFeed(page, size, getUserId(auth))));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<VideoDto>> getVideo(Authentication auth, @PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(videoService.getVideo(id, getUserId(auth))));
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<ApiResponse<Page<VideoDto>>> getUserVideos(
            Authentication auth, @PathVariable Long userId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(ApiResponse.success(videoService.getUserVideos(userId, page, size, getUserId(auth))));
    }

    @GetMapping("/search")
    public ResponseEntity<ApiResponse<Page<VideoDto>>> searchVideos(
            Authentication auth, @RequestParam String query,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(ApiResponse.success(videoService.searchVideos(query, page, size, getUserId(auth))));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<VideoDto>> uploadVideo(
            Authentication auth,
            @RequestParam("video") MultipartFile videoFile,
            @RequestParam("title") String title,
            @RequestParam(value = "description", required = false) String description,
            @RequestParam(value = "category", required = false) String category,
            @RequestParam(value = "hashtags", required = false) String hashtags,
            @RequestParam(value = "thumbnail", required = false) MultipartFile thumbnail) throws IOException {

        String videoUrl = cloudinaryService.uploadVideo(videoFile);
        String thumbnailUrl = thumbnail != null ? cloudinaryService.uploadImage(thumbnail) : null;

        VideoDto video = videoService.createVideo(getUserId(auth), title, description, videoUrl, thumbnailUrl, category, hashtags, null);
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.success("Video uploaded", video));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<VideoDto>> updateVideo(
            Authentication auth, @PathVariable Long id, @RequestBody Map<String, String> body) {
        VideoDto video = videoService.updateVideo(id, getUserId(auth),
                body.get("title"), body.get("description"), body.get("category"), body.get("hashtags"));
        return ResponseEntity.ok(ApiResponse.success(video));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteVideo(Authentication auth, @PathVariable Long id) {
        boolean isAdmin = auth.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
        videoService.deleteVideo(id, getUserId(auth), isAdmin);
        return ResponseEntity.ok(ApiResponse.success("Video deleted", null));
    }

    @PostMapping("/{id}/like")
    public ResponseEntity<ApiResponse<Boolean>> toggleLike(Authentication auth, @PathVariable Long id) {
        boolean liked = videoService.toggleLike(id, getUserId(auth));
        return ResponseEntity.ok(ApiResponse.success(liked ? "Liked" : "Unliked", liked));
    }

    @PostMapping("/{id}/comment")
    public ResponseEntity<ApiResponse<CommentDto>> addComment(
            Authentication auth, @PathVariable Long id, @RequestBody Map<String, String> body) {
        CommentDto comment = videoService.addComment(id, getUserId(auth), body.get("content"));
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.success(comment));
    }

    @GetMapping("/{id}/comments")
    public ResponseEntity<ApiResponse<Page<CommentDto>>> getComments(
            @PathVariable Long id,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(ApiResponse.success(videoService.getComments(id, page, size)));
    }

    @DeleteMapping("/comments/{commentId}")
    public ResponseEntity<ApiResponse<Void>> deleteComment(Authentication auth, @PathVariable Long commentId) {
        videoService.deleteComment(commentId, getUserId(auth));
        return ResponseEntity.ok(ApiResponse.success("Comment deleted", null));
    }
}
