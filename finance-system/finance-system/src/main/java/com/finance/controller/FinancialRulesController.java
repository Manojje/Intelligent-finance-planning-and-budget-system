package com.finance.controller;

import com.finance.dto.FinancialRulesResponse;
import com.finance.service.FinancialRulesService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/rules")
@RequiredArgsConstructor
@CrossOrigin(origins = {
        "http://localhost:3000",
        "http://localhost:5173"
})
public class FinancialRulesController {

    private final FinancialRulesService
            financialRulesService;

    // ==========================================
    // GET ALL 7 RULES SUMMARY
    // GET /api/rules/all/{userId}
    // ==========================================

    @GetMapping("/all/{userId}")
    public ResponseEntity<?> getAllRules(
            @PathVariable Long userId) {
        try {
            Map<String, Object> allRules =
                    financialRulesService
                            .getAllRules(userId);

            // Build structured response
            FinancialRulesResponse response =
                    FinancialRulesResponse
                            .fromAllRulesMap(allRules);

            return ResponseEntity.ok(response);

        } catch (RuntimeException e) {
            Map<String, Object> error =
                    new HashMap<>();
            error.put("success", false);
            error.put("message", e.getMessage());
            return ResponseEntity
                    .status(HttpStatus.NOT_FOUND)
                    .body(error);
        }
    }

    // ==========================================
    // RULE 1 — 50/30/20 RULE
    // GET /api/rules/50-30-20/{userId}
    // ==========================================

    @GetMapping("/50-30-20/{userId}")
    public ResponseEntity<?> getFiftyThirtyTwenty(
            @PathVariable Long userId) {
        try {
            Map<String, Object> result =
                    financialRulesService
                            .getFiftyThirtyTwenty(
                                    userId);
            return ResponseEntity.ok(result);

        } catch (RuntimeException e) {
            Map<String, Object> error =
                    new HashMap<>();
            error.put("success", false);
            error.put("message", e.getMessage());
            return ResponseEntity
                    .status(HttpStatus.BAD_REQUEST)
                    .body(error);
        }
    }

    // ==========================================
    // RULE 2 — 4% RULE
    // GET /api/rules/4-percent/{userId}
    // ==========================================

    @GetMapping("/4-percent/{userId}")
    public ResponseEntity<?> getFourPercentRule(
            @PathVariable Long userId) {
        try {
            Map<String, Object> result =
                    financialRulesService
                            .getFourPercentRule(
                                    userId);
            return ResponseEntity.ok(result);

        } catch (RuntimeException e) {
            Map<String, Object> error =
                    new HashMap<>();
            error.put("success", false);
            error.put("message", e.getMessage());
            return ResponseEntity
                    .status(HttpStatus.BAD_REQUEST)
                    .body(error);
        }
    }

    // ==========================================
    // RULE 3 — 3x-6x EMERGENCY FUND
    // GET /api/rules/emergency-fund/{userId}
    // ==========================================

    @GetMapping("/emergency-fund/{userId}")
    public ResponseEntity<?> getEmergencyFundRule(
            @PathVariable Long userId) {
        try {
            Map<String, Object> result =
                    financialRulesService
                            .getEmergencyFundRule(
                                    userId);
            return ResponseEntity.ok(result);

        } catch (RuntimeException e) {
            Map<String, Object> error =
                    new HashMap<>();
            error.put("success", false);
            error.put("message", e.getMessage());
            return ResponseEntity
                    .status(HttpStatus.BAD_REQUEST)
                    .body(error);
        }
    }

    // ==========================================
    // RULE 4 — 1/3 RENT RULE
    // GET /api/rules/rent/{userId}
    // ==========================================

    @GetMapping("/rent/{userId}")
    public ResponseEntity<?> getRentRule(
            @PathVariable Long userId) {
        try {
            Map<String, Object> result =
                    financialRulesService
                            .getRentRule(userId);
            return ResponseEntity.ok(result);

        } catch (RuntimeException e) {
            Map<String, Object> error =
                    new HashMap<>();
            error.put("success", false);
            error.put("message", e.getMessage());
            return ResponseEntity
                    .status(HttpStatus.BAD_REQUEST)
                    .body(error);
        }
    }

    // ==========================================
    // RULE 5 — 2x INVESTING RULE
    // GET /api/rules/2x-investing/{userId}
    // ==========================================

