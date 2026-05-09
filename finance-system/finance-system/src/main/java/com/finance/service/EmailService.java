package com.finance.service;

import com.finance.model.User;
import com.finance.repository.UserRepository;
import com.finance.repository.UserSettingsRepository;
import jakarta.mail.internet.MimeMessage;
import lombok.RequiredArgsConstructor;
import org.springframework.mail.javamail
        .JavaMailSender;
import org.springframework.mail.javamail
        .MimeMessageHelper;
import org.springframework.scheduling.annotation
        .Async;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;

@Service
@RequiredArgsConstructor
public class EmailService {

    private final JavaMailSender mailSender;
    private final UserRepository userRepository;
    private final UserSettingsRepository
            userSettingsRepository;

    // ==========================================
    // SEND EMAIL — async so it never blocks
    // the main request thread
    // ==========================================

    @Async("emailTaskExecutor")
    public void sendEmail(
            String toEmail,
            String subject,
            String htmlBody) {
        try {
            MimeMessage msg =
                    mailSender.createMimeMessage();
            MimeMessageHelper helper =
                    new MimeMessageHelper(
                            msg, true, "UTF-8");
            helper.setTo(toEmail);
            helper.setSubject(subject);
            helper.setText(htmlBody, true);
            mailSender.send(msg);
            System.out.println(
                    "📧 Email sent ["
                            + subject + "] → "
                            + toEmail);
        } catch (Exception e) {
            System.err.println(
                    "❌ Email failed ["
                            + subject + "]: "
                            + e.getMessage());
        }
    }

    // ==========================================
    // EMAIL OPT-OUT CHECK
    // Reads user_settings JSON for
    // "emailNotifications" flag (default: true)
    // ==========================================

    private boolean isEmailEnabled(Long userId) {
        try {
            return userSettingsRepository
                    .findByUserId(userId)
                    .map(s -> {
                        String json =
                                s.getSettingsJson();
                        if (json == null)
                            return true;
                        // Simple check — proper
                        // JSON parse in
                        // UserSettingsService
                        return !json.contains(
                                "\"emailNotifications\""
                                        + ":false");
                    })
                    .orElse(true);
        } catch (Exception e) {
            return true; // default on
        }
    }

    // ==========================================
    // HELPER — get user by id
    // ==========================================

    private User getUser(Long userId) {
        return userRepository
                .findById(userId)
                .orElse(null);
    }

    // ==========================================
    // HTML WRAPPER — consistent branded
    // template for all emails
    // ==========================================

    private String wrap(
            String title,
            String emoji,
            String accentColor,
            String bodyHtml) {

        String now = LocalDateTime.now()
                .format(DateTimeFormatter
                        .ofPattern(
                                "dd MMM yyyy, "
                                        + "hh:mm a"));
        return "<!DOCTYPE html>"
                + "<html><head>"
                + "<meta charset='UTF-8'>"
                + "<meta name='viewport' content="
                + "'width=device-width'>"
                + "<style>"
                + "body{margin:0;padding:0;"
                + "background:#f1f5f9;"
                + "font-family:'Segoe UI',Arial,"
                + "sans-serif;}"
                + ".wrap{max-width:560px;"
                + "margin:32px auto;"
                + "background:#ffffff;"
                + "border-radius:12px;"
                + "overflow:hidden;"
                + "box-shadow:0 4px 24px "
                + "rgba(15,23,42,0.10);}"
                + ".header{background:" + accentColor
                + ";padding:28px 32px;"
                + "text-align:center;}"
                + ".header-emoji{font-size:2.4rem;"
                + "display:block;margin-bottom:8px;}"
                + ".header-title{color:#fff;"
                + "font-size:1.25rem;"
                + "font-weight:700;margin:0;"
                + "letter-spacing:-0.3px;}"
                + ".body{padding:28px 32px;}"
                + ".body p{color:#334155;"
                + "font-size:0.95rem;"
                + "line-height:1.7;margin:0 0 14px;}"
                + ".detail-box{background:#f8fafc;"
                + "border:1px solid #e2e8f0;"
                + "border-radius:8px;"
                + "padding:16px 20px;"
                + "margin:16px 0;}"
                + ".detail-box p{margin:4px 0;"
                + "font-size:0.88rem;"
                + "color:#475569;}"
                + ".detail-box strong{"
                + "color:#1e293b;}"
                + ".btn{display:inline-block;"
                + "background:" + accentColor + ";"
                + "color:#fff;padding:12px 28px;"
                + "border-radius:8px;"
                + "text-decoration:none;"
                + "font-weight:600;"
                + "font-size:0.9rem;"
                + "margin-top:8px;}"
                + ".footer{background:#f8fafc;"
                + "border-top:1px solid #e2e8f0;"
                + "padding:16px 32px;"
                + "text-align:center;}"
                + ".footer p{color:#94a3b8;"
                + "font-size:0.75rem;margin:0;}"
                + ".footer a{color:#4f46e5;"
                + "text-decoration:none;}"
                + "</style></head><body>"
                + "<div class='wrap'>"
                + "<div class='header'>"
                + "<span class='header-emoji'>"
                + emoji + "</span>"
                + "<p class='header-title'>"
                + title + "</p>"
                + "</div>"
                + "<div class='body'>"
                + bodyHtml
                + "</div>"
                + "<div class='footer'>"
                + "<p>FinPlan — Intelligent "
                + "Financial Planning System</p>"
                + "<p style='margin-top:4px'>"
                + "Sent on " + now + " · "
                + "<a href='#'>Manage preferences"
                + "</a></p>"
                + "</div>"
                + "</div>"
                + "</body></html>";
    }

