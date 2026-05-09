package com.finance.repository;

import com.finance.model.Notification;
import org.springframework.data.jpa.repository
        .JpaRepository;
import org.springframework.data.jpa.repository
        .Modifying;
import org.springframework.data.jpa.repository
        .Query;
import org.springframework.data.repository.query
        .Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface NotificationRepository
        extends JpaRepository<Notification, Long> {

    // All notifications for user, newest first
    List<Notification> findByUserIdOrderByCreatedAtDesc(
            Long userId);

    // Unread only
    List<Notification> findByUserIdAndIsReadFalseOrderByCreatedAtDesc(
            Long userId);

    // Count unread
    long countByUserIdAndIsReadFalse(Long userId);

    // Mark all read for user
    @Modifying
    @Query("UPDATE Notification n SET n.isRead = true " +
            "WHERE n.user.id = :userId")
    int markAllReadByUserId(
            @Param("userId") Long userId);

    // Check if same type notif exists recently
    // (prevents duplicate spam)
    @Query("SELECT COUNT(n) FROM Notification n " +
            "WHERE n.user.id = :userId " +
            "AND n.type = :type " +
            "AND n.createdAt >= :since")
    long countRecentByType(
            @Param("userId") Long userId,
            @Param("type")
            Notification.NotificationType type,
            @Param("since") LocalDateTime since);

    // Delete old read notifications (cleanup)
    @Modifying
    @Query("DELETE FROM Notification n " +
            "WHERE n.user.id = :userId " +
            "AND n.isRead = true " +
            "AND n.createdAt < :before")
    int deleteOldReadNotifications(
            @Param("userId") Long userId,
            @Param("before") LocalDateTime before);
}