package com.finance.controller;

import com.finance.service.NotificationService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/notifications")
@RequiredArgsConstructor
@CrossOrigin(origins = {
        "http://localhost:3000",
        "http://localhost:5173"
})
public class NotificationController {

    private final NotificationService
            notificationService;

    // ==========================================
    // GET ALL NOTIFICATIONS
    // GET /api/notifications/user/{userId}
    // Also triggers smart generation
    // ==========================================

    @GetMapping("/user/{userId}")
    public ResponseEntity<?> getNotifications(
            @PathVariable Long userId) {
        try {
            List<Map<String, Object>> list =
                    notificationService
                            .getNotifications(
                                    userId);

            Map<String, Object> res =
                    new HashMap<>();
            res.put("success", true);
            res.put("notifications", list);
            res.put("unreadCount",
                    notificationService
                            .getUnreadCount(
                                    userId));
            return ResponseEntity.ok(res);

        } catch (Exception e) {
            return error(e.getMessage(),
                    HttpStatus.BAD_REQUEST);
        }
    }

    // ==========================================
    // GET UNREAD COUNT ONLY
    // GET /api/notifications/user/{userId}/count
    // Lightweight — for badge in navbar
    // ==========================================

    @GetMapping("/user/{userId}/count")
    public ResponseEntity<?> getUnreadCount(
            @PathVariable Long userId) {
        try {
            long count = notificationService
                    .getUnreadCount(userId);
            Map<String, Object> res =
                    new HashMap<>();
            res.put("success", true);
            res.put("unreadCount", count);
            return ResponseEntity.ok(res);
        } catch (Exception e) {
            return error(e.getMessage(),
                    HttpStatus.BAD_REQUEST);
        }
    }

    // ==========================================
    // MARK ONE AS READ
    // PUT /api/notifications/{id}/read
    // ==========================================

    @PutMapping("/{id}/read")
    public ResponseEntity<?> markRead(
            @PathVariable Long id) {
        try {
            notificationService.markRead(id);
            Map<String, Object> res =
                    new HashMap<>();
            res.put("success", true);
            return ResponseEntity.ok(res);
        } catch (Exception e) {
            return error(e.getMessage(),
                    HttpStatus.BAD_REQUEST);
        }
    }

    // ==========================================
    // MARK ALL AS READ
    // PUT /api/notifications/user/{userId}/read-all
    // ==========================================

    @PutMapping("/user/{userId}/read-all")
    public ResponseEntity<?> markAllRead(
            @PathVariable Long userId) {
        try {
            notificationService
                    .markAllRead(userId);
            Map<String, Object> res =
                    new HashMap<>();
            res.put("success", true);
            res.put("message",
                    "All notifications marked "
                            + "as read");
            return ResponseEntity.ok(res);
        } catch (Exception e) {
            return error(e.getMessage(),
                    HttpStatus.BAD_REQUEST);
        }
    }

    // ==========================================
    // DELETE ONE NOTIFICATION
    // DELETE /api/notifications/{id}
    // ==========================================

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteNotification(
            @PathVariable Long id) {
        try {
            notificationService
                    .deleteNotification(id);
            Map<String, Object> res =
                    new HashMap<>();
            res.put("success", true);
            return ResponseEntity.ok(res);
        } catch (Exception e) {
            return error(e.getMessage(),
                    HttpStatus.BAD_REQUEST);
        }
    }

    // ==========================================
    // HELPER
    // ==========================================

    private ResponseEntity<Map<String, Object>>
    error(String msg, HttpStatus status) {
        Map<String, Object> err = new HashMap<>();
        err.put("success", false);
        err.put("message", msg);
        return ResponseEntity.status(status)
                .body(err);
    }
}