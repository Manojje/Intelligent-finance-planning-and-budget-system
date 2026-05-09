package com.finance.controller;

import com.finance.dto.ExpenseRequest;
import com.finance.model.Expense;
import com.finance.service.ExpenseService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/expenses")
@RequiredArgsConstructor
@CrossOrigin(origins = {"http://localhost:3000", "http://localhost:5173"})
public class ExpenseController {

    private final ExpenseService expenseService;

    // ==========================================
    // ADD EXPENSE
    // POST /api/expenses/add
    // ==========================================

    @PostMapping("/add")
    public ResponseEntity<?> addExpense(
            @Valid @RequestBody ExpenseRequest request) {
        try {
            Expense expense = expenseService.addExpense(request);

            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message",
                    "Expense added successfully");
            response.put("expenseId", expense.getId());
            response.put("amount", expense.getAmount());
            response.put("category", expense.getCategory());
            response.put("date", expense.getDate().toString());
            response.put("description", expense.getDescription());

            return ResponseEntity
                    .status(HttpStatus.CREATED)
                    .body(response);

        } catch (RuntimeException e) {
            Map<String, Object> error = new HashMap<>();
            error.put("success", false);
            error.put("message", e.getMessage());

            return ResponseEntity
                    .status(HttpStatus.BAD_REQUEST)
                    .body(error);
        }
    }

    // ==========================================
    // GET ALL EXPENSES BY USER
    // GET /api/expenses/user/{id}
    // ==========================================

    @GetMapping("/user/{id}")
    public ResponseEntity<?> getExpensesByUser(
            @PathVariable Long id) {
        try {
            List<Expense> expenseList =
                    expenseService.getExpensesByUser(id);

            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("userId", id);
            response.put("totalRecords", expenseList.size());
            response.put("totalExpenses",
                    expenseService.getTotalExpenses(id));
            response.put("currentMonthExpenses",
                    expenseService.getCurrentMonthExpenses(id));
            response.put("expensesByCategory",
                    expenseService.getExpensesByCategory(id));
            response.put("expenseList", expenseList);

            return ResponseEntity.ok(response);

        } catch (RuntimeException e) {
            Map<String, Object> error = new HashMap<>();
            error.put("success", false);
            error.put("message", e.getMessage());

            return ResponseEntity
                    .status(HttpStatus.NOT_FOUND)
                    .body(error);
        }
    }

    // ==========================================
    // DELETE EXPENSE
    // DELETE /api/expenses/{id}
    // ==========================================

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteExpense(
            @PathVariable Long id) {
        try {
            expenseService.deleteExpense(id);

            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message",
                    "Expense deleted successfully");
            response.put("deletedId", id);

            return ResponseEntity.ok(response);

        } catch (RuntimeException e) {
            Map<String, Object> error = new HashMap<>();
            error.put("success", false);
            error.put("message", e.getMessage());

            return ResponseEntity
                    .status(HttpStatus.NOT_FOUND)
                    .body(error);
        }
    }

    // ==========================================
    // GET EXPENSES BY CATEGORY
    // GET /api/expenses/user/{id}/category
    // ==========================================

    @GetMapping("/user/{id}/category")
    public ResponseEntity<?> getExpensesByCategory(
            @PathVariable Long id) {
        try {
            Map<String, Double> categoryExpenses =
                    expenseService.getExpensesByCategory(id);

            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("userId", id);
            response.put("expensesByCategory", categoryExpenses);

            return ResponseEntity.ok(response);

        } catch (RuntimeException e) {
            Map<String, Object> error = new HashMap<>();
            error.put("success", false);
            error.put("message", e.getMessage());

            return ResponseEntity
                    .status(HttpStatus.BAD_REQUEST)
                    .body(error);
        }
    }

    // ==========================================
    // GET MONTHLY EXPENSES
    // GET /api/expenses/user/{id}/monthly?month=1&year=2024
    // ==========================================

    @GetMapping("/user/{id}/monthly")
    public ResponseEntity<?> getMonthlyExpenses(
            @PathVariable Long id,
            @RequestParam int month,
            @RequestParam int year) {
        try {
            Double monthlyExpenses =
                    expenseService.getMonthlyExpenses(id, month, year);

            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("userId", id);
            response.put("month", month);
            response.put("year", year);
            response.put("monthlyExpenses", monthlyExpenses);

            return ResponseEntity.ok(response);

        } catch (RuntimeException e) {
            Map<String, Object> error = new HashMap<>();
            error.put("success", false);
            error.put("message", e.getMessage());

            return ResponseEntity
                    .status(HttpStatus.BAD_REQUEST)
                    .body(error);
        }
    }

}