    // ==========================================
    // 1. LOGIN ALERT
    // ==========================================

    @Async("emailTaskExecutor")
    public void sendLoginAlert(
            Long userId, String ipAddress,
            String device) {

        if (!isEmailEnabled(userId)) return;
        User user = getUser(userId);
        if (user == null) return;

        String now = LocalDateTime.now()
                .format(DateTimeFormatter
                        .ofPattern(
                                "dd MMM yyyy, "
                                        + "hh:mm a"));

        String body =
                "<p>Hi <strong>"
                        + user.getName() + "</strong>,</p>"
                        + "<p>A new login to your "
                        + "FinPlan account was detected.</p>"
                        + "<div class='detail-box'>"
                        + "<p><strong>Time:</strong> "
                        + now + "</p>"
                        + "<p><strong>IP Address:</strong> "
                        + (ipAddress != null
                        ? ipAddress : "Unknown")
                        + "</p>"
                        + "<p><strong>Device:</strong> "
                        + (device != null
                        ? device : "Unknown")
                        + "</p>"
                        + "</div>"
                        + "<p>If this was you, no action "
                        + "is needed.</p>"
                        + "<p>If you did <strong>not</strong>"
                        + " log in, please change your "
                        + "password immediately.</p>";

        sendEmail(
                user.getEmail(),
                "🔐 New login to your FinPlan account",
                wrap("New Login Detected",
                        "🔐", "#4f46e5", body));
    }

    // ==========================================
    // 2. PASSWORD CHANGED
    // ==========================================

    @Async("emailTaskExecutor")
    public void sendPasswordChangedAlert(
            Long userId) {

        if (!isEmailEnabled(userId)) return;
        User user = getUser(userId);
        if (user == null) return;

        String now = LocalDateTime.now()
                .format(DateTimeFormatter
                        .ofPattern(
                                "dd MMM yyyy, "
                                        + "hh:mm a"));

        String body =
                "<p>Hi <strong>"
                        + user.getName() + "</strong>,</p>"
                        + "<p>Your FinPlan account password "
                        + "was successfully changed.</p>"
                        + "<div class='detail-box'>"
                        + "<p><strong>Changed at:</strong> "
                        + now + "</p>"
                        + "</div>"
                        + "<p>If you did not make this "
                        + "change, please contact support "
                        + "immediately and reset your "
                        + "password.</p>";

        sendEmail(
                user.getEmail(),
                "🔒 Your FinPlan password was changed",
                wrap("Password Changed",
                        "🔒", "#6366f1", body));
    }

    // ==========================================
    // 3. LOW EMERGENCY FUND
    // ==========================================

    @Async("emailTaskExecutor")
    public void sendLowEmergencyFundAlert(
            Long userId, double current,
            double target) {

        if (!isEmailEnabled(userId)) return;
        User user = getUser(userId);
        if (user == null) return;

        String body =
                "<p>Hi <strong>"
                        + user.getName() + "</strong>,</p>"
                        + "<p>Your emergency fund is below "
                        + "the recommended 3-month target."
                        + "</p>"
                        + "<div class='detail-box'>"
                        + "<p><strong>Current savings:"
                        + "</strong> ₹"
                        + String.format("%.0f", current)
                        + "</p>"
                        + "<p><strong>3-month target:"
                        + "</strong> ₹"
                        + String.format("%.0f", target)
                        + "</p>"
                        + "<p><strong>Shortfall:"
                        + "</strong> ₹"
                        + String.format("%.0f",
                        target - current)
                        + "</p>"
                        + "</div>"
                        + "<p>Consider increasing your "
                        + "monthly savings to build a "
                        + "stronger safety net.</p>";

        sendEmail(
                user.getEmail(),
                "⚠️ Low Emergency Fund — Action needed",
                wrap("Low Emergency Fund",
                        "⚠️", "#f59e0b", body));
    }

