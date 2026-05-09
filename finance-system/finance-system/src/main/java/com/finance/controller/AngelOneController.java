package com.finance.controller;

import com.finance.service.AngelOneAuthService;
import com.finance.service.AngelOneMarketService;
import com.finance.service.AngelOneOrderService;
import com.finance.service.AngelOnePortfolioService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/angelone")
@RequiredArgsConstructor
@CrossOrigin(
        origins = {
                "http://localhost:3000",
                "http://localhost:5173"
        },
        allowedHeaders = "*",
        methods = {
                RequestMethod.GET,
                RequestMethod.POST,
                RequestMethod.PUT,
                RequestMethod.DELETE,
                RequestMethod.OPTIONS
        }
)
public class AngelOneController {

    private final AngelOneAuthService
            authService;
    private final AngelOnePortfolioService
            portfolioService;
    private final AngelOneMarketService
            marketService;
    private final AngelOneOrderService
            orderService;

    // ==========================================
    // AUTH — LOGIN WITH USER CREDENTIALS
    // POST /api/angelone/auth/login
    // ==========================================

    @PostMapping("/auth/login")
    public ResponseEntity<?> login(
            @RequestBody Map<String, Object>
                    request) {
        try {
            String clientId = getString(
                    request, "clientId");
            String password = getString(
                    request, "password");
            String apiKey = getString(
                    request, "apiKey");
            String totpSecret = getString(
                    request, "totpSecret");

            // ✅ Get userId to save to DB
            Long userId = getLong(
                    request, "userId");

            if (clientId == null
                    || password == null
                    || apiKey == null
                    || totpSecret == null) {
                return ResponseEntity
                        .status(HttpStatus.BAD_REQUEST)
                        .body(Map.of(
                                "success", false,
                                "message",
                                "clientId, password,"
                                        + " apiKey and "
                                        + "totpSecret "
                                        + "are required"));
            }

            // ✅ Pass userId to service
            Map<String, Object> result =
                    authService
                            .loginWithCredentials(
                                    clientId,
                                    password,
                                    apiKey,
                                    totpSecret,
                                    userId);

            return ResponseEntity.ok(result);

        } catch (RuntimeException e) {
            Map<String, Object> error =
                    new HashMap<>();
            error.put("success", false);
            error.put("message",
                    e.getMessage());
            return ResponseEntity
                    .status(HttpStatus.UNAUTHORIZED)
                    .body(error);
        }
    }

    // ==========================================
    // AUTH — AUTO LOGIN
    // POST /api/angelone/auth/auto-login
    // ==========================================

    @PostMapping("/auth/auto-login")
    public ResponseEntity<?> autoLogin() {
        try {
            Map<String, Object> result =
                    authService.login();
            return ResponseEntity.ok(result);

        } catch (RuntimeException e) {
            Map<String, Object> error =
                    new HashMap<>();
            error.put("success", false);
            error.put("message",
                    e.getMessage());
            return ResponseEntity
                    .status(HttpStatus.UNAUTHORIZED)
                    .body(error);
        }
    }

    // ==========================================
    // AUTH — LOGOUT
    // POST /api/angelone/auth/logout
    // ==========================================

    @PostMapping("/auth/logout")
    public ResponseEntity<?> logout(
            @RequestBody(required = false)
            Map<String, Object> request) {
        try {
            Long userId = request != null
                    ? getLong(request, "userId")
                    : null;

            Map<String, Object> result;

            // Disconnect from DB if userId
            if (userId != null) {
                result = authService
                        .disconnectDematAccount(
                                userId);
            } else {
                result = authService.logout();
            }
            return ResponseEntity.ok(result);

        } catch (RuntimeException e) {
            Map<String, Object> error =
                    new HashMap<>();
            error.put("success", false);
            error.put("message",
                    e.getMessage());
            return ResponseEntity
                    .status(HttpStatus.BAD_REQUEST)
                    .body(error);
        }
    }

    // ==========================================
    // AUTH — TOKEN STATUS
    // GET /api/angelone/auth/status
    // ==========================================

