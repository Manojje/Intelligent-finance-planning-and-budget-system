package com.finance.controller;

import com.finance.dto.IncomeRequest;
import com.finance.model.Income;
import com.finance.service.IncomeService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/income")
@RequiredArgsConstructor
@CrossOrigin(origins = {
        "http://localhost:3000",
        "http://localhost:5173"
})
public class IncomeController {

    private final IncomeService incomeService;

    // ==========================================
    // ADD INCOME
    // POST /api/income/add
    // ==========================================

    @PostMapping("/add")
    public ResponseEntity<?> addIncome(
            @Valid @RequestBody
            IncomeRequest request) {
        try {
            Income income =
                    incomeService.addIncome(request);

            Map<String, Object> response =
                    new HashMap<>();
            response.put("success", true);
            response.put("message",
                    "Income added successfully");
            response.put("incomeId",
                    income.getId());
            response.put("amount",
                    income.getAmount());
            response.put("source",
                    income.getSource());
            response.put("date",
                    income.getDate().toString());

            return ResponseEntity
                    .status(HttpStatus.CREATED)
                    .body(response);

        } catch (RuntimeException e) {
            return error(e.getMessage(),
                    HttpStatus.BAD_REQUEST);
        }
    }

    // ==========================================
    // GET ALL INCOME BY USER
    // GET /api/income/user/{id}
    // ==========================================

    @GetMapping("/user/{id}")
    public ResponseEntity<?> getIncomeByUser(
            @PathVariable Long id) {
        try {
            List<Income> incomeList =
                    incomeService
                            .getIncomeByUser(id);

            Map<String, Object> response =
                    new HashMap<>();
            response.put("success", true);
            response.put("userId", id);
            response.put("totalRecords",
                    incomeList.size());
            response.put("totalIncome",
                    incomeService.getTotalIncome(id));
            response.put("currentMonthIncome",
                    incomeService
                            .getCurrentMonthIncome(
                                    id));
            response.put("incomeList", incomeList);

            return ResponseEntity.ok(response);

        } catch (RuntimeException e) {
            return error(e.getMessage(),
                    HttpStatus.NOT_FOUND);
        }
    }

    // ==========================================
    // GET MONTHLY INCOME
    // GET /api/income/user/{id}/monthly
    //     ?month=1&year=2024
    // ==========================================

    @GetMapping("/user/{id}/monthly")
    public ResponseEntity<?> getMonthlyIncome(
            @PathVariable Long id,
            @RequestParam int month,
            @RequestParam int year) {
        try {
            Double monthlyIncome =
                    incomeService.getMonthlyIncome(
                            id, month, year);

            Map<String, Object> response =
                    new HashMap<>();
            response.put("success", true);
            response.put("userId", id);
            response.put("month", month);
            response.put("year", year);
            response.put("monthlyIncome",
                    monthlyIncome);

            return ResponseEntity.ok(response);

        } catch (RuntimeException e) {
            return error(e.getMessage(),
                    HttpStatus.BAD_REQUEST);
        }
    }

    // ==========================================
    // UPDATE INCOME
    // PUT /api/income/{id}
    // Body: { userId, amount, source, date }
    // ==========================================

    @PutMapping("/{id}")
    public ResponseEntity<?> updateIncome(
            @PathVariable Long id,
            @RequestBody IncomeRequest request) {
        try {
            Income updated =
                    incomeService.updateIncome(
                            id, request);

            Map<String, Object> response =
                    new HashMap<>();
            response.put("success", true);
            response.put("message",
                    "Income updated successfully");
            response.put("incomeId",
                    updated.getId());
            response.put("amount",
                    updated.getAmount());
            response.put("source",
                    updated.getSource());
            response.put("date",
                    updated.getDate().toString());

            return ResponseEntity.ok(response);

        } catch (RuntimeException e) {
            return error(e.getMessage(),
                    HttpStatus.BAD_REQUEST);
        }
    }

    // ==========================================
    // DELETE INCOME
    // DELETE /api/income/{id}
    // ==========================================

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteIncome(
            @PathVariable Long id) {
        try {
            incomeService.deleteIncome(id);

            Map<String, Object> response =
                    new HashMap<>();
            response.put("success", true);
            response.put("message",
                    "Income deleted successfully");

            return ResponseEntity.ok(response);

        } catch (RuntimeException e) {
            return error(e.getMessage(),
                    HttpStatus.BAD_REQUEST);
        }
    }

    // ==========================================
    // HELPER
    // ==========================================

    private ResponseEntity<Map<String, Object>>
    error(String msg, HttpStatus status) {
        Map<String, Object> err = new HashMap<>();
        err.put("success", false);
        err.put("message", msg);
        return ResponseEntity.status(status)
                .body(err);
    }
}