    // ==========================================
    // 4. INCOME ADDED
    // ==========================================

    @Async("emailTaskExecutor")
    public void sendIncomeAddedAlert(
            Long userId, String source,
            double amount) {

        if (!isEmailEnabled(userId)) return;
        User user = getUser(userId);
        if (user == null) return;

        String body =
                "<p>Hi <strong>"
                        + user.getName() + "</strong>,</p>"
                        + "<p>A new income entry has been "
                        + "recorded in FinPlan.</p>"
                        + "<div class='detail-box'>"
                        + "<p><strong>Source:</strong> "
                        + source + "</p>"
                        + "<p><strong>Amount:</strong> ₹"
                        + String.format("%.0f", amount)
                        + "</p>"
                        + "<p><strong>Date:</strong> "
                        + LocalDateTime.now()
                        .format(DateTimeFormatter
                                .ofPattern(
                                        "dd MMM yyyy"))
                        + "</p>"
                        + "</div>";

        sendEmail(
                user.getEmail(),
                "💰 Income recorded — ₹"
                        + String.format("%.0f", amount),
                wrap("Income Recorded",
                        "💰", "#10b981", body));
    }

    // ==========================================
    // 5. EXPENSE ADDED
    // ==========================================

    @Async("emailTaskExecutor")
    public void sendExpenseAddedAlert(
            Long userId, String category,
            double amount) {

        if (!isEmailEnabled(userId)) return;
        User user = getUser(userId);
        if (user == null) return;

        String body =
                "<p>Hi <strong>"
                        + user.getName() + "</strong>,</p>"
                        + "<p>An expense has been logged "
                        + "in FinPlan.</p>"
                        + "<div class='detail-box'>"
                        + "<p><strong>Category:</strong> "
                        + category + "</p>"
                        + "<p><strong>Amount:</strong> ₹"
                        + String.format("%.0f", amount)
                        + "</p>"
                        + "<p><strong>Date:</strong> "
                        + LocalDateTime.now()
                        .format(DateTimeFormatter
                                .ofPattern(
                                        "dd MMM yyyy"))
                        + "</p>"
                        + "</div>";

        sendEmail(
                user.getEmail(),
                "💳 Expense recorded — ₹"
                        + String.format("%.0f", amount),
                wrap("Expense Recorded",
                        "💳", "#3b82f6", body));
    }

    // ==========================================
    // 6. BUDGET EXCEEDED
    // ==========================================

    @Async("emailTaskExecutor")
    public void sendBudgetExceededAlert(
            Long userId, double expenses,
            double income) {

        if (!isEmailEnabled(userId)) return;
        User user = getUser(userId);
        if (user == null) return;

        String body =
                "<p>Hi <strong>"
                        + user.getName() + "</strong>,</p>"
                        + "<p>Your monthly expenses have "
                        + "exceeded your income for this "
                        + "month.</p>"
                        + "<div class='detail-box'>"
                        + "<p><strong>Monthly income:"
                        + "</strong> ₹"
                        + String.format("%.0f", income)
                        + "</p>"
                        + "<p><strong>Monthly expenses:"
                        + "</strong> ₹"
                        + String.format("%.0f", expenses)
                        + "</p>"
                        + "<p><strong>Overspend:"
                        + "</strong> ₹"
                        + String.format("%.0f",
                        expenses - income)
                        + "</p>"
                        + "</div>"
                        + "<p>Review your expenses in "
                        + "FinPlan to get back on track."
                        + "</p>";

        sendEmail(
                user.getEmail(),
                "🚨 Budget exceeded this month",
                wrap("Budget Exceeded",
                        "🚨", "#ef4444", body));
    }

    // ==========================================
    // 7. GOAL MILESTONE
    // ==========================================

