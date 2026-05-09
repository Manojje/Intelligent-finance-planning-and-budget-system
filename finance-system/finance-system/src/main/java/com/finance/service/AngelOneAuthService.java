package com.finance.service;

import com.finance.config.AngelOneConfig;
import com.finance.model.DematAccount;
import com.finance.model.User;
import com.finance.repository.DematAccountRepository;
import com.finance.repository.UserRepository;
import dev.samstevens.totp.code.CodeGenerator;
import dev.samstevens.totp.code.DefaultCodeGenerator;
import dev.samstevens.totp.code.HashingAlgorithm;
import dev.samstevens.totp.time.SystemTimeProvider;
import dev.samstevens.totp.time.TimeProvider;
import org.springframework.context.annotation.Lazy;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

@Service
public class AngelOneAuthService {

    private final AngelOneConfig angelOneConfig;
    private final DematAccountRepository
            dematAccountRepository;
    private final UserRepository userRepository;
    private final RestTemplate restTemplate;
    private final NotificationService
            notificationService;
    // ✅ NEW
    private final EmailService emailService;

    private String jwtToken      = null;
    private String refreshToken  = null;
    private String feedToken     = null;
    private LocalDateTime tokenExpiry = null;

    public AngelOneAuthService(
            AngelOneConfig angelOneConfig,
            DematAccountRepository
                    dematAccountRepository,
            UserRepository userRepository,
            @Lazy NotificationService
                    notificationService,
            EmailService emailService) {
        this.angelOneConfig = angelOneConfig;
        this.dematAccountRepository =
                dematAccountRepository;
        this.userRepository = userRepository;
        this.restTemplate = new RestTemplate();
        this.notificationService =
                notificationService;
        this.emailService = emailService;
    }

    // ==========================================
    // LOGIN — app.properties credentials
    // ==========================================

    public Map<String, Object> login() {
        try {
            String totp = generateTOTP();

            Map<String, Object> req =
                    new HashMap<>();
            req.put("clientcode",
                    angelOneConfig.getClientId());
            req.put("password",
                    angelOneConfig.getPassword());
            req.put("totp", totp);

            HttpHeaders headers =
                    buildHeaders(null);
            HttpEntity<Map<String, Object>>
                    entity = new HttpEntity<>(
                    req, headers);

            ResponseEntity<Map> response =
                    restTemplate.exchange(
                            angelOneConfig
                                    .getLoginUrl(),
                            HttpMethod.POST,
                            entity, Map.class);

            if (response.getStatusCode()
                    == HttpStatus.OK
                    && response.getBody()
                    != null) {

                Map<String, Object> body =
                        response.getBody();
                boolean status = Boolean.TRUE
                        .equals(body.get("status"));

                if (status) {
                    @SuppressWarnings("unchecked")
                    Map<String, Object> data =
                            (Map<String, Object>)
                                    body.get("data");
                    if (data != null) {
                        jwtToken = (String) data
                                .get("jwtToken");
                        refreshToken = (String) data
                                .get("refreshToken");
                        feedToken = (String) data
                                .get("feedToken");
                        tokenExpiry =
                                LocalDateTime.now()
                                        .plusHours(8);

                        Map<String, Object> result =
                                new HashMap<>();
                        result.put("success", true);
                        result.put("message",
                                "Login successful");
                        result.put("jwtToken",
                                jwtToken);
                        result.put("feedToken",
                                feedToken);
                        result.put("tokenExpiry",
                                tokenExpiry
                                        .toString());
                        return result;
                    }
                }
                String errorMsg = (String) body
                        .get("message");
                throw new RuntimeException(
                        "Angel One login failed: "
                                + errorMsg);
            }
            throw new RuntimeException(
                    "Angel One API unreachable");

        } catch (RuntimeException e) {
            throw e;
        } catch (Exception e) {
            throw new RuntimeException(
                    "Login error: "
                            + e.getMessage());
        }
    }

    // ==========================================
    // LOGIN WITH USER CREDENTIALS
    // ✅ Sends demat-connected email on success
    // ==========================================

