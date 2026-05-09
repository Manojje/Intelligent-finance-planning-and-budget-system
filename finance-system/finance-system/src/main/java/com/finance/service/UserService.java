package com.finance.service;

import com.finance.model.User;
import com.finance.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password
        .PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation
        .Transactional;

import java.util.HashMap;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    // ✅ NEW
    private final EmailService emailService;

    // ==========================================
    // GET PROFILE
    // ==========================================

    public Map<String, Object> getProfile(
            Long userId) {

        User user = findUser(userId);

        Map<String, Object> profile =
                new HashMap<>();
        profile.put("userId", user.getId());
        profile.put("name", user.getName());
        profile.put("email", user.getEmail());
        profile.put("monthlyIncome",
                user.getMonthlyIncome());
        profile.put("createdAt",
                user.getCreatedAt() != null
                        ? user.getCreatedAt()
                        .toString() : null);
        return profile;
    }

    // ==========================================
    // UPDATE PROFILE
    // ==========================================

    @Transactional
    public Map<String, Object> updateProfile(
            Long userId,
            String name,
            String email,
            Double monthlyIncome) {

        if (name == null || name.isBlank()) {
            throw new RuntimeException(
                    "Name is required");
        }
        if (email == null || email.isBlank()) {
            throw new RuntimeException(
                    "Email is required");
        }

        User user = findUser(userId);

        userRepository.findByEmail(email)
                .ifPresent(existing -> {
                    if (!existing.getId()
                            .equals(userId)) {
                        throw new RuntimeException(
                                "Email already in "
                                        + "use");
                    }
                });

        user.setName(name.trim());
        user.setEmail(
                email.trim().toLowerCase());
        user.setMonthlyIncome(
                monthlyIncome != null
                        ? monthlyIncome : 0.0);

        User saved = userRepository.save(user);

        Map<String, Object> result =
                new HashMap<>();
        result.put("success", true);
        result.put("message",
                "Profile updated successfully");
        result.put("userId", saved.getId());
        result.put("name", saved.getName());
        result.put("email", saved.getEmail());
        result.put("monthlyIncome",
                saved.getMonthlyIncome());
        return result;
    }

    // ==========================================
    // CHANGE PASSWORD
    // ✅ Sends password-changed email
    // ==========================================

    @Transactional
    public void changePassword(
            Long userId,
            String currentPassword,
            String newPassword) {

        if (currentPassword == null
                || currentPassword.isBlank()) {
            throw new RuntimeException(
                    "Current password is required");
        }
        if (newPassword == null
                || newPassword.isBlank()) {
            throw new RuntimeException(
                    "New password is required");
        }
        if (newPassword.length() < 6) {
            throw new RuntimeException(
                    "New password must be at "
                            + "least 6 characters");
        }

        User user = userRepository
                .findById(userId)
                .orElseThrow(() ->
                        new RuntimeException(
                                "User not found: "
                                        + userId));

        boolean matches =
                passwordEncoder.matches(
                        currentPassword,
                        user.getPassword());

        if (!matches) {
            throw new RuntimeException(
                    "Current password is incorrect");
        }

        user.setPassword(
                passwordEncoder.encode(
                        newPassword));
        userRepository.save(user);

        System.out.println(
                "✅ Password changed for "
                        + "userId: " + userId);

        // ✅ Send password-changed alert async
        try {
            emailService
                    .sendPasswordChangedAlert(
                            userId);
        } catch (Exception e) {
            System.err.println(
                    "⚠️ Password email: "
                            + e.getMessage());
        }
    }

    // ==========================================
    // DELETE ACCOUNT
    // ==========================================

    @Transactional
    public void deleteAccount(Long userId) {
        User user = findUser(userId);
        userRepository.delete(user);
        System.out.println(
                "✅ Account deleted for "
                        + "userId: " + userId);
    }

    // ==========================================
    // FIND USER HELPER
    // ==========================================

    private User findUser(Long userId) {
        return userRepository
                .findById(userId)
                .orElseThrow(() ->
                        new RuntimeException(
                                "User not found: "
                                        + userId));
    }
}