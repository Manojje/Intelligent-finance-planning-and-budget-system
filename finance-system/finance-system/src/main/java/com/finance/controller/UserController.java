package com.finance.controller;

import com.finance.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
@CrossOrigin(
        origins = {
                "http://localhost:3000",
                "http://localhost:5173"
        }
)
public class UserController {

    private final UserService userService;

    // ==========================================
    // GET PROFILE
    // GET /api/users/{userId}
    // ==========================================

    @GetMapping("/{userId}")
    public ResponseEntity<?> getProfile(
            @PathVariable Long userId) {
        try {
            Map<String, Object> profile =
                    userService.getProfile(userId);
            return ResponseEntity.ok(profile);
        } catch (RuntimeException e) {
            return error(e.getMessage(),
                    HttpStatus.NOT_FOUND);
        }
    }

    // ==========================================
    // UPDATE PROFILE
    // PUT /api/users/{userId}
    // Body: { name, email, monthlyIncome }
    // ==========================================

    @PutMapping("/{userId}")
    public ResponseEntity<?> updateProfile(
            @PathVariable Long userId,
            @RequestBody Map<String, Object> body) {
        try {
            String name = getString(body, "name");
            String email = getString(body, "email");
            Double income = getDouble(
                    body, "monthlyIncome");

            Map<String, Object> updated =
                    userService.updateProfile(
                            userId, name,
                            email, income);
            return ResponseEntity.ok(updated);
        } catch (RuntimeException e) {
            return error(e.getMessage(),
                    HttpStatus.BAD_REQUEST);
        }
    }

    // ==========================================
    // CHANGE PASSWORD
    // PUT /api/users/{userId}/password
    // Body: { currentPassword, newPassword }
    // ==========================================

    @PutMapping("/{userId}/password")
    public ResponseEntity<?> changePassword(
            @PathVariable Long userId,
            @RequestBody Map<String, Object> body) {
        try {
            String currentPw = getString(
                    body, "currentPassword");
            String newPw = getString(
                    body, "newPassword");

            userService.changePassword(
                    userId, currentPw, newPw);

            Map<String, Object> res =
                    new HashMap<>();
            res.put("success", true);
            res.put("message",
                    "Password changed successfully");
            return ResponseEntity.ok(res);

        } catch (RuntimeException e) {
            return error(e.getMessage(),
                    HttpStatus.BAD_REQUEST);
        }
    }

    // ==========================================
    // DELETE ACCOUNT
    // DELETE /api/users/{userId}
    // ==========================================

    @DeleteMapping("/{userId}")
    public ResponseEntity<?> deleteAccount(
            @PathVariable Long userId) {
        try {
            userService.deleteAccount(userId);

            Map<String, Object> res =
                    new HashMap<>();
            res.put("success", true);
            res.put("message",
                    "Account deleted successfully");
            return ResponseEntity.ok(res);

        } catch (RuntimeException e) {
            return error(e.getMessage(),
                    HttpStatus.BAD_REQUEST);
        }
    }

    // ==========================================
    // HELPERS
    // ==========================================

    private String getString(
            Map<String, Object> map, String key) {
        Object val = map.get(key);
        return val != null
                ? val.toString().trim() : null;
    }

    private Double getDouble(
            Map<String, Object> map, String key) {
        Object val = map.get(key);
        if (val == null) return null;
        if (val instanceof Double)
            return (Double) val;
        if (val instanceof Integer)
            return ((Integer) val).doubleValue();
        if (val instanceof Long)
            return ((Long) val).doubleValue();
        try {
            return Double.parseDouble(
                    val.toString());
        } catch (NumberFormatException e) {
            return null;
        }
    }

    private ResponseEntity<Map<String, Object>>
    error(String message, HttpStatus status) {
        Map<String, Object> err = new HashMap<>();
        err.put("success", false);
        err.put("message", message);
        return ResponseEntity.status(status)
                .body(err);
    }
}