    public Map<String, Object>
    loginWithCredentials(
            String clientId, String password,
            String apiKey, String totpSecret,
            Long userId) {
        try {
            String totp =
                    generateTOTPFromSecret(
                            totpSecret);

            Map<String, Object> req =
                    new HashMap<>();
            req.put("clientcode", clientId);
            req.put("password", password);
            req.put("totp", totp);

            HttpHeaders headers =
                    new HttpHeaders();
            headers.setContentType(
                    MediaType.APPLICATION_JSON);
            headers.set("X-ClientLocalIP",
                    "127.0.0.1");
            headers.set("X-ClientPublicIP",
                    "152.57.200.153");
            headers.set("X-MACAddress",
                    "AA:BB:CC:DD:EE:FF");
            headers.set("X-PrivateKey", apiKey);
            headers.set("Accept",
                    "application/json");
            headers.set("X-UserType", "USER");
            headers.set("X-SourceID", "WEB");

            HttpEntity<Map<String, Object>>
                    entity = new HttpEntity<>(
                    req, headers);

            ResponseEntity<Map> response =
                    restTemplate.exchange(
                            angelOneConfig
                                    .getLoginUrl(),
                            HttpMethod.POST,
                            entity, Map.class);

            if (response.getStatusCode()
                    == HttpStatus.OK
                    && response.getBody()
                    != null) {

                Map<String, Object> body =
                        response.getBody();
                boolean status = Boolean.TRUE
                        .equals(body.get("status"));

                if (status) {
                    @SuppressWarnings("unchecked")
                    Map<String, Object> data =
                            (Map<String, Object>)
                                    body.get("data");
                    if (data != null) {
                        String userJwtToken =
                                (String) data
                                        .get("jwtToken");
                        String userRefreshToken =
                                (String) data
                                        .get("refreshToken");
                        String userFeedToken =
                                (String) data
                                        .get("feedToken");

                        saveTokenToDatabase(
                                userId, clientId,
                                apiKey, totpSecret,
                                password,
                                userJwtToken,
                                userRefreshToken);

                        // ✅ Send connected email
                        try {
                            emailService
                                    .sendDematConnectedAlert(
                                            userId,
                                            clientId);
                        } catch (Exception e) {
                            System.err.println(
                                    "⚠️ Demat "
                                            + "connected "
                                            + "email: "
                                            + e.getMessage());
                        }

                        Map<String, Object> result =
                                new HashMap<>();
                        result.put("success", true);
                        result.put("message",
                                "Demat account "
                                        + "connected "
                                        + "successfully!");
                        result.put("jwtToken",
                                userJwtToken);
                        result.put("feedToken",
                                userFeedToken);
                        result.put("refreshToken",
                                userRefreshToken);
                        result.put("clientId",
                                clientId);
                        result.put("tokenExpiry",
                                LocalDateTime.now()
                                        .plusHours(8)
                                        .toString());
                        return result;
                    }
                }
                String errorMsg = (String) body
                        .get("message");
                throw new RuntimeException(
                        "Angel One login failed: "
                                + errorMsg);
            }
            throw new RuntimeException(
                    "Angel One API unreachable");

        } catch (RuntimeException e) {
            throw e;
        } catch (Exception e) {
            throw new RuntimeException(
                    "Login error: "
                            + e.getMessage());
        }
    }

    // ==========================================
    // SAVE TOKEN TO DATABASE
    // ==========================================

    private void saveTokenToDatabase(
            Long userId, String clientId,
            String apiKey, String totpSecret,
            String password, String token,
            String refreshTkn) {
        try {
            if (userId == null) return;

            User user = userRepository
                    .findById(userId)
                    .orElse(null);
            if (user == null) return;

            DematAccount account =
                    dematAccountRepository
                            .findByUserId(userId)
                            .orElse(
                                    new DematAccount());

            account.setUser(user);
            account.setBrokerName("Angel One");
            account.setClientId(clientId);
            account.setApiKey(apiKey);
            account.setApiSecret(totpSecret);
            account.setAccountPassword(password);
            account.setAccessToken(token);
            account.setRequestToken(refreshTkn);
            account.setStatus(
                    DematAccount.AccountStatus
                            .LINKED);
            account.setIsActive(true);
            account.setTokenExpiresAt(
                    LocalDateTime.now()
                            .plusHours(8));

            dematAccountRepository.save(account);
            System.out.println(
                    "✅ Demat saved userId: "
                            + userId);

        } catch (Exception e) {
            System.err.println(
                    "❌ Failed to save demat: "
                            + e.getMessage());
        }
    }

