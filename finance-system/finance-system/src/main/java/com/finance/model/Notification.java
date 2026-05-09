package com.finance.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Entity
@Table(name = "notifications")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Notification {

    @Id
    @GeneratedValue(
            strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(
            name = "user_id",
            nullable = false)
    private User user;

    // ==========================================
    // NOTIFICATION TYPE
    // Used for icon/color on frontend
    // ==========================================

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private NotificationType type;

    // ==========================================
    // CONTENT
    // ==========================================

    @Column(nullable = false)
    private String title;

    @Column(nullable = false,
            columnDefinition = "TEXT")
    private String message;

    // ==========================================
    // STATE
    // ==========================================

    @Column(name = "is_read",
            nullable = false)
    private Boolean isRead = false;

    @Column(name = "created_at",
            updatable = false)
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
        if (this.isRead == null)
            this.isRead = false;
    }

    // ==========================================
    // NOTIFICATION TYPES
    // ==========================================

    public enum NotificationType {
        BUDGET_EXCEEDED,    // expenses > income
        GOAL_MILESTONE,     // 25/50/75/100%
        LOW_EMERGENCY_FUND, // < 3 months
        INCOME_ADDED,       // new income entry
        EXPENSE_ADDED,      // new expense entry
        ANGEL_ONE_EXPIRED,  // demat session expired
        SYSTEM              // general
    }
}