    @GetMapping("/auth/status")
    public ResponseEntity<?> getTokenStatus() {
        try {
            Map<String, Object> status =
                    authService.getTokenStatus();
            return ResponseEntity.ok(status);

        } catch (RuntimeException e) {
            Map<String, Object> response =
                    new HashMap<>();
            response.put("isLoggedIn", false);
            response.put("hasToken", false);
            response.put("tokenExpiry", null);
            response.put("timeRemaining",
                    "Not logged in");
            return ResponseEntity.ok(response);
        }
    }

    // ==========================================
    // AUTH — GET SAVED TOKEN FROM DB
    // GET /api/angelone/auth/saved-token/{userId}
    // ==========================================

    @GetMapping("/auth/saved-token/{userId}")
    public ResponseEntity<?> getSavedToken(
            @PathVariable Long userId) {
        try {
            String token = authService
                    .getTokenFromDatabase(userId);

            Map<String, Object> result =
                    new HashMap<>();

            if (token != null
                    && !token.isEmpty()) {
                result.put("success", true);
                result.put("hasToken", true);
                result.put("jwtToken", token);
                result.put("message",
                        "Token loaded from DB");
            } else {
                result.put("success", false);
                result.put("hasToken", false);
                result.put("message",
                        "No valid token in DB");
            }
            return ResponseEntity.ok(result);

        } catch (Exception e) {
            Map<String, Object> result =
                    new HashMap<>();
            result.put("success", false);
            result.put("hasToken", false);
            result.put("message",
                    e.getMessage());
            return ResponseEntity.ok(result);
        }
    }

    // ==========================================
    // AUTH — GET DEMAT ACCOUNT INFO
    // GET /api/angelone/auth/account/{userId}
    // ==========================================

    @GetMapping("/auth/account/{userId}")
    public ResponseEntity<?> getDematAccount(
            @PathVariable Long userId) {
        try {
            Map<String, Object> info =
                    authService
                            .getDematAccountInfo(
                                    userId);
            return ResponseEntity.ok(info);

        } catch (Exception e) {
            Map<String, Object> result =
                    new HashMap<>();
            result.put("connected", false);
            result.put("message",
                    e.getMessage());
            return ResponseEntity.ok(result);
        }
    }

    // ==========================================
    // AUTH — DISCONNECT DEMAT ACCOUNT
    // POST /api/angelone/auth/disconnect/{userId}
    // ==========================================

    @PostMapping("/auth/disconnect/{userId}")
    public ResponseEntity<?> disconnect(
            @PathVariable Long userId) {
        try {
            Map<String, Object> result =
                    authService
                            .disconnectDematAccount(
                                    userId);
            return ResponseEntity.ok(result);

        } catch (Exception e) {
            Map<String, Object> error =
                    new HashMap<>();
            error.put("success", false);
            error.put("message",
                    e.getMessage());
            return ResponseEntity
                    .status(HttpStatus.BAD_REQUEST)
                    .body(error);
        }
    }

    // ==========================================
    // PORTFOLIO — GET HOLDINGS
    // GET /api/angelone/portfolio/holdings
    // ==========================================

    @GetMapping("/portfolio/holdings")
    public ResponseEntity<?> getHoldings(
            @RequestHeader(
                    value = "Angel-Token",
                    required = false)
            String jwtToken) {
        try {
            if (!isAuthenticated(jwtToken)) {
                return unauthorizedResponse();
            }
            String token =
                    resolveToken(jwtToken);
            Map<String, Object> result =
                    portfolioService
                            .getHoldings(token);
            return ResponseEntity.ok(result);

        } catch (RuntimeException e) {
            return handleError(e);
        }
    }

    // ==========================================
    // PORTFOLIO — GET POSITIONS
    // GET /api/angelone/portfolio/positions
    // ==========================================

