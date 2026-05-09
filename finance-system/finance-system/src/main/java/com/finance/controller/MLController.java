package com.finance.controller;

import com.finance.service.MLIntegrationService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/ml")
@RequiredArgsConstructor
@CrossOrigin(origins = {"http://localhost:3000", "http://localhost:5173"})
public class MLController {

    private final MLIntegrationService mlIntegrationService;

    // ==========================================
    // PREDICT NEXT MONTH EXPENSES
    // GET /api/ml/predict-expense/{userId}
    // ==========================================

    @GetMapping("/predict-expense/{userId}")
    public ResponseEntity<?> predictExpense(
            @PathVariable Long userId) {
        try {
            Map<String, Object> prediction = mlIntegrationService
                    .predictNextMonthExpenses(userId);

            return ResponseEntity.ok(prediction);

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
