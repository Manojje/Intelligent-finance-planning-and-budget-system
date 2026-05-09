package com.finance.controller;

import com.finance.service.UserSettingsService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/settings")
@RequiredArgsConstructor
@CrossOrigin(origins = {
        "http://localhost:3000",
        "http://localhost:5173"
})
public class UserSettingsController {

    private final UserSettingsService
            settingsService;

    // ==========================================
    // GET SETTINGS
    // GET /api/settings/{userId}
    // ==========================================

    @GetMapping("/{userId}")
    public ResponseEntity<?> getSettings(
            @PathVariable Long userId) {
        try {
            Map<String, Object> settings =
                    settingsService
                            .getSettings(userId);

            Map<String, Object> res =
                    new HashMap<>();
            res.put("success", true);
            res.put("settings", settings);
            return ResponseEntity.ok(res);

        } catch (RuntimeException e) {
            return error(e.getMessage(),
                    HttpStatus.NOT_FOUND);
        }
    }

    // ==========================================
    // SAVE SETTINGS
    // PUT /api/settings/{userId}
    // Body: { settings: { ... } }
    // ==========================================

    @PutMapping("/{userId}")
    public ResponseEntity<?> saveSettings(
            @PathVariable Long userId,
            @RequestBody Map<String, Object> body) {
        try {
            @SuppressWarnings("unchecked")
            Map<String, Object> settings =
                    (Map<String, Object>)
                            body.get("settings");

            if (settings == null) {
                return error(
                        "Request body must contain "
                                + "'settings' object",
                        HttpStatus.BAD_REQUEST);
            }

            Map<String, Object> result =
                    settingsService.saveSettings(
                            userId, settings);
            return ResponseEntity.ok(result);

        } catch (RuntimeException e) {
            return error(e.getMessage(),
                    HttpStatus.BAD_REQUEST);
        }
    }

    // ==========================================
    // RESET TO DEFAULTS
    // DELETE /api/settings/{userId}
    // ==========================================

    @DeleteMapping("/{userId}")
    public ResponseEntity<?> resetSettings(
            @PathVariable Long userId) {
        try {
            Map<String, Object> result =
                    settingsService
                            .resetSettings(userId);
            return ResponseEntity.ok(result);
        } catch (RuntimeException e) {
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