    @GetMapping("/2x-investing/{userId}")
    public ResponseEntity<?> getTwoXInvestingRule(
            @PathVariable Long userId) {
        try {
            Map<String, Object> result =
                    financialRulesService
                            .getTwoXInvestingRule(
                                    userId);
            return ResponseEntity.ok(result);

        } catch (RuntimeException e) {
            Map<String, Object> error =
                    new HashMap<>();
            error.put("success", false);
            error.put("message", e.getMessage());
            return ResponseEntity
                    .status(HttpStatus.BAD_REQUEST)
                    .body(error);
        }
    }

    // ==========================================
    // RULE 6 — 20/4/10 CAR LOAN RULE
    // GET /api/rules/car-loan/{userId}?carPrice=500000
    // ==========================================

    @GetMapping("/car-loan/{userId}")
    public ResponseEntity<?> getCarLoanRule(
            @PathVariable Long userId,
            @RequestParam(defaultValue = "500000")
            double carPrice) {
        try {
            Map<String, Object> result =
                    financialRulesService
                            .getCarLoanRule(
                                    userId,
                                    carPrice);
            return ResponseEntity.ok(result);

        } catch (RuntimeException e) {
            Map<String, Object> error =
                    new HashMap<>();
            error.put("success", false);
            error.put("message", e.getMessage());
            return ResponseEntity
                    .status(HttpStatus.BAD_REQUEST)
                    .body(error);
        }
    }

    // ==========================================
    // RULE 7 — RULE OF 72
    // GET /api/rules/rule-of-72/{userId}?rate=10
    // ==========================================

    @GetMapping("/rule-of-72/{userId}")
    public ResponseEntity<?> getRuleOf72(
            @PathVariable Long userId,
            @RequestParam(defaultValue = "10.0")
            double rate) {
        try {
            Map<String, Object> result =
                    financialRulesService
                            .getRuleOf72(
                                    userId, rate);
            return ResponseEntity.ok(result);

        } catch (RuntimeException e) {
            Map<String, Object> error =
                    new HashMap<>();
            error.put("success", false);
            error.put("message", e.getMessage());
            return ResponseEntity
                    .status(HttpStatus.BAD_REQUEST)
                    .body(error);
        }
    }

    // ==========================================
    // RULES DASHBOARD SUMMARY
    // GET /api/rules/dashboard/{userId}
    // ==========================================

    @GetMapping("/dashboard/{userId}")
    public ResponseEntity<?> getRulesDashboard(
            @PathVariable Long userId) {
        try {
            Map<String, Object> dashboard =
                    new HashMap<>();

            // All rules
            Map<String, Object> allRules =
                    financialRulesService
                            .getAllRules(userId);

            // 50/30/20
            dashboard.put("fiftyThirtyTwenty",
                    financialRulesService
                            .getFiftyThirtyTwenty(
                                    userId));

            // 4% Rule
            dashboard.put("fourPercent",
                    financialRulesService
                            .getFourPercentRule(
                                    userId));

            // Emergency Fund
            dashboard.put("emergencyFund",
                    financialRulesService
                            .getEmergencyFundRule(
                                    userId));

            // Rent Rule
            dashboard.put("rentRule",
                    financialRulesService
                            .getRentRule(userId));

            // 2x Investing
            dashboard.put("twoXInvesting",
                    financialRulesService
                            .getTwoXInvestingRule(
                                    userId));

            // Rule of 72
            dashboard.put("ruleOf72",
                    financialRulesService
                            .getRuleOf72(
                                    userId, 10.0));

            // Overall response DTO
            FinancialRulesResponse summary =
                    FinancialRulesResponse
                            .fromAllRulesMap(
                                    allRules);

            dashboard.put("summary", summary);
            dashboard.put("userId", userId);
            dashboard.put("totalRules", 7);
            dashboard.put("rulesFollowed",
                    summary
                            .getTotalRulesFollowed());
            dashboard.put("rulesViolated",
                    summary
                            .getTotalRulesViolated());
            dashboard.put("overallStatus",
                    summary.getOverallStatus());

            return ResponseEntity.ok(dashboard);

        } catch (RuntimeException e) {
            Map<String, Object> error =
                    new HashMap<>();
            error.put("success", false);
            error.put("message", e.getMessage());
            return ResponseEntity
                    .status(HttpStatus.NOT_FOUND)
                    .body(error);
        }
    }
}