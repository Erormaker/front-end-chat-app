package com.chatapp.service;

import com.chatapp.dto.auth.UserDto;
import com.chatapp.dto.video.CommentDto;
import com.chatapp.dto.video.VideoDto;
import com.chatapp.entity.*;
import com.chatapp.exception.BadRequestException;
import com.chatapp.exception.ResourceNotFoundException;
import com.chatapp.mapper.UserMapper;
import com.chatapp.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class VideoService {

    private final VideoRepository videoRepository;
    private final VideoLikeRepository likeRepository;
    private final VideoCommentRepository commentRepository;
    private final UserRepository userRepository;
    private final FriendshipRepository friendshipRepository;
    private final NotificationService notificationService;

    @Transactional
    public VideoDto createVideo(Long userId, String title, String description, String videoUrl,
                                String thumbnailUrl, String category, String hashtags, Integer duration) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Video video = Video.builder()
                .user(user)
                .title(title)
                .description(description)
                .videoUrl(videoUrl)
                .thumbnailUrl(thumbnailUrl)
                .category(category)
                .hashtags(hashtags)
                .durationSeconds(duration)
                .build();

        Video savedVideo = videoRepository.save(video);

        try {
            java.util.List<Friendship> friendships = friendshipRepository.findAllByUserId(userId);
            // Deduplicate: friendships are bidirectional (2 rows per pair)
            java.util.Set<Long> notifiedFriendIds = new java.util.HashSet<>();
            for (Friendship friendship : friendships) {
                User friend = friendship.getUser().getId().equals(userId) ? friendship.getFriend() : friendship.getUser();
                if (notifiedFriendIds.add(friend.getId())) {
                    notificationService.createNotification(
                            friend.getId(),
                            userId,
                            com.chatapp.enums.NotificationType.VIDEO_UPLOAD,
                            user.getName() + " uploaded a new video: " + title,
                            savedVideo.getId()
                    );
                }
            }
        } catch (Exception e) {
            System.err.println("Failed to send video upload notifications: " + e.getMessage());
        }

        return mapToDto(savedVideo, userId);
    }

    public Page<VideoDto> getFeed(int page, int size, Long currentUserId) {
        return videoRepository.findAllByOrderByCreatedAtDesc(PageRequest.of(page, size))
                .map(v -> mapToDto(v, currentUserId));
    }

    public Page<VideoDto> getUserVideos(Long userId, int page, int size, Long currentUserId) {
        return videoRepository.findByUserIdOrderByCreatedAtDesc(userId, PageRequest.of(page, size))
                .map(v -> mapToDto(v, currentUserId));
    }

    public Page<VideoDto> searchVideos(String query, int page, int size, Long currentUserId) {
        return videoRepository.searchVideos(query, PageRequest.of(page, size))
                .map(v -> mapToDto(v, currentUserId));
    }

    public VideoDto getVideo(Long videoId, Long currentUserId) {
        Video video = videoRepository.findById(videoId)
                .orElseThrow(() -> new ResourceNotFoundException("Video not found"));
        video.setViewCount(video.getViewCount() + 1);
        videoRepository.save(video);
        return mapToDto(video, currentUserId);
    }

    @Transactional
    public VideoDto updateVideo(Long videoId, Long userId, String title, String description, String category, String hashtags) {
        Video video = videoRepository.findById(videoId)
                .orElseThrow(() -> new ResourceNotFoundException("Video not found"));
        if (!video.getUser().getId().equals(userId)) throw new BadRequestException("Not authorized");

        if (title != null) video.setTitle(title);
        if (description != null) video.setDescription(description);
        if (category != null) video.setCategory(category);
        if (hashtags != null) video.setHashtags(hashtags);

        return mapToDto(videoRepository.save(video), userId);
    }

    @Transactional
    public void deleteVideo(Long videoId, Long userId, boolean isAdmin) {
        Video video = videoRepository.findById(videoId)
                .orElseThrow(() -> new ResourceNotFoundException("Video not found"));
        if (!isAdmin && !video.getUser().getId().equals(userId)) throw new BadRequestException("Not authorized");
        videoRepository.delete(video);
    }

    @Transactional
    public boolean toggleLike(Long videoId, Long userId) {
        Video video = videoRepository.findById(videoId)
                .orElseThrow(() -> new ResourceNotFoundException("Video not found"));
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        var existing = likeRepository.findByVideoIdAndUserId(videoId, userId);
        if (existing.isPresent()) {
            likeRepository.delete(existing.get());
            video.setLikeCount(Math.max(0, video.getLikeCount() - 1));
            videoRepository.save(video);
            return false;
        } else {
            likeRepository.save(VideoLike.builder().video(video).user(user).build());
            video.setLikeCount(video.getLikeCount() + 1);
            videoRepository.save(video);
            return true;
        }
    }

    @Transactional
    public CommentDto addComment(Long videoId, Long userId, String content) {
        Video video = videoRepository.findById(videoId)
                .orElseThrow(() -> new ResourceNotFoundException("Video not found"));
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        VideoComment comment = VideoComment.builder().video(video).user(user).content(content).build();
        comment = commentRepository.save(comment);

        video.setCommentCount(video.getCommentCount() + 1);
        videoRepository.save(video);

        // Send notification to video owner if they are not the commenter
        if (!video.getUser().getId().equals(userId)) {
            notificationService.createNotification(
                    video.getUser().getId(),
                    userId,
                    com.chatapp.enums.NotificationType.COMMENT,
                    user.getName() + " commented on your video",
                    videoId
            );
        }

        return CommentDto.builder()
                .id(comment.getId())
                .user(UserMapper.toDto(user))
                .content(comment.getContent())
                .createdAt(comment.getCreatedAt())
                .build();
    }

    public Page<CommentDto> getComments(Long videoId, int page, int size) {
        return commentRepository.findByVideoIdOrderByCreatedAtDesc(videoId, PageRequest.of(page, size))
                .map(c -> CommentDto.builder()
                        .id(c.getId())
                        .user(UserMapper.toDto(c.getUser()))
                        .content(c.getContent())
                        .createdAt(c.getCreatedAt())
                        .build());
    }

    @Transactional
    public void deleteComment(Long commentId, Long userId) {
        VideoComment comment = commentRepository.findById(commentId)
                .orElseThrow(() -> new ResourceNotFoundException("Comment not found"));
        if (!comment.getUser().getId().equals(userId)) throw new BadRequestException("Not authorized");

        Video video = comment.getVideo();
        video.setCommentCount(Math.max(0, video.getCommentCount() - 1));
        videoRepository.save(video);
        commentRepository.delete(comment);
    }

    private VideoDto mapToDto(Video video, Long currentUserId) {
        boolean liked = currentUserId != null && likeRepository.existsByVideoIdAndUserId(video.getId(), currentUserId);
        return VideoDto.builder()
                .id(video.getId())
                .user(UserMapper.toDto(video.getUser()))
                .title(video.getTitle())
                .description(video.getDescription())
                .videoUrl(video.getVideoUrl())
                .thumbnailUrl(video.getThumbnailUrl())
                .category(video.getCategory())
                .hashtags(video.getHashtags())
                .durationSeconds(video.getDurationSeconds())
                .likeCount(video.getLikeCount())
                .commentCount(video.getCommentCount())
                .viewCount(video.getViewCount())
                .likedByCurrentUser(liked)
                .createdAt(video.getCreatedAt())
                .build();
    }
}
