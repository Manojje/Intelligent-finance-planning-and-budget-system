package com.finance.controller;

import com.finance.dto.LoginRequest;
import com.finance.dto.LoginResponse;
import com.finance.dto.RegisterRequest;
import com.finance.model.User;
import com.finance.service.AuthService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
@CrossOrigin(origins = {
        "http://localhost:3000",
        "http://localhost:5173"
})
public class AuthController {

    private final AuthService authService;

    // ==========================================
    // REGISTER
    // POST /api/register
    // ==========================================

    @PostMapping("/register")
    public ResponseEntity<?> register(
            @Valid @RequestBody
            RegisterRequest request) {
        try {
            User user =
                    authService.register(request);

            Map<String, Object> response =
                    new HashMap<>();
            response.put("success", true);
            response.put("message",
                    "User registered successfully");
            response.put("userId", user.getId());
            response.put("name", user.getName());
            response.put("email", user.getEmail());

            return ResponseEntity
                    .status(HttpStatus.CREATED)
                    .body(response);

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
    // LOGIN
    // POST /api/login
    // ✅ Uses HttpServletRequest to capture
    // IP + User-Agent for login alert email.
    // Wrapped in try/catch so a bad password
    // returns 401, not 500.
    // ==========================================

    @PostMapping("/login")
    public ResponseEntity<?> login(
            @Valid @RequestBody
            LoginRequest request,
            HttpServletRequest httpRequest) {
        try {
            // Extract IP address
            String ip = httpRequest
                    .getHeader("X-Forwarded-For");
            if (ip == null || ip.isEmpty()) {
                ip = httpRequest.getRemoteAddr();
            }

            // Extract + shorten User-Agent
            String userAgent = httpRequest
                    .getHeader("User-Agent");
            if (userAgent != null
                    && userAgent.length() > 80) {
                userAgent = userAgent
                        .substring(0, 80) + "...";
            }

            LoginResponse response =
                    authService.login(
                            request,
                            ip,
                            userAgent);

            return ResponseEntity
                    .status(HttpStatus.OK)
                    .body(response);

        } catch (RuntimeException e) {
            Map<String, Object> error =
                    new HashMap<>();
            error.put("success", false);
            error.put("message", e.getMessage());
            return ResponseEntity
                    .status(HttpStatus.UNAUTHORIZED)
                    .body(error);
        }
    }

    // ==========================================
    // TEST
    // GET /api/test
    // ==========================================

    @GetMapping("/test")
    public ResponseEntity<?> test() {
        Map<String, Object> response =
                new HashMap<>();
        response.put("success", true);
        response.put("message",
                "Financial Planning API "
                        + "is running!");
        response.put("version", "1.0.0");
        return ResponseEntity.ok(response);
    }
}