    @GetMapping("/portfolio/positions")
    public ResponseEntity<?> getPositions(
            @RequestHeader(
                    value = "Angel-Token",
                    required = false)
            String jwtToken) {
        try {
            if (!isAuthenticated(jwtToken)) {
                return unauthorizedResponse();
            }
            String token =
                    resolveToken(jwtToken);
            Map<String, Object> result =
                    portfolioService
                            .getPositions(token);
            return ResponseEntity.ok(result);

        } catch (RuntimeException e) {
            return handleError(e);
        }
    }

    // ==========================================
    // PORTFOLIO — GET FUNDS
    // GET /api/angelone/portfolio/funds
    // ==========================================

    @GetMapping("/portfolio/funds")
    public ResponseEntity<?> getFunds(
            @RequestHeader(
                    value = "Angel-Token",
                    required = false)
            String jwtToken) {
        try {
            if (!isAuthenticated(jwtToken)) {
                return unauthorizedResponse();
            }
            String token =
                    resolveToken(jwtToken);
            Map<String, Object> result =
                    portfolioService
                            .getFunds(token);
            return ResponseEntity.ok(result);

        } catch (RuntimeException e) {
            return handleError(e);
        }
    }

    // ==========================================
    // PORTFOLIO — FULL SUMMARY
    // GET /api/angelone/portfolio/summary
    // ==========================================

    @GetMapping("/portfolio/summary")
    public ResponseEntity<?> getPortfolioSummary(
            @RequestHeader(
                    value = "Angel-Token",
                    required = false)
            String jwtToken) {
        try {
            if (!isAuthenticated(jwtToken)) {
                return unauthorizedResponse();
            }
            String token =
                    resolveToken(jwtToken);
            Map<String, Object> result =
                    portfolioService
                            .getPortfolioSummary(
                                    token);
            return ResponseEntity.ok(result);

        } catch (RuntimeException e) {
            return handleError(e);
        }
    }

    // ==========================================
    // PORTFOLIO — PROFIT & LOSS
    // GET /api/angelone/portfolio/pnl
    // ==========================================

    @GetMapping("/portfolio/pnl")
    public ResponseEntity<?> getProfitLoss(
            @RequestHeader(
                    value = "Angel-Token",
                    required = false)
            String jwtToken) {
        try {
            if (!isAuthenticated(jwtToken)) {
                return unauthorizedResponse();
            }
            String token =
                    resolveToken(jwtToken);
            Map<String, Object> result =
                    portfolioService
                            .getProfitLoss(token);
            return ResponseEntity.ok(result);

        } catch (RuntimeException e) {
            return handleError(e);
        }
    }

    // ==========================================
    // PORTFOLIO — GOAL PROGRESS
    // GET /api/angelone/portfolio/goal-progress
    // ==========================================

    @GetMapping("/portfolio/goal-progress")
    public ResponseEntity<?> getGoalProgress(
            @RequestHeader(
                    value = "Angel-Token",
                    required = false)
            String jwtToken,
            @RequestParam double goalTarget,
            @RequestParam double goalSavings,
            @RequestParam String goalName) {
        try {
            if (!isAuthenticated(jwtToken)) {
                return unauthorizedResponse();
            }
            String token =
                    resolveToken(jwtToken);
            Map<String, Object> result =
                    portfolioService
                            .getGoalProgress(
                                    token,
                                    goalTarget,
                                    goalSavings,
                                    goalName);
            return ResponseEntity.ok(result);

        } catch (RuntimeException e) {
            return handleError(e);
        }
    }

    // ==========================================
    // MARKET — LIVE QUOTE
    // GET /api/angelone/market/quote
    // ==========================================

    @GetMapping("/market/quote")
    public ResponseEntity<?> getLiveQuote(
            @RequestHeader(
                    value = "Angel-Token",
                    required = false)
            String jwtToken,
            @RequestParam String exchange,
            @RequestParam String symbolToken) {
        try {
            if (!isAuthenticated(jwtToken)) {
                return unauthorizedResponse();
            }
            String token =
                    resolveToken(jwtToken);
            Map<String, Object> result =
                    marketService.getLiveQuote(
                            token,
                            exchange,
                            symbolToken);
            return ResponseEntity.ok(result);

        } catch (RuntimeException e) {
            return handleError(e);
        }
    }

