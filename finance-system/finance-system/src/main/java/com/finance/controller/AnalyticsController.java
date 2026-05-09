package com.finance.controller;

import com.finance.service.AnalyticsService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
@CrossOrigin(origins = {"http://localhost:3000", "http://localhost:5173"})
public class AnalyticsController {

    private final AnalyticsService analyticsService;

    // ==========================================
    // FINANCIAL HEALTH SCORE
    // GET /api/financial-health/{userId}
    // ==========================================

    @GetMapping("/financial-health/{userId}")
    public ResponseEntity<?> getFinancialHealthScore(
            @PathVariable Long userId) {
        try {
            Map<String, Object> healthScore = analyticsService
                    .getFinancialHealthScore(userId);

            return ResponseEntity.ok(healthScore);

        } catch (RuntimeException e) {
            Map<String, Object> error = new HashMap<>();
            error.put("success", false);
            error.put("message", e.getMessage());

            return ResponseEntity
                    .status(HttpStatus.NOT_FOUND)
                    .body(error);
        }
    }

    // ==========================================
    // EMERGENCY FUND INDICATOR
    // GET /api/emergency-fund/{userId}
    // ==========================================

    @GetMapping("/emergency-fund/{userId}")
    public ResponseEntity<?> getEmergencyFundIndicator(
            @PathVariable Long userId) {
        try {
            Map<String, Object> emergencyFund = analyticsService
                    .getEmergencyFundIndicator(userId);

            return ResponseEntity.ok(emergencyFund);

        } catch (RuntimeException e) {
            Map<String, Object> error = new HashMap<>();
            error.put("success", false);
            error.put("message", e.getMessage());

            return ResponseEntity
                    .status(HttpStatus.NOT_FOUND)
                    .body(error);
        }
    }

    // ==========================================
    // SMART BUDGET (50/30/20 RULE)
    // GET /api/smart-budget/{userId}
    // ==========================================

    @GetMapping("/smart-budget/{userId}")
    public ResponseEntity<?> getSmartBudget(
            @PathVariable Long userId) {
        try {
            Map<String, Object> smartBudget = analyticsService
                    .getSmartBudget(userId);

            return ResponseEntity.ok(smartBudget);

        } catch (RuntimeException e) {
            Map<String, Object> error = new HashMap<>();
            error.put("success", false);
            error.put("message", e.getMessage());

            return ResponseEntity
                    .status(HttpStatus.NOT_FOUND)
                    .body(error);
        }
    }

    // ==========================================
    // SAVINGS RATE
    // GET /api/savings-rate/{userId}
    // ==========================================

    @GetMapping("/savings-rate/{userId}")
    public ResponseEntity<?> getSavingsRate(
            @PathVariable Long userId) {
        try {
            Map<String, Object> savingsRate = analyticsService
                    .getSavingsRate(userId);

            return ResponseEntity.ok(savingsRate);

        } catch (RuntimeException e) {
            Map<String, Object> error = new HashMap<>();
            error.put("success", false);
            error.put("message", e.getMessage());

            return ResponseEntity
                    .status(HttpStatus.NOT_FOUND)
                    .body(error);
        }
    }

    // ==========================================
    // FULL DASHBOARD SUMMARY
    // GET /api/dashboard/{userId}
    // ==========================================

    @GetMapping("/dashboard/{userId}")
    public ResponseEntity<?> getDashboardSummary(
            @PathVariable Long userId) {
        try {
            Map<String, Object> dashboard = new HashMap<>();

            // Combine all analytics into one dashboard response
            dashboard.put("healthScore",
                    analyticsService
                            .getFinancialHealthScore(userId));

            dashboard.put("emergencyFund",
                    analyticsService
                            .getEmergencyFundIndicator(userId));

            dashboard.put("smartBudget",
                    analyticsService
                            .getSmartBudget(userId));

            dashboard.put("savingsRate",
                    analyticsService
                            .getSavingsRate(userId));

            dashboard.put("success", true);
            dashboard.put("userId", userId);

            return ResponseEntity.ok(dashboard);

        } catch (RuntimeException e) {
            Map<String, Object> error = new HashMap<>();
            error.put("success", false);
            error.put("message", e.getMessage());

            return ResponseEntity
                    .status(HttpStatus.NOT_FOUND)
                    .body(error);
        }
    }

}