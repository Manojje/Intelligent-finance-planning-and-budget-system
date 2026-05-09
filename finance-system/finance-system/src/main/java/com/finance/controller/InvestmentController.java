package com.finance.controller;

import com.finance.dto.InvestmentSuggestionDTO;
import com.finance.service.DematIntegrationService;
import com.finance.service.InvestmentSuggestionService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/investments")
@RequiredArgsConstructor
@CrossOrigin(origins = {
        "http://localhost:3000",
        "http://localhost:5173"
})
public class InvestmentController {

    private final InvestmentSuggestionService
            investmentSuggestionService;
    private final DematIntegrationService
            dematIntegrationService;

    // ==========================================
    // GET SUGGESTIONS FOR A SPECIFIC GOAL
    // GET /api/investments/suggestions/{userId}/{goalId}
    // ==========================================

    @GetMapping("/suggestions/{userId}/{goalId}")
    public ResponseEntity<?> getSuggestionsForGoal(
            @PathVariable Long userId,
            @PathVariable Long goalId) {
        try {
            Map<String, Object> result =
                    investmentSuggestionService
                            .getSuggestionsForGoal(
                                    userId, goalId);

            InvestmentSuggestionDTO dto =
                    InvestmentSuggestionDTO
                            .fromMap(result);

            return ResponseEntity.ok(dto);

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
    // GET SUGGESTIONS FOR ALL GOALS
    // GET /api/investments/all-goals/{userId}
    // ==========================================

    @GetMapping("/all-goals/{userId}")
    public ResponseEntity<?> getAllGoalSuggestions(
            @PathVariable Long userId) {
        try {
            Map<String, Object> result =
                    investmentSuggestionService
                            .getAllGoalSuggestions(
                                    userId);

            return ResponseEntity.ok(result);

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
    // LINK DEMAT ACCOUNT
    // POST /api/investments/demat/link
    // ==========================================

    @PostMapping("/demat/link")
    public ResponseEntity<?> linkDematAccount(
            @RequestBody Map<String, Object>
                    request) {
        try {
            Long userId = getLong(
                    request, "userId");
            String brokerName = getString(
                    request, "brokerName");
            String apiKey = getString(
                    request, "apiKey");
            String apiSecret = getString(
                    request, "apiSecret");
            String clientId = getString(
                    request, "clientId");

            if (userId == null
                    || brokerName == null
                    || apiKey == null) {
                return ResponseEntity
                        .status(HttpStatus.BAD_REQUEST)
                        .body(Map.of(
                                "success", false,
                                "message",
                                "userId, brokerName "
                                        + "and apiKey "
                                        + "are required"));
            }

            Map<String, Object> result =
                    dematIntegrationService
                            .linkDematAccount(
                                    userId,
                                    brokerName,
                                    apiKey,
                                    apiSecret,
                                    clientId);

            return ResponseEntity
                    .status(HttpStatus.CREATED)
                    .body(result);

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
    // SET ACCESS TOKEN (After OAuth)
    // POST /api/investments/demat/token
    // ==========================================

    @PostMapping("/demat/token")
    public ResponseEntity<?> setAccessToken(
            @RequestBody Map<String, Object>
                    request) {
        try {
            Long userId = getLong(
                    request, "userId");
            String requestToken = getString(
                    request, "requestToken");

            if (userId == null
                    || requestToken == null) {
                return ResponseEntity
                        .status(HttpStatus.BAD_REQUEST)
                        .body(Map.of(
                                "success", false,
                                "message",
                                "userId and "
                                        + "requestToken "
                                        + "are required"));
            }

            Map<String, Object> result =
                    dematIntegrationService
                            .setAccessToken(
                                    userId,
                                    requestToken);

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
    // GET PORTFOLIO
    // GET /api/investments/demat/portfolio/{userId}
    // ==========================================

    @GetMapping("/demat/portfolio/{userId}")
    public ResponseEntity<?> getPortfolio(
            @PathVariable Long userId) {
        try {
            Map<String, Object> result =
                    dematIntegrationService
                            .getPortfolio(userId);

            return ResponseEntity.ok(result);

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
    // GET PROFIT & LOSS
    // GET /api/investments/demat/pnl/{userId}
    // ==========================================

    @GetMapping("/demat/pnl/{userId}")
    public ResponseEntity<?> getProfitLoss(
            @PathVariable Long userId) {
        try {
            Map<String, Object> result =
                    dematIntegrationService
                            .getProfitLoss(userId);

            return ResponseEntity.ok(result);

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
    // GET GOAL PROGRESS VIA PORTFOLIO
    // GET /api/investments/demat/goal-progress/{userId}/{goalId}
    // ==========================================

    @GetMapping("/demat/goal-progress"
            + "/{userId}/{goalId}")
    public ResponseEntity<?> getGoalProgress(
            @PathVariable Long userId,
            @PathVariable Long goalId) {
        try {
            Map<String, Object> result =
                    dematIntegrationService
                            .getGoalProgress(
                                    userId, goalId);

            return ResponseEntity.ok(result);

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
    // ADD MANUAL STOCK TRANSACTION
    // POST /api/investments/demat/transaction/add
    // ==========================================

    @PostMapping("/demat/transaction/add")
    public ResponseEntity<?> addStockTransaction(
            @RequestBody Map<String, Object>
                    request) {
        try {
            Long userId = getLong(
                    request, "userId");
            String symbol = getString(
                    request, "symbol");
            String stockName = getString(
                    request, "stockName");
            String txType = getString(
                    request, "transactionType");
            Integer quantity = getInt(
                    request, "quantity");
            Double buyPrice = getDouble(
                    request, "buyPrice");
            String txDate = getString(
                    request, "transactionDate");
            Long goalId = getLong(
                    request, "goalId");

            if (userId == null || symbol == null
                    || txType == null
                    || quantity == null
                    || buyPrice == null
                    || txDate == null) {
                return ResponseEntity
                        .status(HttpStatus.BAD_REQUEST)
                        .body(Map.of(
                                "success", false,
                                "message",
                                "Required: userId, "
                                        + "symbol, "
                                        + "transactionType, "
                                        + "quantity, "
                                        + "buyPrice, "
                                        + "transactionDate"));
            }

            Map<String, Object> result =
                    dematIntegrationService
                            .addStockTransaction(
                                    userId,
                                    symbol,
                                    stockName != null
                                            ? stockName
                                            : symbol,
                                    txType,
                                    quantity,
                                    buyPrice,
                                    txDate,
                                    goalId);

            return ResponseEntity
                    .status(HttpStatus.CREATED)
                    .body(result);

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
    // GET TRANSACTION HISTORY
    // GET /api/investments/demat/transactions/{userId}
    // ==========================================

    @GetMapping("/demat/transactions/{userId}")
    public ResponseEntity<?> getTransactionHistory(
            @PathVariable Long userId) {
        try {
            Map<String, Object> result =
                    dematIntegrationService
                            .getTransactionHistory(
                                    userId);

            return ResponseEntity.ok(result);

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
    // FULL INVESTMENT DASHBOARD
    // GET /api/investments/dashboard/{userId}
    // ==========================================

    @GetMapping("/dashboard/{userId}")
    public ResponseEntity<?> getInvestmentDashboard(
            @PathVariable Long userId) {
        try {
            Map<String, Object> dashboard =
                    new HashMap<>();

            // Portfolio summary
            dashboard.put("portfolio",
                    dematIntegrationService
                            .getPortfolio(userId));

            // P&L summary
            dashboard.put("profitLoss",
                    dematIntegrationService
                            .getProfitLoss(userId));

            // All goal suggestions
            dashboard.put("goalSuggestions",
                    investmentSuggestionService
                            .getAllGoalSuggestions(
                                    userId));

            // Transaction history
            dashboard.put("transactions",
                    dematIntegrationService
                            .getTransactionHistory(
                                    userId));

            dashboard.put("userId", userId);
            dashboard.put("success", true);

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

    // ==========================================
    // HELPER METHODS
    // ==========================================

    private Long getLong(
            Map<String, Object> map, String key) {
        Object val = map.get(key);
        if (val instanceof Long) return (Long) val;
        if (val instanceof Integer) {
            return ((Integer) val).longValue();
        }
        if (val instanceof String) {
            try {
                return Long.parseLong((String) val);
            } catch (NumberFormatException e) {
                return null;
            }
        }
        return null;
    }

    private String getString(
            Map<String, Object> map, String key) {
        Object val = map.get(key);
        return val != null ? val.toString() : null;
    }

    private Double getDouble(
            Map<String, Object> map, String key) {
        Object val = map.get(key);
        if (val instanceof Double) return (Double) val;
        if (val instanceof Integer) {
            return ((Integer) val).doubleValue();
        }
        if (val instanceof Long) {
            return ((Long) val).doubleValue();
        }
        if (val instanceof String) {
            try {
                return Double.parseDouble(
                        (String) val);
            } catch (NumberFormatException e) {
                return null;
            }
        }
        return null;
    }

    private Integer getInt(
            Map<String, Object> map, String key) {
        Object val = map.get(key);
        if (val instanceof Integer) {
            return (Integer) val;
        }
        if (val instanceof Long) {
            return ((Long) val).intValue();
        }
        if (val instanceof String) {
            try {
                return Integer.parseInt(
                        (String) val);
            } catch (NumberFormatException e) {
                return null;
            }
        }
        return null;
    }
}