    // ==========================================
    // GET TOKEN FROM DATABASE
    // ==========================================

    public String getTokenFromDatabase(
            Long userId) {
        try {
            Optional<DematAccount> accountOpt =
                    dematAccountRepository
                            .findByUserId(userId);

            if (accountOpt.isEmpty()) return null;

            DematAccount account =
                    accountOpt.get();

            boolean isActive = Boolean.TRUE
                    .equals(account.getIsActive());
            boolean hasToken =
                    account.getAccessToken() != null
                            && !account.getAccessToken()
                            .isEmpty();
            boolean notExpired =
                    account.getTokenExpiresAt()
                            != null
                            && LocalDateTime.now()
                            .isBefore(account
                                    .getTokenExpiresAt());

            if (isActive && hasToken
                    && notExpired) {
                return account.getAccessToken();
            }

            if (isActive
                    && account.getClientId() != null
                    && account.getApiSecret() != null
                    && account.getAccountPassword()
                    != null) {
                return reLoginFromSavedCredentials(
                        account, userId);
            }

            return null;

        } catch (Exception e) {
            System.err.println(
                    "❌ Failed to get token: "
                            + e.getMessage());
            return null;
        }
    }

    // ==========================================
    // RE-LOGIN USING SAVED CREDENTIALS
    // ✅ Notifies + emails on failure
    // ==========================================

    private String reLoginFromSavedCredentials(
            DematAccount account,
            Long userId) {
        try {
            String newTotp =
                    generateTOTPFromSecret(
                            account.getApiSecret());

            Map<String, Object> req =
                    new HashMap<>();
            req.put("clientcode",
                    account.getClientId());
            req.put("password",
                    account.getAccountPassword());
            req.put("totp", newTotp);

            HttpHeaders headers =
                    new HttpHeaders();
            headers.setContentType(
                    MediaType.APPLICATION_JSON);
            headers.set("X-ClientLocalIP",
                    "127.0.0.1");
            headers.set("X-ClientPublicIP",
                    "152.57.200.153");
            headers.set("X-MACAddress",
                    "AA:BB:CC:DD:EE:FF");
            headers.set("X-PrivateKey",
                    account.getApiKey());
            headers.set("Accept",
                    "application/json");
            headers.set("X-UserType", "USER");
            headers.set("X-SourceID", "WEB");

            HttpEntity<Map<String, Object>>
                    entity = new HttpEntity<>(
                    req, headers);

            ResponseEntity<Map> response =
                    restTemplate.exchange(
                            angelOneConfig
                                    .getLoginUrl(),
                            HttpMethod.POST,
                            entity, Map.class);

            if (response.getStatusCode()
                    == HttpStatus.OK
                    && response.getBody()
                    != null) {

                Map<String, Object> body =
                        response.getBody();
                boolean status = Boolean.TRUE
                        .equals(body.get("status"));

                if (status) {
                    @SuppressWarnings("unchecked")
                    Map<String, Object> data =
                            (Map<String, Object>)
                                    body.get("data");
                    if (data != null) {
                        String newToken =
                                (String) data
                                        .get("jwtToken");
                        String newRefresh =
                                (String) data
                                        .get("refreshToken");
                        account.setAccessToken(
                                newToken);
                        account.setRequestToken(
                                newRefresh);
                        account.setTokenExpiresAt(
                                LocalDateTime.now()
                                        .plusHours(8));
                        dematAccountRepository
                                .save(account);
                        System.out.println(
                                "✅ Re-login success"
                                        + " userId: "
                                        + userId);
                        return newToken;
                    }
                }

                String errMsg = (String)
                        response.getBody()
                                .get("message");
                System.err.println(
                        "❌ Re-login failed: "
                                + errMsg);

                account.setStatus(
                        DematAccount.AccountStatus
                                .TOKEN_EXPIRED);
                account.setIsActive(false);
                dematAccountRepository
                        .save(account);

                // ✅ In-app + email notification
                try {
                    notificationService
                            .notifyAngelOneExpired(
                                    userId);
                } catch (Exception ex) {
                    System.err.println(
                            "⚠️ Expiry notif: "
                                    + ex.getMessage());
                }
            }
        } catch (Exception e) {
            System.err.println(
                    "❌ Re-login exception: "
                            + e.getMessage());
            try {
                notificationService
                        .notifyAngelOneExpired(
                                userId);
            } catch (Exception ex) {
                System.err.println(
                        "⚠️ Expiry notif: "
                                + ex.getMessage());
            }
        }
        return null;
    }

