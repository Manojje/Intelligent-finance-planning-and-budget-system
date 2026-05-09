package com.finance.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class LoginResponse {

    private String token;
    private String type = "Bearer";
    private Long userId;
    private String name;
    private String email;

    // ✅ FIX — added monthlyIncome so it gets
    // stored in localStorage after login and
    // shows correctly on the Profile page
    private Double monthlyIncome;

    public LoginResponse(
            String token,
            Long userId,
            String name,
            String email,
            Double monthlyIncome) {
        this.token         = token;
        this.type          = "Bearer";
        this.userId        = userId;
        this.name          = name;
        this.email         = email;
        this.monthlyIncome = monthlyIncome;
    }
}