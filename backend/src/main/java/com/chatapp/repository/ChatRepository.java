package com.chatapp.repository;

import com.chatapp.entity.Chat;
import com.chatapp.enums.ChatType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ChatRepository extends JpaRepository<Chat, Long> {
    @Query("SELECT c FROM Chat c JOIN c.members m WHERE m.id = :userId ORDER BY c.updatedAt DESC")
    List<Chat> findAllByMemberId(Long userId);

    @Query("SELECT c FROM Chat c JOIN c.members m WHERE c.type = 'PRIVATE' AND m.id IN (:userId, :friendId) GROUP BY c.id HAVING COUNT(m) = 2")
    Optional<Chat> findPrivateChatBetween(Long userId, Long friendId);
}