    // ==========================================
    // MARKET — INDICES
    // GET /api/angelone/market/indices
    // ==========================================

    @GetMapping("/market/indices")
    public ResponseEntity<?> getMarketIndices(
            @RequestHeader(
                    value = "Angel-Token",
                    required = false)
            String jwtToken) {
        try {
            if (!isAuthenticated(jwtToken)) {
                return unauthorizedResponse();
            }
            String token =
                    resolveToken(jwtToken);
            Map<String, Object> result =
                    marketService
                            .getMarketIndices(token);
            return ResponseEntity.ok(result);

        } catch (RuntimeException e) {
            return handleError(e);
        }
    }

    // ==========================================
    // MARKET — HISTORICAL DATA
    // POST /api/angelone/market/historical
    // ==========================================

    @PostMapping("/market/historical")
    public ResponseEntity<?> getHistoricalData(
            @RequestHeader(
                    value = "Angel-Token",
                    required = false)
            String jwtToken,
            @RequestBody Map<String, Object>
                    request) {
        try {
            if (!isAuthenticated(jwtToken)) {
                return unauthorizedResponse();
            }
            String token =
                    resolveToken(jwtToken);
            String exchange = getString(
                    request, "exchange");
            String symbolToken = getString(
                    request, "symbolToken");
            String interval = getString(
                    request, "interval");
            String fromDate = getString(
                    request, "fromDate");
            String toDate = getString(
                    request, "toDate");

            Map<String, Object> result =
                    marketService
                            .getHistoricalData(
                                    token,
                                    exchange,
                                    symbolToken,
                                    interval,
                                    fromDate,
                                    toDate);
            return ResponseEntity.ok(result);

        } catch (RuntimeException e) {
            return handleError(e);
        }
    }

    // ==========================================
    // MARKET — SEARCH SCRIP
    // GET /api/angelone/market/search
    // ==========================================

    @GetMapping("/market/search")
    public ResponseEntity<?> searchScrip(
            @RequestHeader(
                    value = "Angel-Token",
                    required = false)
            String jwtToken,
            @RequestParam String exchange,
            @RequestParam String term) {
        try {
            if (!isAuthenticated(jwtToken)) {
                return unauthorizedResponse();
            }
            String token =
                    resolveToken(jwtToken);
            Map<String, Object> result =
                    marketService.searchScrip(
                            token,
                            exchange,
                            term);
            return ResponseEntity.ok(result);

        } catch (RuntimeException e) {
            return handleError(e);
        }
    }

    // ==========================================
    // ORDERS — GET ORDER BOOK
    // GET /api/angelone/orders/book
    // ==========================================

    @GetMapping("/orders/book")
    public ResponseEntity<?> getOrderBook(
            @RequestHeader(
                    value = "Angel-Token",
                    required = false)
            String jwtToken) {
        try {
            if (!isAuthenticated(jwtToken)) {
                return unauthorizedResponse();
            }
            String token =
                    resolveToken(jwtToken);
            Map<String, Object> result =
                    orderService
                            .getOrderBook(token);
            return ResponseEntity.ok(result);

        } catch (RuntimeException e) {
            return handleError(e);
        }
    }

    // ==========================================
    // ORDERS — GET TRADE BOOK
    // GET /api/angelone/orders/trades
    // ==========================================

    @GetMapping("/orders/trades")
    public ResponseEntity<?> getTradeBook(
            @RequestHeader(
                    value = "Angel-Token",
                    required = false)
            String jwtToken) {
        try {
            if (!isAuthenticated(jwtToken)) {
                return unauthorizedResponse();
            }
            String token =
                    resolveToken(jwtToken);
            Map<String, Object> result =
                    orderService
                            .getTradeBook(token);
            return ResponseEntity.ok(result);

        } catch (RuntimeException e) {
            return handleError(e);
        }
    }

    // ==========================================
    // ORDERS — PLACE ORDER
    // POST /api/angelone/orders/place
    // ==========================================