    // ==========================================
    // DISCONNECT DEMAT ACCOUNT
    // ✅ Sends disconnected email
    // ==========================================

    public Map<String, Object>
    disconnectDematAccount(Long userId) {
        try {
            dematAccountRepository
                    .findByUserId(userId)
                    .ifPresent(account -> {
                        account.setIsActive(false);
                        account.setAccessToken(null);
                        account.setAccountPassword(
                                null);
                        account.setStatus(
                                DematAccount
                                        .AccountStatus
                                        .DISCONNECTED);
                        dematAccountRepository
                                .save(account);
                    });

            // ✅ Send disconnected email
            try {
                emailService
                        .sendDematDisconnectedAlert(
                                userId);
            } catch (Exception e) {
                System.err.println(
                        "⚠️ Demat disconnect "
                                + "email: "
                                + e.getMessage());
            }

            Map<String, Object> result =
                    new HashMap<>();
            result.put("success", true);
            result.put("message",
                    "Demat account disconnected");
            return result;

        } catch (Exception e) {
            throw new RuntimeException(
                    "Disconnect failed: "
                            + e.getMessage());
        }
    }

    // ==========================================
    // GET DEMAT ACCOUNT INFO
    // ==========================================

    public Map<String, Object>
    getDematAccountInfo(Long userId) {
        return dematAccountRepository
                .findByUserId(userId)
                .map(account -> {
                    Map<String, Object> info =
                            new HashMap<>();
                    info.put("connected", true);
                    info.put("brokerName",
                            account.getBrokerName());
                    info.put("clientId",
                            account.getClientId());
                    info.put("status",
                            account.getStatus()
                                    .toString());
                    info.put("isActive",
                            account.getIsActive());
                    info.put("linkedAt",
                            account.getLinkedAt()
                                    != null
                                    ? account.getLinkedAt()
                                    .toString() : null);
                    info.put("tokenExpiry",
                            account
                                    .getTokenExpiresAt()
                                    != null
                                    ? account
                                    .getTokenExpiresAt()
                                    .toString() : null);
                    boolean tokenValid =
                            account.getAccessToken()
                                    != null
                                    && account
                                    .getTokenExpiresAt()
                                    != null
                                    && LocalDateTime.now()
                                    .isBefore(account
                                            .getTokenExpiresAt());
                    info.put("tokenValid",
                            tokenValid);
                    return info;
                })
                .orElseGet(() -> {
                    Map<String, Object> info =
                            new HashMap<>();
                    info.put("connected", false);
                    info.put("message",
                            "No demat account "
                                    + "linked");
                    return info;
                });
    }

    // ── remaining unchanged methods ──

    public Map<String, Object> refreshToken() {
        try {
            if (refreshToken == null)
                return login();

            Map<String, Object> refreshReq =
                    new HashMap<>();
            refreshReq.put("refreshToken",
                    refreshToken);

            HttpHeaders headers =
                    buildHeaders(jwtToken);
            HttpEntity<Map<String, Object>>
                    entity = new HttpEntity<>(
                    refreshReq, headers);

            ResponseEntity<Map> response =
                    restTemplate.exchange(
                            angelOneConfig
                                    .getRefreshTokenUrl(),
                            HttpMethod.POST,
                            entity, Map.class);

            if (response.getStatusCode()
                    == HttpStatus.OK
                    && response.getBody()
                    != null) {
                @SuppressWarnings("unchecked")
                Map<String, Object> data =
                        (Map<String, Object>)
                                response.getBody()
                                        .get("data");
                if (data != null) {
                    jwtToken = (String) data
                            .get("jwtToken");
                    refreshToken = (String) data
                            .get("refreshToken");
                    tokenExpiry =
                            LocalDateTime.now()
                                    .plusHours(8);
                    Map<String, Object> result =
                            new HashMap<>();
                    result.put("success", true);
                    result.put("jwtToken",
                            jwtToken);
                    return result;
                }
            }
        } catch (Exception e) {
            return login();
        }
        return login();
    }

