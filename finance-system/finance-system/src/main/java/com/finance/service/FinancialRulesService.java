package com.finance.service;

import com.finance.model.User;
import com.finance.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class FinancialRulesService {

    private final UserRepository userRepository;
    private final IncomeService incomeService;
    private final ExpenseService expenseService;

    // ==========================================
    // RULE 1 — 50/30/20 RULE (Already exists)
    // Needs = 50%, Wants = 30%, Savings = 20%
    // ==========================================

    public Map<String, Object> getFiftyThirtyTwenty(
            Long userId) {

        double income = incomeService
                .getCurrentMonthIncome(userId);
        double expenses = expenseService
                .getCurrentMonthExpenses(userId);
        double savings = income - expenses;

        Map<String, Object> result = new HashMap<>();
        result.put("rule", "50/30/20");
        result.put("monthlyIncome", income);
        result.put("needsLimit",
                Math.round(income * 0.50 * 100.0) / 100.0);
        result.put("wantsLimit",
                Math.round(income * 0.30 * 100.0) / 100.0);
        result.put("savingsLimit",
                Math.round(income * 0.20 * 100.0) / 100.0);
        result.put("actualExpenses", expenses);
        result.put("actualSavings", savings);
        result.put("status",
                expenses <= income * 0.80
                        ? "ON_TRACK" : "OVER_BUDGET");
        result.put("description",
                "Budget your income: 50% Needs, "
                        + "30% Wants, 20% Savings/Goals");
        return result;
    }

    // ==========================================
    // RULE 2 — 4% RULE
    // Withdraw 4% of savings per year in retirement
    // ==========================================

    public Map<String, Object> getFourPercentRule(
            Long userId) {

        double totalIncome = incomeService
                .getTotalIncome(userId);
        double totalExpenses = expenseService
                .getTotalExpenses(userId);
        double totalSavings = Math.max(
                totalIncome - totalExpenses, 0);

        // 4% annual withdrawal
        double annualWithdrawal = totalSavings * 0.04;
        double monthlyWithdrawal = annualWithdrawal / 12;

        // How much corpus needed for desired retirement
        double monthlyExpenses = expenseService
                .getCurrentMonthExpenses(userId);
        double annualExpenses = monthlyExpenses * 12;
        double requiredCorpus = annualExpenses / 0.04;

        String status;
        if (totalSavings >= requiredCorpus) {
            status = "RETIREMENT_READY";
        } else if (totalSavings >= requiredCorpus * 0.5) {
            status = "ON_TRACK";
        } else {
            status = "NEEDS_MORE_SAVINGS";
        }

        double shortfall = Math.max(
                requiredCorpus - totalSavings, 0);

        Map<String, Object> result = new HashMap<>();
        result.put("rule", "4% Rule");
        result.put("totalSavings",
                Math.round(totalSavings * 100.0) / 100.0);
        result.put("annualWithdrawal",
                Math.round(annualWithdrawal * 100.0) / 100.0);
        result.put("monthlyWithdrawal",
                Math.round(monthlyWithdrawal * 100.0) / 100.0);
        result.put("requiredCorpus",
                Math.round(requiredCorpus * 100.0) / 100.0);
        result.put("shortfall",
                Math.round(shortfall * 100.0) / 100.0);
        result.put("status", status);
        result.put("description",
                "You can withdraw 4% of your savings "
                        + "each year during retirement without "
                        + "running out of money.");
        result.put("example",
                "₹" + Math.round(totalSavings)
                        + " × 0.04 = ₹"
                        + Math.round(annualWithdrawal)
                        + " per year = ₹"
                        + Math.round(monthlyWithdrawal)
                        + " per month");
        return result;
    }

    // ==========================================
    // RULE 3 — 3x-6x EMERGENCY FUND RULE
    // Save 3-6 months of living expenses
    // ==========================================

    public Map<String, Object> getEmergencyFundRule(
            Long userId) {

        double monthlyExpenses = expenseService
                .getCurrentMonthExpenses(userId);
        double totalIncome = incomeService
                .getTotalIncome(userId);
        double totalExpenses = expenseService
                .getTotalExpenses(userId);
        double currentSavings = Math.max(
                totalIncome - totalExpenses, 0);

        double minRequired = monthlyExpenses * 3;
        double maxRequired = monthlyExpenses * 6;
        double coverageMonths = monthlyExpenses > 0
                ? currentSavings / monthlyExpenses : 0;

        String status;
        String recommendation;
        if (coverageMonths >= 6) {
            status = "FULLY_FUNDED";
            recommendation =
                    "Emergency fund is complete. "
                            + "Redirect surplus to investments.";
        } else if (coverageMonths >= 3) {
            status = "PARTIALLY_FUNDED";
            recommendation =
                    "Good progress! Save ₹"
                            + Math.round(maxRequired
                            - currentSavings)
                            + " more to reach 6 months.";
        } else {
            status = "UNDERFUNDED";
            recommendation =
                    "Priority: Build emergency fund. "
                            + "Save ₹"
                            + Math.round(minRequired
                            - currentSavings)
                            + " to reach minimum 3 months.";
        }

        Map<String, Object> result = new HashMap<>();
        result.put("rule", "3x-6x Emergency Fund");
        result.put("monthlyExpenses",
                Math.round(monthlyExpenses * 100.0) / 100.0);
        result.put("currentSavings",
                Math.round(currentSavings * 100.0) / 100.0);
        result.put("minimumRequired",
                Math.round(minRequired * 100.0) / 100.0);
        result.put("maximumRequired",
                Math.round(maxRequired * 100.0) / 100.0);
        result.put("coverageMonths",
                Math.round(coverageMonths * 100.0) / 100.0);
        result.put("shortfallToMin",
                Math.round(Math.max(
                        minRequired - currentSavings, 0)
                        * 100.0) / 100.0);
        result.put("shortfallToMax",
                Math.round(Math.max(
                        maxRequired - currentSavings, 0)
                        * 100.0) / 100.0);
        result.put("status", status);
        result.put("recommendation", recommendation);
        result.put("description",
                "Save 3 to 6 months of living expenses "
                        + "as an emergency fund for job loss, "
                        + "medical bills, or unexpected repairs.");
        return result;
    }

    // ==========================================
    // RULE 4 — 1/3 RENT RULE
    // Rent should not exceed 1/3 of gross income
    // ==========================================

    public Map<String, Object> getRentRule(
            Long userId) {

        double monthlyIncome = incomeService
                .getCurrentMonthIncome(userId);

        // Get rent from expense category
        Map<String, Double> categories = expenseService
                .getExpensesByCategory(userId);
        double monthlyRent = categories
                .getOrDefault("Rent", 0.0);

        double maxAllowedRent = monthlyIncome / 3;
        double rentPercentage = monthlyIncome > 0
                ? (monthlyRent / monthlyIncome) * 100 : 0;

        String status;
        String recommendation;
        if (monthlyRent == 0) {
            status = "NO_RENT_DATA";
            recommendation =
                    "Add rent in your expense category "
                            + "to analyse this rule.";
        } else if (monthlyRent <= maxAllowedRent) {
            status = "COMPLIANT";
            recommendation =
                    "Your rent is within the 1/3 limit. "
                            + "You have ₹"
                            + Math.round(maxAllowedRent
                            - monthlyRent)
                            + " of headroom.";
        } else {
            status = "OVER_LIMIT";
            recommendation =
                    "Your rent exceeds 1/3 of income by ₹"
                            + Math.round(monthlyRent
                            - maxAllowedRent)
                            + ". Consider relocating or "
                            + "increasing income.";
        }

        Map<String, Object> result = new HashMap<>();
        result.put("rule", "1/3 Rent Rule");
        result.put("monthlyIncome",
                Math.round(monthlyIncome * 100.0) / 100.0);
        result.put("currentRent",
                Math.round(monthlyRent * 100.0) / 100.0);
        result.put("maxAllowedRent",
                Math.round(maxAllowedRent * 100.0) / 100.0);
        result.put("rentPercentage",
                Math.round(rentPercentage * 100.0) / 100.0);
        result.put("isCompliant",
                monthlyRent <= maxAllowedRent);
        result.put("status", status);
        result.put("recommendation", recommendation);
        result.put("description",
                "Your rent should not exceed 1/3 of "
                        + "your gross monthly income so you have "
                        + "money left for expenses, savings, "
                        + "and investments.");
        return result;
    }

    // ==========================================
    // RULE 5 — 2x INVESTING RULE
    // For every rupee spent on luxury, invest same
    // ==========================================

    public Map<String, Object> getTwoXInvestingRule(
            Long userId) {

        Map<String, Double> categories = expenseService
                .getExpensesByCategory(userId);

        // Luxury categories
        double entertainmentSpend = categories
                .getOrDefault("Entertainment", 0.0);
        double shoppingSpend = categories
                .getOrDefault("Shopping", 0.0);
        double totalLuxurySpend =
                entertainmentSpend + shoppingSpend;

        double recommendedInvestment = totalLuxurySpend;
        double monthlyIncome = incomeService
                .getCurrentMonthIncome(userId);
        double luxuryPercentage = monthlyIncome > 0
                ? (totalLuxurySpend / monthlyIncome) * 100
                : 0;

        String status;
        if (totalLuxurySpend == 0) {
            status = "NO_LUXURY_SPEND";
        } else if (luxuryPercentage <= 15) {
            status = "BALANCED";
        } else {
            status = "HIGH_LUXURY_SPEND";
        }

        Map<String, Object> result = new HashMap<>();
        result.put("rule", "2x Investing Rule");
        result.put("entertainmentSpend",
                Math.round(entertainmentSpend * 100.0)
                        / 100.0);
        result.put("shoppingSpend",
                Math.round(shoppingSpend * 100.0) / 100.0);
        result.put("totalLuxurySpend",
                Math.round(totalLuxurySpend * 100.0)
                        / 100.0);
        result.put("recommendedInvestment",
                Math.round(recommendedInvestment * 100.0)
                        / 100.0);
        result.put("luxuryPercentageOfIncome",
                Math.round(luxuryPercentage * 100.0)
                        / 100.0);
        result.put("status", status);
        result.put("recommendation",
                totalLuxurySpend > 0
                        ? "You spent ₹"
                        + Math.round(totalLuxurySpend)
                        + " on luxury items. "
                        + "Invest ₹"
                        + Math.round(
                        recommendedInvestment)
                        + " to balance it out."
                        : "Track your shopping and "
                        + "entertainment expenses "
                        + "to apply this rule.");
        result.put("description",
                "For every rupee you spend on a luxury "
                        + "item (shopping, entertainment), "
                        + "invest the same amount.");
        result.put("example",
                "If you buy ₹10,000 shoes, "
                        + "invest ₹10,000 in your "
                        + "investment account.");
        return result;
    }

    // ==========================================
    // RULE 6 — 20/4/10 RULE
    // Car loan: 20% down, 4 yr max, 10% income max
    // ==========================================

    public Map<String, Object> getCarLoanRule(
            Long userId, double carPrice) {

        double monthlyIncome = incomeService
                .getCurrentMonthIncome(userId);

        // 20% minimum down payment
        double minDownPayment = carPrice * 0.20;
        double loanAmount = carPrice - minDownPayment;

        // 4 year max loan (48 months)
        int maxMonths = 48;
        double annualRate = 0.09; // 9% interest
        double monthlyRate = annualRate / 12;

        // EMI calculation
        double emi = loanAmount
                * (monthlyRate
                * Math.pow(1 + monthlyRate,
                maxMonths))
                / (Math.pow(1 + monthlyRate, maxMonths)
                - 1);

        // 10% of gross income max for car expenses
        double maxCarExpense = monthlyIncome * 0.10;
        boolean isAffordable = emi <= maxCarExpense;

        // Max car price you can afford
        double maxAffordableEmi = maxCarExpense;
        double maxLoanAmount = maxAffordableEmi
                * (Math.pow(1 + monthlyRate, maxMonths)
                - 1)
                / (monthlyRate
                * Math.pow(1 + monthlyRate,
                maxMonths));
        double maxAffordableCarPrice =
                maxLoanAmount / 0.80;

        Map<String, Object> result = new HashMap<>();
        result.put("rule", "20/4/10 Rule");
        result.put("carPrice",
                Math.round(carPrice * 100.0) / 100.0);
        result.put("minimumDownPayment",
                Math.round(minDownPayment * 100.0)
                        / 100.0);
        result.put("loanAmount",
                Math.round(loanAmount * 100.0) / 100.0);
        result.put("maxLoanYears", 4);
        result.put("estimatedEMI",
                Math.round(emi * 100.0) / 100.0);
        result.put("maxAllowedCarExpense",
                Math.round(maxCarExpense * 100.0)
                        / 100.0);
        result.put("isAffordable", isAffordable);
        result.put("maxAffordableCarPrice",
                Math.round(maxAffordableCarPrice
                        * 100.0) / 100.0);
        result.put("status",
                isAffordable ? "AFFORDABLE"
                        : "OVER_BUDGET");
        result.put("recommendation",
                isAffordable
                        ? "This car fits within your "
                        + "budget. EMI is ₹"
                        + Math.round(emi)
                        + " vs max allowed ₹"
                        + Math.round(maxCarExpense)
                        : "Car is too expensive. "
                        + "Maximum affordable price "
                        + "is ₹"
                        + Math.round(
                        maxAffordableCarPrice));
        result.put("description",
                "For a car loan: 20% minimum down "
                        + "payment, max 4 years financing, "
                        + "max 10% of gross income toward "
                        + "car expenses.");
        return result;
    }

    // ==========================================
    // RULE 7 — RULE OF 72
    // Years to double = 72 / interest rate
    // ==========================================

    public Map<String, Object> getRuleOf72(
            Long userId, double interestRate) {

        if (interestRate <= 0) {
            interestRate = 10.0; // Default 10%
        }

        double yearsToDouble = 72 / interestRate;

        double totalIncome = incomeService
                .getTotalIncome(userId);
        double totalExpenses = expenseService
                .getTotalExpenses(userId);
        double currentSavings = Math.max(
                totalIncome - totalExpenses, 0);

        double doubledSavings = currentSavings * 2;

        // Different rates comparison
        Map<String, Double> rateComparison =
                new HashMap<>();
        double[] rates = {4.0, 6.0, 8.0, 10.0,
                12.0, 15.0};
        for (double rate : rates) {
            rateComparison.put(
                    rate + "% p.a.",
                    Math.round(72 / rate * 100.0)
                            / 100.0);
        }

        Map<String, Object> result = new HashMap<>();
        result.put("rule", "Rule of 72");
        result.put("interestRate", interestRate);
        result.put("yearsToDouble",
                Math.round(yearsToDouble * 100.0)
                        / 100.0);
        result.put("currentSavings",
                Math.round(currentSavings * 100.0)
                        / 100.0);
        result.put("projectedDoubledAmount",
                Math.round(doubledSavings * 100.0)
                        / 100.0);
        result.put("rateComparison", rateComparison);
        result.put("description",
                "Divide 72 by your investment growth "
                        + "rate to find how many years it "
                        + "takes to double your money.");
        result.put("example",
                "At " + interestRate
                        + "% interest, your investment "
                        + "doubles in " + yearsToDouble
                        + " years.");
        result.put("recommendation",
                "At " + interestRate
                        + "% rate, your ₹"
                        + Math.round(currentSavings)
                        + " will become ₹"
                        + Math.round(doubledSavings)
                        + " in "
                        + Math.round(yearsToDouble)
                        + " years.");
        return result;
    }

    // ==========================================
    // ALL RULES SUMMARY
    // ==========================================

    public Map<String, Object> getAllRules(
            Long userId) {

        User user = userRepository.findById(userId)
                .orElseThrow(() ->
                        new RuntimeException(
                                "User not found: "
                                        + userId));

        Map<String, Object> allRules = new HashMap<>();

        try {
            allRules.put("rule1_50_30_20",
                    getFiftyThirtyTwenty(userId));
        } catch (Exception e) {
            allRules.put("rule1_50_30_20",
                    Map.of("error", e.getMessage()));
        }

        try {
            allRules.put("rule2_4_percent",
                    getFourPercentRule(userId));
        } catch (Exception e) {
            allRules.put("rule2_4_percent",
                    Map.of("error", e.getMessage()));
        }

        try {
            allRules.put("rule3_emergency_fund",
                    getEmergencyFundRule(userId));
        } catch (Exception e) {
            allRules.put("rule3_emergency_fund",
                    Map.of("error", e.getMessage()));
        }

        try {
            allRules.put("rule4_rent",
                    getRentRule(userId));
        } catch (Exception e) {
            allRules.put("rule4_rent",
                    Map.of("error", e.getMessage()));
        }

        try {
            allRules.put("rule5_2x_investing",
                    getTwoXInvestingRule(userId));
        } catch (Exception e) {
            allRules.put("rule5_2x_investing",
                    Map.of("error", e.getMessage()));
        }

        try {
            allRules.put("rule7_rule_of_72",
                    getRuleOf72(userId, 10.0));
        } catch (Exception e) {
            allRules.put("rule7_rule_of_72",
                    Map.of("error", e.getMessage()));
        }

        allRules.put("userId", userId);
        allRules.put("userName", user.getName());
        allRules.put("totalRules", 7);
        allRules.put("note",
                "Rule 6 (20/4/10 Car Loan) requires "
                        + "car price input — "
                        + "use /api/rules/car-loan/{userId}");

        return allRules;
    }
}