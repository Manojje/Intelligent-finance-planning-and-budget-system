package com.finance.service;

import com.finance.model.Expense;
import com.finance.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import org.springframework.http.*;

import java.time.LocalDate;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class MLIntegrationService {

    private final ExpenseService expenseService;
    private final IncomeService incomeService;
    private final UserRepository userRepository;

    @Value("${ml.api.base-url}")
    private String mlApiBaseUrl;

    // ==========================================
    // PREDICT NEXT MONTH EXPENSES
    // ==========================================

    public Map<String, Object> predictNextMonthExpenses(Long userId) {

        // Verify user exists
        userRepository.findById(userId)
                .orElseThrow(() ->
                        new RuntimeException(
                                "User not found with id: " + userId));

        // Get last 6 months of expenses for ML input
        List<Expense> recentExpenses = expenseService
                .getRecentExpenses(userId, 6);

        // Build ML request payload
        Map<String, Object> mlRequest = buildMLRequestPayload(
                userId, recentExpenses);

        // Call Flask ML API
        try {
            RestTemplate restTemplate = new RestTemplate();

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);

            HttpEntity<Map<String, Object>> requestEntity =
                    new HttpEntity<>(mlRequest, headers);

            String url = mlApiBaseUrl + "/predict/expenses";

            ResponseEntity<Map> response = restTemplate.exchange(
                    url,
                    HttpMethod.POST,
                    requestEntity,
                    Map.class
            );

            if (response.getStatusCode() == HttpStatus.OK
                    && response.getBody() != null) {
                return enrichMLResponse(userId, response.getBody());
            }

        } catch (Exception e) {
            // If ML API is unavailable, return rule-based prediction
            return fallbackPrediction(userId, recentExpenses);
        }

        return fallbackPrediction(userId, recentExpenses);
    }

    // ==========================================
    // BUILD ML REQUEST PAYLOAD
    // ==========================================

    private Map<String, Object> buildMLRequestPayload(
            Long userId, List<Expense> expenses) {

        Map<String, Object> payload = new HashMap<>();

        // User ID
        payload.put("userId", userId);

        // Current month and year
        LocalDate now = LocalDate.now();
        payload.put("currentMonth", now.getMonthValue());
        payload.put("currentYear", now.getYear());

        // Current monthly income
        double monthlyIncome = incomeService
                .getCurrentMonthIncome(userId);
        payload.put("monthlyIncome", monthlyIncome);

        // Expense history (last 6 months)
        List<Map<String, Object>> expenseHistory = expenses.stream()
                .map(expense -> {
                    Map<String, Object> expMap = new HashMap<>();
                    expMap.put("amount", expense.getAmount());
                    expMap.put("category", expense.getCategory());
                    expMap.put("date", expense.getDate().toString());
                    expMap.put("description", expense.getDescription());
                    return expMap;
                })
                .collect(Collectors.toList());

        payload.put("expenseHistory", expenseHistory);

        // Category-wise spending summary
        Map<String, Double> categoryTotals = expenseService
                .getExpensesByCategory(userId);
        payload.put("categoryTotals", categoryTotals);

        return payload;
    }

    // ==========================================
    // ENRICH ML RESPONSE
    // ==========================================

    @SuppressWarnings("unchecked")
    private Map<String, Object> enrichMLResponse(
            Long userId, Map mlResponse) {

        Map<String, Object> enriched = new HashMap<>(mlResponse);

        // Add current month actual for comparison
        double currentMonthExpenses = expenseService
                .getCurrentMonthExpenses(userId);
        enriched.put("currentMonthActual", currentMonthExpenses);
        enriched.put("userId", userId);
        enriched.put("source", "ML_MODEL");
        enriched.put("generatedAt", LocalDate.now().toString());

        return enriched;
    }

    // ==========================================
    // FALLBACK RULE-BASED PREDICTION
    // ==========================================

    private Map<String, Object> fallbackPrediction(
            Long userId, List<Expense> recentExpenses) {

        Map<String, Object> response = new HashMap<>();

        // Calculate average monthly expense from recent data
        double totalRecentExpenses = recentExpenses.stream()
                .mapToDouble(Expense::getAmount)
                .sum();

        // Average over 6 months
        double avgMonthlyExpense = recentExpenses.isEmpty()
                ? 0.0 : totalRecentExpenses / 6;

        // Category-wise prediction (average per category)
        Map<String, Double> categoryTotals = expenseService
                .getExpensesByCategory(userId);

        Map<String, Double> predictedByCategory = new HashMap<>();
        categoryTotals.forEach((category, total) ->
                predictedByCategory.put(category,
                        Math.round((total / 6) * 100.0) / 100.0));

        // Trend analysis (simple: compare last month vs avg)
        double lastMonthExpenses = expenseService
                .getMonthlyExpenses(
                        userId,
                        LocalDate.now().minusMonths(1).getMonthValue(),
                        LocalDate.now().minusMonths(1).getYear());

        double trendPercentage = avgMonthlyExpense > 0
                ? ((lastMonthExpenses - avgMonthlyExpense)
                / avgMonthlyExpense) * 100 : 0;

        String trendDirection = trendPercentage > 5
                ? "INCREASING"
                : trendPercentage < -5
                ? "DECREASING"
                : "STABLE";

        // Build recommendations based on spending
        List<String> recommendations = buildRecommendations(
                userId, avgMonthlyExpense, categoryTotals);

        response.put("userId", userId);
        response.put("predictedTotalExpense",
                Math.round(avgMonthlyExpense * 100.0) / 100.0);
        response.put("predictedByCategory", predictedByCategory);
        response.put("trendDirection", trendDirection);
        response.put("trendPercentage",
                Math.round(trendPercentage * 100.0) / 100.0);
        response.put("recommendations", recommendations);
        response.put("source", "RULE_BASED_FALLBACK");
        response.put("generatedAt", LocalDate.now().toString());
        response.put("message",
                "ML API unavailable. Using rule-based prediction.");

        return response;
    }

    // ==========================================
    // BUILD SMART RECOMMENDATIONS
    // ==========================================

    private List<String> buildRecommendations(
            Long userId,
            double avgMonthlyExpense,
            Map<String, Double> categoryTotals) {

        List<String> recommendations = new java.util.ArrayList<>();

        double monthlyIncome = incomeService
                .getCurrentMonthIncome(userId);

        // Savings recommendation
        double savingsRate = monthlyIncome > 0
                ? ((monthlyIncome - avgMonthlyExpense)
                / monthlyIncome) * 100 : 0;

        if (savingsRate < 20) {
            recommendations.add(
                    "Increase your savings rate to at least 20% "
                            + "of your monthly income.");
        }

        // Category-specific recommendations
        categoryTotals.forEach((category, total) -> {
            double monthlyAvg = total / 6;
            double percentage = monthlyIncome > 0
                    ? (monthlyAvg / monthlyIncome) * 100 : 0;

            if (category.equalsIgnoreCase("Food")
                    && percentage > 15) {
                recommendations.add(
                        "Food expenses are above 15% of income. "
                                + "Consider meal planning to reduce costs.");
            }
            if (category.equalsIgnoreCase("Entertainment")
                    && percentage > 10) {
                recommendations.add(
                        "Entertainment spending exceeds 10% of income. "
                                + "Consider free or low-cost alternatives.");
            }
            if (category.equalsIgnoreCase("Shopping")
                    && percentage > 20) {
                recommendations.add(
                        "Shopping expenses are high. "
                                + "Try the 24-hour rule before making purchases.");
            }
        });

        // Emergency fund recommendation
        if (recommendations.isEmpty()) {
            recommendations.add(
                    "Your spending is well-balanced. "
                            + "Focus on building your emergency fund "
                            + "to cover 6 months of expenses.");
        }

        return recommendations;
    }

}