    public Map<String, Object> logout() {
        try {
            if (jwtToken != null) {
                Map<String, Object> logoutReq =
                        new HashMap<>();
                logoutReq.put("clientcode",
                        angelOneConfig
                                .getClientId());
                HttpHeaders headers =
                        buildHeaders(jwtToken);
                HttpEntity<Map<String, Object>>
                        entity = new HttpEntity<>(
                        logoutReq, headers);
                restTemplate.exchange(
                        angelOneConfig
                                .getLogoutUrl(),
                        HttpMethod.POST,
                        entity, Map.class);
            }
        } catch (Exception e) {
            // ignore
        } finally {
            jwtToken = null;
            refreshToken = null;
            feedToken = null;
            tokenExpiry = null;
        }
        Map<String, Object> result =
                new HashMap<>();
        result.put("success", true);
        result.put("message",
                "Logged out successfully");
        return result;
    }

    public String getValidToken() {
        if (jwtToken == null
                || tokenExpiry == null
                || LocalDateTime.now()
                .isAfter(tokenExpiry)) {
            Map<String, Object> loginResult =
                    login();
            if (!Boolean.TRUE.equals(
                    loginResult.get("success"))) {
                throw new RuntimeException(
                        "Failed to get valid "
                                + "token");
            }
        }
        return jwtToken;
    }

    public HttpHeaders buildHeaders(
            String token) {
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(
                MediaType.APPLICATION_JSON);
        headers.set("X-ClientLocalIP",
                "127.0.0.1");
        headers.set("X-ClientPublicIP",
                "152.57.200.153");
        headers.set("X-MACAddress",
                "AA:BB:CC:DD:EE:FF");
        headers.set("X-PrivateKey",
                angelOneConfig.getApiKey());
        headers.set("Accept", "application/json");
        headers.set("X-UserType", "USER");
        headers.set("X-SourceID", "WEB");
        if (token != null
                && !token.isEmpty()) {
            headers.set("Authorization",
                    "Bearer " + token);
        }
        return headers;
    }

    public String generateTOTP() {
        return generateTOTPFromSecret(
                angelOneConfig.getTotpSecret());
    }

    public String generateTOTPFromSecret(
            String secret) {
        try {
            TimeProvider timeProvider =
                    new SystemTimeProvider();
            CodeGenerator codeGenerator =
                    new DefaultCodeGenerator(
                            HashingAlgorithm.SHA1);
            long currentBucket = Math.floorDiv(
                    timeProvider.getTime(), 30);
            return codeGenerator.generate(
                    secret, currentBucket);
        } catch (Exception e) {
            throw new RuntimeException(
                    "TOTP generation failed: "
                            + e.getMessage());
        }
    }

    public boolean isLoggedIn() {
        return jwtToken != null
                && tokenExpiry != null
                && LocalDateTime.now()
                .isBefore(tokenExpiry);
    }

    public Map<String, Object> getTokenStatus() {
        Map<String, Object> status =
                new HashMap<>();
        status.put("isLoggedIn", isLoggedIn());
        status.put("hasToken", jwtToken != null);
        status.put("tokenExpiry",
                tokenExpiry != null
                        ? tokenExpiry.toString()
                        : null);
        status.put("timeRemaining",
                tokenExpiry != null
                        && LocalDateTime.now()
                        .isBefore(tokenExpiry)
                        ? java.time.Duration
                        .between(LocalDateTime.now(),
                                tokenExpiry)
                        .toMinutes() + " minutes"
                        : "Token expired");
        return status;
    }
}