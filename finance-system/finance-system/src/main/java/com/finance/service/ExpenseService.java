package com.finance.service;

import com.finance.dto.ExpenseRequest;
import com.finance.model.Expense;
import com.finance.model.User;
import com.finance.repository.ExpenseRepository;
import com.finance.repository.UserRepository;
import org.springframework.context.annotation.Lazy;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

// ✅ Removed @RequiredArgsConstructor —
// manual constructor needed for @Lazy
@Service
public class ExpenseService {

    private final ExpenseRepository
            expenseRepository;
    private final UserRepository
            userRepository;
    private final NotificationService
            notificationService;

    public ExpenseService(
            ExpenseRepository expenseRepository,
            UserRepository userRepository,
            @Lazy NotificationService
                    notificationService) {
        this.expenseRepository = expenseRepository;
        this.userRepository = userRepository;
        this.notificationService =
                notificationService;
    }

    // ==========================================
    // ADD EXPENSE
    // ✅ Notifies EXPENSE_ADDED after save
    // ✅ Checks BUDGET_EXCEEDED after save
    // ==========================================

    public Expense addExpense(
            ExpenseRequest request) {

        User user = userRepository
                .findById(request.getUserId())
                .orElseThrow(() ->
                        new RuntimeException(
                                "User not found: "
                                        + request
                                        .getUserId()));

        Expense expense = new Expense();
        expense.setUser(user);
        expense.setAmount(request.getAmount());
        expense.setCategory(request.getCategory());
        expense.setDate(request.getDate());
        expense.setDescription(
                request.getDescription());

        Expense saved =
                expenseRepository.save(expense);

        // ✅ Push expense notification
        try {
            notificationService.notifyExpenseAdded(
                    request.getUserId(),
                    request.getCategory(),
                    request.getAmount());
        } catch (Exception e) {
            System.err.println(
                    "⚠️ Expense notif failed: "
                            + e.getMessage());
        }

        // ✅ Check if budget exceeded
        // (monthly expenses > monthly income)
        try {
            checkBudgetExceeded(
                    request.getUserId(), user);
        } catch (Exception e) {
            System.err.println(
                    "⚠️ Budget check failed: "
                            + e.getMessage());
        }

        return saved;
    }

    // ==========================================
    // CHECK BUDGET EXCEEDED
    // Fires if monthly expenses > monthly income
    // ==========================================

    private void checkBudgetExceeded(
            Long userId, User user) {

        Double monthlyIncome =
                user.getMonthlyIncome();
        if (monthlyIncome == null
                || monthlyIncome <= 0) return;

        LocalDate now = LocalDate.now();
        Double monthlyExpenses =
                expenseRepository
                        .findMonthlyExpensesByUserId(
                                userId,
                                now.getMonthValue(),
                                now.getYear());

        if (monthlyExpenses == null) return;

        if (monthlyExpenses > monthlyIncome) {
            notificationService
                    .notifyBudgetExceeded(
                            userId,
                            monthlyExpenses,
                            monthlyIncome);
        }
    }

    // ==========================================
    // GET ALL EXPENSES BY USER
    // ==========================================

    public List<Expense> getExpensesByUser(
            Long userId) {

        userRepository.findById(userId)
                .orElseThrow(() ->
                        new RuntimeException(
                                "User not found: "
                                        + userId));

        return expenseRepository
                .findByUserIdOrderByDateDesc(userId);
    }

    // ==========================================
    // DELETE EXPENSE
    // ==========================================

    public void deleteExpense(Long expenseId) {
        Expense expense = expenseRepository
                .findById(expenseId)
                .orElseThrow(() ->
                        new RuntimeException(
                                "Expense not found: "
                                        + expenseId));
        expenseRepository.delete(expense);
    }

    // ==========================================
    // GET TOTAL EXPENSES BY USER
    // ==========================================

    public Double getTotalExpenses(Long userId) {
        Double total = expenseRepository
                .findTotalExpensesByUserId(userId);
        return total != null ? total : 0.0;
    }

    // ==========================================
    // GET MONTHLY EXPENSES
    // ==========================================

    public Double getMonthlyExpenses(
            Long userId, int month, int year) {
        Double total = expenseRepository
                .findMonthlyExpensesByUserId(
                        userId, month, year);
        return total != null ? total : 0.0;
    }

    // ==========================================
    // GET CURRENT MONTH EXPENSES
    // ==========================================

    public Double getCurrentMonthExpenses(
            Long userId) {
        LocalDate now = LocalDate.now();
        return getMonthlyExpenses(
                userId,
                now.getMonthValue(),
                now.getYear());
    }

    // ==========================================
    // GET EXPENSES BY CATEGORY
    // ==========================================

    public Map<String, Double>
    getExpensesByCategory(Long userId) {
        List<Object[]> results = expenseRepository
                .findExpensesByCategoryForUser(
                        userId);

        Map<String, Double> categoryMap =
                new HashMap<>();
        for (Object[] row : results) {
            String category = (String) row[0];
            Double amount  = (Double) row[1];
            categoryMap.put(category, amount);
        }
        return categoryMap;
    }

    // ==========================================
    // GET EXPENSES BY DATE RANGE
    // ==========================================

    public Double getExpensesByDateRange(
            Long userId,
            LocalDate startDate,
            LocalDate endDate) {
        Double total = expenseRepository
                .findTotalExpensesByUserIdAndDateRange(
                        userId, startDate, endDate);
        return total != null ? total : 0.0;
    }

    // ==========================================
    // GET RECENT EXPENSES FOR ML
    // ==========================================

    public List<Expense> getRecentExpenses(
            Long userId, int months) {
        LocalDate startDate =
                LocalDate.now().minusMonths(months);
        return expenseRepository
                .findRecentExpensesByUserId(
                        userId, startDate);
    }
}