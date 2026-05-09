package com.finance.service;

import com.fasterxml.jackson.databind
        .ObjectMapper;
import com.finance.model.User;
import com.finance.model.UserSettings;
import com.finance.repository
        .UserRepository;
import com.finance.repository
        .UserSettingsRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation
        .Transactional;

import java.util.HashMap;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class UserSettingsService {

    private final UserSettingsRepository
            settingsRepository;
    private final UserRepository
            userRepository;
    private final ObjectMapper objectMapper;

    // ==========================================
    // DEFAULT SETTINGS
    // Matches SettingsContext.js defaults
    // ==========================================

    @SuppressWarnings("unchecked")
    private Map<String, Object> defaults() {
        Map<String, Object> d = new HashMap<>();
        // App Preferences
        d.put("compactMode",      false);
        d.put("showAnimations",   true);
        d.put("autoRefresh",      true);
        d.put("showWelcome",      true);
        // Currency & Language
        d.put("currency",         "INR");
        d.put("currencySymbol",   "₹");
        d.put("language",         "en");
        d.put("dateFormat",       "DD/MM/YYYY");
        // Notifications
        d.put("budgetAlerts",         true);
        d.put("budgetAlertThreshold", 80);
        d.put("goalMilestones",       true);
        d.put("portfolioAlerts",      true);
        d.put("weeklyReport",         false);
        d.put("monthlyReport",        true);
        return d;
    }

    // ==========================================
    // GET SETTINGS
    // GET /api/settings/{userId}
    // Returns stored settings or defaults
    // ==========================================

    public Map<String, Object> getSettings(
            Long userId) {
        return settingsRepository
                .findByUserId(userId)
                .map(us -> {
                    try {
                        @SuppressWarnings(
                                "unchecked")
                        Map<String, Object> stored =
                                objectMapper
                                        .readValue(
                                                us.getSettingsJson(),
                                                Map.class);
                        // Merge with defaults so
                        // new keys are always present
                        Map<String, Object> merged =
                                new HashMap<>(
                                        defaults());
                        merged.putAll(stored);
                        return merged;
                    } catch (Exception e) {
                        System.err.println(
                                "❌ Failed to parse "
                                        + "settings JSON: "
                                        + e.getMessage());
                        return defaults();
                    }
                })
                .orElse(defaults());
    }

    // ==========================================
    // SAVE SETTINGS
    // PUT /api/settings/{userId}
    // Body: { settings: { ... } }
    // Creates row if not exists, updates if does
    // ==========================================

    @Transactional
    public Map<String, Object> saveSettings(
            Long userId,
            Map<String, Object> newSettings) {

        User user = userRepository
                .findById(userId)
                .orElseThrow(() ->
                        new RuntimeException(
                                "User not found: "
                                        + userId));

        try {
            String json = objectMapper
                    .writeValueAsString(newSettings);

            UserSettings us = settingsRepository
                    .findByUserId(userId)
                    .orElse(new UserSettings());

            us.setUser(user);
            us.setSettingsJson(json);
            settingsRepository.save(us);

            System.out.println(
                    "✅ Settings saved for userId: "
                            + userId);

            Map<String, Object> result =
                    new HashMap<>();
            result.put("success", true);
            result.put("settings", newSettings);
            return result;

        } catch (Exception e) {
            throw new RuntimeException(
                    "Failed to save settings: "
                            + e.getMessage());
        }
    }

    // ==========================================
    // RESET TO DEFAULTS
    // DELETE /api/settings/{userId}
    // ==========================================

    @Transactional
    public Map<String, Object> resetSettings(
            Long userId) {
        return saveSettings(userId, defaults());
    }
}