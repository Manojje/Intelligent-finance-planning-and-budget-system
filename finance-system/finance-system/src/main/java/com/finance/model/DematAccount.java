package com.finance.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Entity
@Table(name = "demat_accounts")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class DematAccount {

    @Id
    @GeneratedValue(
            strategy = GenerationType.IDENTITY)
    private Long id;

    // ==========================================
    // USER RELATIONSHIP
    // Changed from @OneToOne to @ManyToOne
    // Removed unique = true to allow updates
    // ==========================================

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(
            name = "user_id",
            nullable = false)
    private User user;

    // ==========================================
    // BROKER DETAILS
    // Removed @NotBlank to avoid validation
    // issues during programmatic save
    // ==========================================

    @Column(name = "broker_name")
    private String brokerName;

    @Column(name = "client_id")
    private String clientId;

    // ==========================================
    // ANGEL ONE API CREDENTIALS
    // ==========================================

    @Column(name = "api_key")
    private String apiKey;

    // api_secret stores TOTP secret
    @Column(name = "api_secret",
            columnDefinition = "TEXT")
    private String apiSecret;

    // ==========================================
    // FIX — stores user's Angel One password
    // so reLoginFromSavedCredentials() uses the
    // user's own password instead of the app's
    // angelOneConfig.getPassword() which was
    // the developer's personal password (4268)
    // causing 400 Bad Request for all other
    // users during token re-login.
    // Lombok @Data auto-generates
    // getAccountPassword() / setAccountPassword()
    // ==========================================
    @Column(name = "account_password")
    private String accountPassword;

    @Column(name = "access_token",
            columnDefinition = "TEXT")
    private String accessToken;

    @Column(name = "request_token",
            columnDefinition = "TEXT")
    private String requestToken;

    // ==========================================
    // ACCOUNT STATUS
    // ==========================================

    @Enumerated(EnumType.STRING)
    @Column(name = "status")
    private AccountStatus status =
            AccountStatus.PENDING;

    @Column(name = "is_active")
    private Boolean isActive = false;

    // ==========================================
    // PORTFOLIO SNAPSHOT
    // ==========================================

    @Column(name = "total_invested")
    private Double totalInvested = 0.0;

    @Column(name = "current_value")
    private Double currentValue = 0.0;

    @Column(name = "total_pnl")
    private Double totalPnl = 0.0;

    @Column(name = "day_pnl")
    private Double dayPnl = 0.0;

    // ==========================================
    // TIMESTAMPS
    // ==========================================

    @Column(name = "linked_at",
            updatable = false)
    private LocalDateTime linkedAt;

    @Column(name = "last_synced_at")
    private LocalDateTime lastSyncedAt;

    @Column(name = "token_expires_at")
    private LocalDateTime tokenExpiresAt;

    @PrePersist
    protected void onCreate() {
        this.linkedAt =
                LocalDateTime.now();
        this.lastSyncedAt =
                LocalDateTime.now();
        if (this.status == null) {
            this.status =
                    AccountStatus.PENDING;
        }
        if (this.isActive == null) {
            this.isActive = false;
        }
        if (this.totalInvested == null) {
            this.totalInvested = 0.0;
        }
        if (this.currentValue == null) {
            this.currentValue = 0.0;
        }
        if (this.totalPnl == null) {
            this.totalPnl = 0.0;
        }
        if (this.dayPnl == null) {
            this.dayPnl = 0.0;
        }
    }

    @PreUpdate
    protected void onUpdate() {
        this.lastSyncedAt =
                LocalDateTime.now();
    }

    // ==========================================
    // ACCOUNT STATUS ENUM
    // ==========================================

    public enum AccountStatus {
        PENDING,
        LINKED,
        TOKEN_EXPIRED,
        SUSPENDED,
        DISCONNECTED
    }
}