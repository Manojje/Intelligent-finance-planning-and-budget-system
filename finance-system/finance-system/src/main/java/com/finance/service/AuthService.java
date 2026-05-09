package com.finance.service;

import com.finance.config.JwtUtil;
import com.finance.dto.LoginRequest;
import com.finance.dto.LoginResponse;
import com.finance.dto.RegisterRequest;
import com.finance.model.User;
import com.finance.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication
        .AuthenticationManager;
import org.springframework.security.authentication
        .BadCredentialsException;
import org.springframework.security.authentication
        .UsernamePasswordAuthenticationToken;
import org.springframework.security.core.userdetails
        .UserDetails;
import org.springframework.security.core.userdetails
        .UserDetailsService;
import org.springframework.security.crypto.password
        .PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;
    private final AuthenticationManager
            authenticationManager;
    private final UserDetailsService
            userDetailsService;
    // ✅ NEW
    private final EmailService emailService;

    // ==========================================
    // REGISTER
    // ==========================================

    public User register(
            RegisterRequest request) {

        if (userRepository.existsByEmail(
                request.getEmail())) {
            throw new RuntimeException(
                    "Email already registered: "
                            + request.getEmail());
        }

        User user = new User();
        user.setName(request.getName());
        user.setEmail(request.getEmail());
        user.setPassword(
                passwordEncoder.encode(
                        request.getPassword()));
        user.setMonthlyIncome(
                request.getMonthlyIncome());

        return userRepository.save(user);
    }

    // ==========================================
    // LOGIN
    // ✅ Sends login alert email after success
    // ==========================================

    public LoginResponse login(
            LoginRequest request) {
        return login(request, null, null);
    }

    // ✅ Overload used by controller to pass
    // IP and User-Agent from HttpServletRequest
    public LoginResponse login(
            LoginRequest request,
            String ipAddress,
            String userAgent) {

        try {
            authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(
                            request.getEmail(),
                            request.getPassword()));
        } catch (BadCredentialsException e) {
            throw new RuntimeException(
                    "Invalid email or password");
        }

        UserDetails userDetails =
                userDetailsService
                        .loadUserByUsername(
                                request.getEmail());

        User user = userRepository
                .findByEmail(request.getEmail())
                .orElseThrow(() ->
                        new RuntimeException(
                                "User not found"));

        Map<String, Object> extraClaims =
                new HashMap<>();
        extraClaims.put("userId", user.getId());
        extraClaims.put("name", user.getName());

        String token = jwtUtil.generateToken(
                extraClaims, userDetails);

        // ✅ Send login alert email async
        try {
            emailService.sendLoginAlert(
                    user.getId(),
                    ipAddress,
                    userAgent);
        } catch (Exception e) {
            System.err.println(
                    "⚠️ Login alert email: "
                            + e.getMessage());
        }

        return new LoginResponse(
                token,
                user.getId(),
                user.getName(),
                user.getEmail(),
                user.getMonthlyIncome());
    }
}