    @PostMapping("/orders/place")
    public ResponseEntity<?> placeOrder(
            @RequestHeader(
                    value = "Angel-Token",
                    required = false)
            String jwtToken,
            @RequestBody Map<String, Object>
                    request) {
        try {
            if (!isAuthenticated(jwtToken)) {
                return unauthorizedResponse();
            }
            String token =
                    resolveToken(jwtToken);
            String symbol = getString(
                    request, "symbol");
            String symbolToken = getString(
                    request, "symbolToken");
            String exchange = getString(
                    request, "exchange");
            String txType = getString(
                    request, "transactionType");
            int quantity = getInt(
                    request, "quantity");
            double price = getDouble(
                    request, "price");
            String productType = getString(
                    request, "productType");
            String orderType = getString(
                    request, "orderType");

            Map<String, Object> result =
                    orderService.placeOrder(
                            token,
                            symbol,
                            symbolToken,
                            exchange,
                            txType,
                            quantity,
                            price,
                            productType != null
                                    ? productType
                                    : "DELIVERY",
                            orderType != null
                                    ? orderType
                                    : "MARKET");
            return ResponseEntity
                    .status(HttpStatus.CREATED)
                    .body(result);

        } catch (RuntimeException e) {
            return handleError(e);
        }
    }

    // ==========================================
    // ORDERS — CANCEL ORDER
    // POST /api/angelone/orders/cancel
    // ==========================================

    @PostMapping("/orders/cancel")
    public ResponseEntity<?> cancelOrder(
            @RequestHeader(
                    value = "Angel-Token",
                    required = false)
            String jwtToken,
            @RequestBody Map<String, Object>
                    request) {
        try {
            if (!isAuthenticated(jwtToken)) {
                return unauthorizedResponse();
            }
            String token =
                    resolveToken(jwtToken);
            String orderId = getString(
                    request, "orderId");
            String variety = getString(
                    request, "variety");

            Map<String, Object> result =
                    orderService.cancelOrder(
                            token,
                            orderId,
                            variety);
            return ResponseEntity.ok(result);

        } catch (RuntimeException e) {
            return handleError(e);
        }
    }

    // ==========================================
    // ORDERS — GET ORDER SUMMARY
    // GET /api/angelone/orders/summary
    // ==========================================

    @GetMapping("/orders/summary")
    public ResponseEntity<?> getOrderSummary(
            @RequestHeader(
                    value = "Angel-Token",
                    required = false)
            String jwtToken) {
        try {
            if (!isAuthenticated(jwtToken)) {
                return unauthorizedResponse();
            }
            String token =
                    resolveToken(jwtToken);
            Map<String, Object> result =
                    orderService
                            .getOrderSummary(token);
            return ResponseEntity.ok(result);

        } catch (RuntimeException e) {
            return handleError(e);
        }
    }

    // ==========================================
    // FULL DASHBOARD
    // GET /api/angelone/dashboard
    // ==========================================

    @GetMapping("/dashboard")
    public ResponseEntity<?> getFullDashboard(
            @RequestHeader(
                    value = "Angel-Token",
                    required = false)
            String jwtToken) {
        try {
            if (!isAuthenticated(jwtToken)) {
                return unauthorizedResponse();
            }
            String token =
                    resolveToken(jwtToken);

            Map<String, Object> dashboard =
                    new HashMap<>();

            try {
                dashboard.put("portfolio",
                        portfolioService
                                .getPortfolioSummary(
                                        token));
            } catch (Exception e) {
                dashboard.put("portfolioError",
                        e.getMessage());
            }

            try {
                dashboard.put("profitLoss",
                        portfolioService
                                .getProfitLoss(token));
            } catch (Exception e) {
                dashboard.put("pnlError",
                        e.getMessage());
            }

            try {
                dashboard.put("orders",
                        orderService
                                .getOrderSummary(token));
            } catch (Exception e) {
                dashboard.put("ordersError",
                        e.getMessage());
            }

            try {
                dashboard.put("indices",
                        marketService
                                .getMarketIndices(token));
            } catch (Exception e) {
                dashboard.put("indicesError",
                        e.getMessage());
            }

            dashboard.put("success", true);
            dashboard.put("dataSource",
                    "ANGEL_ONE_LIVE");
            return ResponseEntity.ok(dashboard);

        } catch (RuntimeException e) {
            return handleError(e);
        }
    }

