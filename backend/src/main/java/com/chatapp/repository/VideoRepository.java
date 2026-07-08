package com.chatapp.repository;

import com.chatapp.entity.Video;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface VideoRepository extends JpaRepository<Video, Long> {
    Page<Video> findAllByOrderByCreatedAtDesc(Pageable pageable);
    Page<Video> findByUserIdOrderByCreatedAtDesc(Long userId, Pageable pageable);

    @Query("SELECT v FROM Video v WHERE LOWER(v.title) LIKE LOWER(CONCAT('%', :query, '%')) OR LOWER(v.hashtags) LIKE LOWER(CONCAT('%', :query, '%'))")
    Page<Video> searchVideos(String query, Pageable pageable);

    Page<Video> findByCategoryOrderByCreatedAtDesc(String category, Pageable pageable);
}
