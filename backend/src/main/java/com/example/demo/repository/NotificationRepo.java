package com.example.demo.repository;

import com.example.demo.model.Notification;
import com.example.demo.model.NotificationType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface NotificationRepo extends JpaRepository<Notification, Long> {
    List<Notification> findTop50ByUserUserIdOrderByCreatedAtDescIdDesc(Long userId);

    Optional<Notification> findFirstByUserUserIdAndEventIdAndTypeAndSeenFalse(Long userId, Long eventId, NotificationType type);

    List<Notification> findByTypeInAndSeenFalse(List<NotificationType> types);

    boolean existsByEventIdAndType(Long eventId, NotificationType type);

    boolean existsByEventIdAndTypeAndCreatedAtAfter(Long eventId, NotificationType type, LocalDateTime createdAt);

    boolean existsByUserUserIdAndEventIdAndTypeAndCreatedAtAfter(Long userId, Long eventId, NotificationType type, LocalDateTime createdAt);

    void deleteByUserUserId(Long userId);

    void deleteByEventIdAndType(Long eventId, NotificationType type);

    void deleteByBookingIdAndType(Long bookingId, NotificationType type);

    @Modifying
    @Query("UPDATE Notification n SET n.seen = true WHERE n.user.userId = :userId AND n.seen = false")
    void markAllSeen(@Param("userId") Long userId);
}