    // ==========================================
    // RESOLVE TOKEN
    // ==========================================

    private String resolveToken(
            String headerToken) {
        if (headerToken != null
                && !headerToken.isEmpty()
                && !headerToken.equals("null")
                && !headerToken.equals(
                "undefined")) {
            return headerToken;
        }
        if (authService.isLoggedIn()) {
            return authService.getValidToken();
        }
        throw new RuntimeException(
                "Not authenticated. "
                        + "Please login to "
                        + "Angel One first.");
    }

    // ==========================================
    // IS AUTHENTICATED CHECK
    // ==========================================

    private boolean isAuthenticated(
            String headerToken) {
        if (headerToken != null
                && !headerToken.isEmpty()
                && !headerToken.equals("null")
                && !headerToken.equals(
                "undefined")
                && headerToken.length() > 10) {
            return true;
        }
        return authService.isLoggedIn();
    }

    // ==========================================
    // UNAUTHORIZED RESPONSE
    // ==========================================

    private ResponseEntity<?>
    unauthorizedResponse() {
        Map<String, Object> response =
                new HashMap<>();
        response.put("success", false);
        response.put("requiresLogin", true);
        response.put("message",
                "Please connect your "
                        + "Angel One account. "
                        + "Go to Demat page "
                        + "and click Connect.");
        return ResponseEntity
                .status(HttpStatus.UNAUTHORIZED)
                .body(response);
    }

    // ==========================================
    // HANDLE ERROR
    // ==========================================

    private ResponseEntity<?>
    handleError(RuntimeException e) {
        Map<String, Object> error =
                new HashMap<>();
        error.put("success", false);
        error.put("message", e.getMessage());

        boolean isAuthError =
                e.getMessage() != null
                        && (e.getMessage()
                        .contains("token")
                        || e.getMessage()
                        .contains("login")
                        || e.getMessage()
                        .contains("auth")
                        || e.getMessage()
                        .contains("Not auth"));

        if (isAuthError) {
            error.put("requiresLogin", true);
            return ResponseEntity
                    .status(HttpStatus.UNAUTHORIZED)
                    .body(error);
        }
        return ResponseEntity
                .status(HttpStatus.BAD_REQUEST)
                .body(error);
    }

    // ==========================================
    // HELPERS
    // ==========================================

    private String getString(
            Map<String, Object> map,
            String key) {
        Object val = map.get(key);
        return val != null
                ? val.toString() : null;
    }

    private Long getLong(
            Map<String, Object> map,
            String key) {
        Object val = map.get(key);
        if (val instanceof Long)
            return (Long) val;
        if (val instanceof Integer)
            return ((Integer) val).longValue();
        if (val instanceof String) {
            try {
                return Long.parseLong(
                        (String) val);
            } catch (NumberFormatException e) {
                return null;
            }
        }
        return null;
    }

    private double getDouble(
            Map<String, Object> map,
            String key) {
        Object val = map.get(key);
        if (val instanceof Double)
            return (Double) val;
        if (val instanceof Integer)
            return ((Integer) val).doubleValue();
        if (val instanceof Long)
            return ((Long) val).doubleValue();
        if (val instanceof String) {
            try {
                return Double.parseDouble(
                        (String) val);
            } catch (NumberFormatException e) {
                return 0.0;
            }
        }
        return 0.0;
    }

    private int getInt(
            Map<String, Object> map,
            String key) {
        Object val = map.get(key);
        if (val instanceof Integer)
            return (Integer) val;
        if (val instanceof Long)
            return ((Long) val).intValue();
        if (val instanceof String) {
            try {
                return Integer.parseInt(
                        (String) val);
            } catch (NumberFormatException e) {
                return 0;
            }
        }
        return 0;
    }
}
