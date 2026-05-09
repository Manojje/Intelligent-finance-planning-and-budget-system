package com.finance.service;

import com.finance.model.Notification;
import com.finance.model.Notification.NotificationType;
import com.finance.model.User;
import com.finance.repository.IncomeRepository;
import com.finance.repository.NotificationRepository;
import com.finance.repository.UserRepository;
import org.springframework.context.annotation.Lazy;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation
        .Transactional;

import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class NotificationService {

    private final NotificationRepository
            notificationRepository;
    private final UserRepository
            userRepository;
    private final IncomeRepository
            incomeRepository;
    // ✅ NEW — email service injected
    private final EmailService emailService;

    public NotificationService(
            NotificationRepository
                    notificationRepository,
            UserRepository userRepository,
            @Lazy IncomeRepository
                    incomeRepository,
            EmailService emailService) {
        this.notificationRepository =
                notificationRepository;
        this.userRepository = userRepository;
        this.incomeRepository = incomeRepository;
        this.emailService = emailService;
    }

    // ==========================================
    // GET ALL NOTIFICATIONS
    // ==========================================

    @Transactional
    public List<Map<String, Object>>
    getNotifications(Long userId) {

        try {
            generateSmartNotifications(userId);
        } catch (Exception e) {
            System.err.println(
                    "⚠️ Smart notif generation: "
                            + e.getMessage());
        }

        try {
            notificationRepository
                    .deleteOldReadNotifications(
                            userId,
                            LocalDateTime.now()
                                    .minusDays(30));
        } catch (Exception e) {
            System.err.println(
                    "⚠️ Notif cleanup failed: "
                            + e.getMessage());
        }

        return notificationRepository
                .findByUserIdOrderByCreatedAtDesc(
                        userId)
                .stream()
                .map(this::toMap)
                .collect(Collectors.toList());
    }

    // ==========================================
    // GET UNREAD COUNT
    // ==========================================

    public long getUnreadCount(Long userId) {
        return notificationRepository
                .countByUserIdAndIsReadFalse(
                        userId);
    }

    // ==========================================
    // MARK ONE AS READ
    // ==========================================

    @Transactional
    public void markRead(Long notificationId) {
        notificationRepository
                .findById(notificationId)
                .ifPresent(n -> {
                    n.setIsRead(true);
                    notificationRepository.save(n);
                });
    }

    // ==========================================
    // MARK ALL AS READ
    // ==========================================

    @Transactional
    public void markAllRead(Long userId) {
        notificationRepository
                .markAllReadByUserId(userId);
    }

    // ==========================================
    // DELETE ONE NOTIFICATION
    // ==========================================

    @Transactional
    public void deleteNotification(
            Long notificationId) {
        notificationRepository
                .deleteById(notificationId);
    }

    // ==========================================
    // PUSH IN-APP NOTIFICATION (deduped 1/hr)
    // ==========================================

    @Transactional
    public void pushNotification(
            Long userId,
            NotificationType type,
            String title,
            String message) {

        User user = userRepository
                .findById(userId).orElse(null);
        if (user == null) return;

        long recent = notificationRepository
                .countRecentByType(userId, type,
                        LocalDateTime.now()
                                .minusHours(1));
        if (recent > 0) return;

        Notification n = new Notification();
        n.setUser(user);
        n.setType(type);
        n.setTitle(title);
        n.setMessage(message);
        n.setIsRead(false);
        notificationRepository.save(n);

        System.out.println(
                "🔔 Notification ["
                        + type + "] userId: " + userId);
    }

    // ==========================================
    // SMART NOTIFICATION GENERATION
    // ==========================================

    @Transactional
    public void generateSmartNotifications(
            Long userId) {
        checkLowEmergencyFund(userId);
    }

    private void checkLowEmergencyFund(
            Long userId) {
        try {
            long recent = notificationRepository
                    .countRecentByType(userId,
                            NotificationType
                                    .LOW_EMERGENCY_FUND,
                            LocalDateTime.now()
                                    .minusHours(24));
            if (recent > 0) return;

            User user = userRepository
                    .findById(userId).orElse(null);
            if (user == null) return;

            Double income = user.getMonthlyIncome();
            if (income == null
                    || income <= 0) return;

            Double totalIncome = incomeRepository
                    .findTotalIncomeByUserId(userId);
            if (totalIncome == null
                    || totalIncome <= 0) return;

            double target = income * 3;
            if (totalIncome < target) {
                pushNotification(userId,
                        NotificationType
                                .LOW_EMERGENCY_FUND,
                        "Low Emergency Fund",
                        String.format(
                                "Emergency fund "
                                        + "below 3-month "
                                        + "target of "
                                        + "₹%.0f.", target));
                // ✅ Email
                emailService
                        .sendLowEmergencyFundAlert(
                                userId,
                                totalIncome,
                                target);
            }
        } catch (Exception e) {
            System.err.println(
                    "⚠️ Emergency fund check: "
                            + e.getMessage());
        }
    }

    // ==========================================
    // GOAL MILESTONE
    // ✅ Also sends email
    // ==========================================

    @Transactional
    public void notifyGoalMilestone(
            Long userId, String goalName,
            int milestonePercent) {
        String emoji =
                milestonePercent >= 100 ? "🎉"
                        : milestonePercent >= 75  ? "🚀"
                        : milestonePercent >= 50  ? "💪"
                        : "📈";
        pushNotification(userId,
                NotificationType.GOAL_MILESTONE,
                emoji + " Goal Milestone!",
                String.format(
                        "'%s' is %d%% complete!",
                        goalName,
                        milestonePercent));
        // ✅ Email
        try {
            emailService.sendGoalMilestoneAlert(
                    userId, goalName,
                    milestonePercent);
        } catch (Exception e) {
            System.err.println(
                    "⚠️ Goal email: "
                            + e.getMessage());
        }
    }

    // ==========================================
    // INCOME ADDED
    // ✅ Also sends email
    // ==========================================

    @Transactional
    public void notifyIncomeAdded(
            Long userId, String source,
            double amount) {
        pushNotification(userId,
                NotificationType.INCOME_ADDED,
                "💰 Income Recorded",
                String.format(
                        "%s income of ₹%.0f added.",
                        source, amount));
        // ✅ Email
        try {
            emailService.sendIncomeAddedAlert(
                    userId, source, amount);
        } catch (Exception e) {
            System.err.println(
                    "⚠️ Income email: "
                            + e.getMessage());
        }
    }

    // ==========================================
    // EXPENSE ADDED
    // ✅ Also sends email
    // ==========================================

    @Transactional
    public void notifyExpenseAdded(
            Long userId, String category,
            double amount) {
        pushNotification(userId,
                NotificationType.EXPENSE_ADDED,
                "💳 Expense Recorded",
                String.format(
                        "₹%.0f spent on %s.",
                        amount, category));
        // ✅ Email
        try {
            emailService.sendExpenseAddedAlert(
                    userId, category, amount);
        } catch (Exception e) {
            System.err.println(
                    "⚠️ Expense email: "
                            + e.getMessage());
        }
    }

    // ==========================================
    // BUDGET EXCEEDED
    // ✅ Also sends email
    // ==========================================

    @Transactional
    public void notifyBudgetExceeded(
            Long userId,
            double expenses, double income) {
        pushNotification(userId,
                NotificationType.BUDGET_EXCEEDED,
                "⚠️ Budget Exceeded!",
                String.format(
                        "Expenses (₹%.0f) exceed "
                                + "income (₹%.0f) "
                                + "by ₹%.0f.",
                        expenses, income,
                        expenses - income));
        // ✅ Email
        try {
            emailService.sendBudgetExceededAlert(
                    userId, expenses, income);
        } catch (Exception e) {
            System.err.println(
                    "⚠️ Budget email: "
                            + e.getMessage());
        }
    }

    // ==========================================
    // ANGEL ONE EXPIRED
    // ✅ Also sends email
    // ==========================================

    @Transactional
    public void notifyAngelOneExpired(
            Long userId) {
        pushNotification(userId,
                NotificationType.ANGEL_ONE_EXPIRED,
                "🏦 Demat Session Expired",
                "Angel One session expired. "
                        + "Go to Demat and reconnect.");
        // ✅ Email
        try {
            emailService.sendDematExpiredAlert(
                    userId);
        } catch (Exception e) {
            System.err.println(
                    "⚠️ Demat expired email: "
                            + e.getMessage());
        }
    }

    // ==========================================
    // TO MAP
    // ==========================================

    private Map<String, Object> toMap(
            Notification n) {
        Map<String, Object> map = new HashMap<>();
        map.put("id",       n.getId());
        map.put("type",     n.getType().name());
        map.put("title",    n.getTitle());
        map.put("message",  n.getMessage());
        map.put("isRead",   n.getIsRead());
        map.put("createdAt",
                n.getCreatedAt() != null
                        ? n.getCreatedAt()
                        .toString() : null);
        return map;
    }
}