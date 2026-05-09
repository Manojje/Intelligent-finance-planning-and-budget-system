package com.finance.service;

import com.finance.model.User;
import com.finance.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.HashMap;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class AnalyticsService {

    private final UserRepository userRepository;
    private final IncomeService incomeService;
    private final ExpenseService expenseService;
    private final GoalService goalService;

    // ==========================================
    // FINANCIAL HEALTH SCORE
    // ==========================================

    public Map<String, Object> getFinancialHealthScore(Long userId) {

        // Fetch user
        User user = userRepository.findById(userId)
                .orElseThrow(() ->
                        new RuntimeException(
                                "User not found with id: " + userId));

        double score = 0.0;
        Map<String, Object> response = new HashMap<>();
        Map<String, Object> breakdown = new HashMap<>();

        // --- Component 1: Savings Rate (30 points) ---
        double monthlyIncome = incomeService
                .getCurrentMonthIncome(userId);
        double monthlyExpenses = expenseService
                .getCurrentMonthExpenses(userId);
        double monthlySavings = monthlyIncome - monthlyExpenses;

        double savingsRate = monthlyIncome > 0
                ? (monthlySavings / monthlyIncome) * 100 : 0;

        double savingsScore = 0;
        if (savingsRate >= 20) savingsScore = 30;
        else if (savingsRate >= 10) savingsScore = 20;
        else if (savingsRate >= 5) savingsScore = 10;

        score += savingsScore;
        breakdown.put("savingsScore", savingsScore);
        breakdown.put("savingsRate",
                Math.round(savingsRate * 100.0) / 100.0);

        // --- Component 2: Budget Adherence (25 points) ---
        double income = user.getMonthlyIncome() != null
                ? user.getMonthlyIncome() : monthlyIncome;
        double needsBudget = income * 0.50;
        double budgetScore = 0;

        if (monthlyExpenses <= needsBudget) budgetScore = 25;
        else if (monthlyExpenses <= income) budgetScore = 15;
        else if (monthlyExpenses <= income * 1.1) budgetScore = 5;

        score += budgetScore;
        breakdown.put("budgetScore", budgetScore);

        // --- Component 3: Emergency Fund (25 points) ---
        double emergencyFundScore = getEmergencyFundScore(
                userId, monthlyExpenses);
        score += emergencyFundScore;
        breakdown.put("emergencyFundScore", emergencyFundScore);

        // --- Component 4: Goal Progress (20 points) ---
        double goalCompletionRate = goalService
                .getGoalCompletionRate(userId);
        double goalScore = 0;

        if (goalCompletionRate >= 75) goalScore = 20;
        else if (goalCompletionRate >= 50) goalScore = 15;
        else if (goalCompletionRate >= 25) goalScore = 10;
        else if (goalCompletionRate > 0) goalScore = 5;

        score += goalScore;
        breakdown.put("goalScore", goalScore);
        breakdown.put("goalCompletionRate",
                Math.round(goalCompletionRate * 100.0) / 100.0);

        // --- Final Score ---
        String healthStatus = getHealthStatus(score);

        response.put("userId", userId);
        response.put("userName", user.getName());
        response.put("healthScore", Math.round(score));
        response.put("healthStatus", healthStatus);
        response.put("breakdown", breakdown);
        response.put("monthlyIncome", monthlyIncome);
        response.put("monthlyExpenses", monthlyExpenses);
        response.put("monthlySavings", monthlySavings);

        return response;
    }

    // ==========================================
    // EMERGENCY FUND INDICATOR
    // ==========================================

    public Map<String, Object> getEmergencyFundIndicator(Long userId) {

        Map<String, Object> response = new HashMap<>();

        double monthlyExpenses = expenseService
                .getCurrentMonthExpenses(userId);

        // Recommended: 6 months of expenses
        double recommendedFund = monthlyExpenses * 6;

        // Calculate total savings (income - expenses all time)
        double totalIncome = incomeService.getTotalIncome(userId);
        double totalExpenses = expenseService.getTotalExpenses(userId);
        double currentSavings = totalIncome - totalExpenses;
        currentSavings = Math.max(currentSavings, 0);

        // Calculate coverage months
        double coverageMonths = monthlyExpenses > 0
                ? currentSavings / monthlyExpenses : 0;

        // Safety status
        String safetyStatus;
        String safetyColor;
        if (coverageMonths >= 6) {
            safetyStatus = "SAFE";
            safetyColor = "GREEN";
        } else if (coverageMonths >= 3) {
            safetyStatus = "MODERATE";
            safetyColor = "YELLOW";
        } else {
            safetyStatus = "AT RISK";
            safetyColor = "RED";
        }

        double shortfall = Math.max(
                recommendedFund - currentSavings, 0);

        response.put("userId", userId);
        response.put("currentSavings",
                Math.round(currentSavings * 100.0) / 100.0);
        response.put("recommendedFund",
                Math.round(recommendedFund * 100.0) / 100.0);
        response.put("coverageMonths",
                Math.round(coverageMonths * 100.0) / 100.0);
        response.put("shortfall",
                Math.round(shortfall * 100.0) / 100.0);
        response.put("safetyStatus", safetyStatus);
        response.put("safetyColor", safetyColor);
        response.put("monthlyExpenses",
                Math.round(monthlyExpenses * 100.0) / 100.0);

        return response;
    }

    // ==========================================
    // SMART BUDGET (50/30/20 RULE)
    // ==========================================

    public Map<String, Object> getSmartBudget(Long userId) {

        User user = userRepository.findById(userId)
                .orElseThrow(() ->
                        new RuntimeException(
                                "User not found with id: " + userId));

        double monthlyIncome = user.getMonthlyIncome() != null
                ? user.getMonthlyIncome()
                : incomeService.getCurrentMonthIncome(userId);

        // 50/30/20 Rule calculation
        double needsAllocation    = monthlyIncome * 0.50;
        double wantsAllocation    = monthlyIncome * 0.30;
        double savingsAllocation  = monthlyIncome * 0.20;

        // Actual spending this month
        double currentExpenses = expenseService
                .getCurrentMonthExpenses(userId);
        Map<String, Double> categoryExpenses = expenseService
                .getExpensesByCategory(userId);

        // Monthly goal contribution
        double goalContribution = goalService
                .getTotalMonthlyContribution(userId);

        // Adjusted savings after goals
        double adjustedSavings = savingsAllocation - goalContribution;

        Map<String, Object> response = new HashMap<>();
        Map<String, Object> allocations = new HashMap<>();
        Map<String, Object> actual = new HashMap<>();
        Map<String, Object> status = new HashMap<>();

        // Allocations
        allocations.put("needs", Math.round(needsAllocation * 100.0) / 100.0);
        allocations.put("wants", Math.round(wantsAllocation * 100.0) / 100.0);
        allocations.put("savings", Math.round(savingsAllocation * 100.0) / 100.0);

        // Actual spending
        actual.put("totalExpenses",
                Math.round(currentExpenses * 100.0) / 100.0);
        actual.put("byCategory", categoryExpenses);
        actual.put("goalContribution",
                Math.round(goalContribution * 100.0) / 100.0);
        actual.put("adjustedSavings",
                Math.round(adjustedSavings * 100.0) / 100.0);

        // Budget status
        status.put("isOverBudget", currentExpenses > monthlyIncome);
        status.put("isNeedsOverBudget",
                currentExpenses > needsAllocation);
        status.put("remainingBudget",
                Math.round((monthlyIncome - currentExpenses)
                        * 100.0) / 100.0);

        response.put("userId", userId);
        response.put("monthlyIncome",
                Math.round(monthlyIncome * 100.0) / 100.0);
        response.put("rule", "50/30/20");
        response.put("allocations", allocations);
        response.put("actual", actual);
        response.put("status", status);

        return response;
    }

    // ==========================================
    // SAVINGS RATE
    // ==========================================

    public Map<String, Object> getSavingsRate(Long userId) {

        Map<String, Object> response = new HashMap<>();

        double monthlyIncome = incomeService
                .getCurrentMonthIncome(userId);
        double monthlyExpenses = expenseService
                .getCurrentMonthExpenses(userId);
        double monthlySavings = monthlyIncome - monthlyExpenses;

        double savingsRate = monthlyIncome > 0
                ? (monthlySavings / monthlyIncome) * 100 : 0;

        // Savings rating
        String savingsRating;
        if (savingsRate >= 20) savingsRating = "EXCELLENT";
        else if (savingsRate >= 15) savingsRating = "GOOD";
        else if (savingsRate >= 10) savingsRating = "AVERAGE";
        else if (savingsRate >= 5)  savingsRating = "BELOW AVERAGE";
        else savingsRating = "POOR";

        // Year to date savings
        LocalDate now = LocalDate.now();
        LocalDate startOfYear = LocalDate.of(now.getYear(), 1, 1);
        double ytdIncome = incomeService.getIncomeByDateRange(
                userId, startOfYear, now);
        double ytdExpenses = expenseService.getExpensesByDateRange(
                userId, startOfYear, now);
        double ytdSavings = ytdIncome - ytdExpenses;

        response.put("userId", userId);
        response.put("monthlyIncome",
                Math.round(monthlyIncome * 100.0) / 100.0);
        response.put("monthlyExpenses",
                Math.round(monthlyExpenses * 100.0) / 100.0);
        response.put("monthlySavings",
                Math.round(monthlySavings * 100.0) / 100.0);
        response.put("savingsRate",
                Math.round(savingsRate * 100.0) / 100.0);
        response.put("savingsRating", savingsRating);
        response.put("ytdSavings",
                Math.round(ytdSavings * 100.0) / 100.0);
        response.put("recommendedRate", 20.0);

        return response;
    }

    // ==========================================
    // PRIVATE HELPERS
    // ==========================================

    private double getEmergencyFundScore(Long userId,
                                         double monthlyExpenses) {
        double totalIncome = incomeService.getTotalIncome(userId);
        double totalExpenses = expenseService.getTotalExpenses(userId);
        double savings = Math.max(totalIncome - totalExpenses, 0);
        double coverageMonths = monthlyExpenses > 0
                ? savings / monthlyExpenses : 0;

        if (coverageMonths >= 6) return 25;
        if (coverageMonths >= 3) return 15;
        if (coverageMonths >= 1) return 5;
        return 0;
    }

    private String getHealthStatus(double score) {
        if (score >= 80) return "EXCELLENT";
        if (score >= 60) return "GOOD";
        if (score >= 40) return "FAIR";
        if (score >= 20) return "POOR";
        return "CRITICAL";
    }

}