    @Async("emailTaskExecutor")
    public void sendGoalMilestoneAlert(
            Long userId, String goalName,
            int percent) {

        if (!isEmailEnabled(userId)) return;
        User user = getUser(userId);
        if (user == null) return;

        String emoji =
                percent >= 100 ? "🎉"
                        : percent >= 75 ? "🚀"
                        : percent >= 50 ? "💪"
                        : "📈";
        String color =
                percent >= 100 ? "#10b981"
                        : percent >= 75 ? "#6366f1"
                        : "#f59e0b";
        String headline =
                percent >= 100
                        ? "You've reached your goal!"
                        : percent + "% milestone reached!";

        String body =
                "<p>Hi <strong>"
                        + user.getName() + "</strong>,</p>"
                        + "<p>" + headline + "</p>"
                        + "<div class='detail-box'>"
                        + "<p><strong>Goal:</strong> "
                        + goalName + "</p>"
                        + "<p><strong>Progress:</strong> "
                        + percent + "%</p>"
                        + "</div>"
                        + (percent >= 100
                        ? "<p>Congratulations on "
                        + "achieving your financial "
                        + "goal! Time to set the "
                        + "next one.</p>"
                        : "<p>Keep going — you're "
                        + "making great progress!"
                        + "</p>");

        sendEmail(
                user.getEmail(),
                emoji + " Goal " + percent
                        + "% — " + goalName,
                wrap("Goal Milestone " + emoji,
                        emoji, color, body));
    }

    // ==========================================
    // 8. DEMAT SESSION EXPIRED
    // ==========================================

    @Async("emailTaskExecutor")
    public void sendDematExpiredAlert(
            Long userId) {

        if (!isEmailEnabled(userId)) return;
        User user = getUser(userId);
        if (user == null) return;

        String body =
                "<p>Hi <strong>"
                        + user.getName() + "</strong>,</p>"
                        + "<p>Your Angel One Demat session "
                        + "has expired and could not be "
                        + "automatically renewed.</p>"
                        + "<div class='detail-box'>"
                        + "<p><strong>Action required:"
                        + "</strong> Go to the Demat "
                        + "section in FinPlan and "
                        + "reconnect your account.</p>"
                        + "</div>"
                        + "<p>Your portfolio data will "
                        + "resume updating once you "
                        + "reconnect.</p>";

        sendEmail(
                user.getEmail(),
                "🏦 Demat session expired — "
                        + "Reconnect required",
                wrap("Demat Session Expired",
                        "🏦", "#f59e0b", body));
    }

    // ==========================================
    // 9. DEMAT CONNECTED
    // ==========================================

    @Async("emailTaskExecutor")
    public void sendDematConnectedAlert(
            Long userId, String clientId) {

        if (!isEmailEnabled(userId)) return;
        User user = getUser(userId);
        if (user == null) return;

        String body =
                "<p>Hi <strong>"
                        + user.getName() + "</strong>,</p>"
                        + "<p>Your Angel One Demat account "
                        + "has been successfully connected "
                        + "to FinPlan.</p>"
                        + "<div class='detail-box'>"
                        + "<p><strong>Broker:</strong> "
                        + "Angel One</p>"
                        + "<p><strong>Client ID:</strong> "
                        + clientId + "</p>"
                        + "<p><strong>Connected at:"
                        + "</strong> "
                        + LocalDateTime.now()
                        .format(DateTimeFormatter
                                .ofPattern(
                                        "dd MMM yyyy,"
                                                + " hh:mm a"))
                        + "</p>"
                        + "</div>"
                        + "<p>Your live portfolio, P&L "
                        + "and funds are now available "
                        + "in the Demat section.</p>";

        sendEmail(
                user.getEmail(),
                "✅ Demat account connected "
                        + "— " + clientId,
                wrap("Demat Account Connected",
                        "🔗", "#10b981", body));
    }

    // ==========================================
    // 10. DEMAT DISCONNECTED
    // ==========================================

    @Async("emailTaskExecutor")
    public void sendDematDisconnectedAlert(
            Long userId) {

        if (!isEmailEnabled(userId)) return;
        User user = getUser(userId);
        if (user == null) return;

        String body =
                "<p>Hi <strong>"
                        + user.getName() + "</strong>,</p>"
                        + "<p>Your Angel One Demat account "
                        + "has been disconnected from "
                        + "FinPlan.</p>"
                        + "<div class='detail-box'>"
                        + "<p><strong>Disconnected at:"
                        + "</strong> "
                        + LocalDateTime.now()
                        .format(DateTimeFormatter
                                .ofPattern(
                                        "dd MMM yyyy,"
                                                + " hh:mm a"))
                        + "</p>"
                        + "</div>"
                        + "<p>If you did not do this, "
                        + "please log in and reconnect "
                        + "immediately.</p>";

        sendEmail(
                user.getEmail(),
                "🔌 Demat account disconnected",
                wrap("Demat Disconnected",
                        "🔌", "#64748b", body));
    }
}