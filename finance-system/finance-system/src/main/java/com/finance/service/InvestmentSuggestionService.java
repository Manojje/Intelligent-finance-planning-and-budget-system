package com.finance.service;

import com.finance.model.FinancialGoal;
import com.finance.repository.GoalRepository;
import com.finance.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.*;

@Service
@RequiredArgsConstructor
public class InvestmentSuggestionService {

    private final UserRepository userRepository;
    private final GoalRepository goalRepository;
    private final IncomeService incomeService;
    private final ExpenseService expenseService;

    // ==========================================
    // INVESTMENT OPTIONS DATABASE
    // ==========================================

    private static final Map<String,
            Map<String, Object>> INVESTMENT_OPTIONS =
            new LinkedHashMap<>();

    // ==========================================
    // HELPER TO BUILD INVESTMENT OPTION MAP
    // (Map.of() supports max 10 entries only)
    // ==========================================

    private static Map<String, Object> buildOption(
            String type, double minReturn,
            double maxReturn, String risk,
            int riskScore, String liquidity,
            int minHorizonMonths,
            int maxHorizonMonths,
            int minAmount, boolean taxable,
            String description, String icon,
            String suitableFor) {

        Map<String, Object> map = new HashMap<>();
        map.put("type", type);
        map.put("minReturn", minReturn);
        map.put("maxReturn", maxReturn);
        map.put("risk", risk);
        map.put("riskScore", riskScore);
        map.put("liquidity", liquidity);
        map.put("minHorizonMonths",
                minHorizonMonths);
        map.put("maxHorizonMonths",
                maxHorizonMonths);
        map.put("minAmount", minAmount);
        map.put("taxable", taxable);
        map.put("description", description);
        map.put("icon", icon);
        map.put("suitableFor", suitableFor);
        return map;
    }

    // ==========================================
    // STATIC INITIALIZER — INVESTMENT OPTIONS
    // ==========================================

    static {

        // Fixed Deposit
        INVESTMENT_OPTIONS.put(
                "Fixed Deposit (FD)",
                buildOption(
                        "Fixed Deposit",
                        6.5, 7.5,
                        "VERY_LOW", 1,
                        "LOW",
                        3, 24,
                        1000, true,
                        "Safe government-backed "
                                + "investment. Best for "
                                + "short-term goals under "
                                + "2 years.",
                        "🏦",
                        "Emergency fund, "
                                + "short-term goals"
                ));

        // Recurring Deposit
        INVESTMENT_OPTIONS.put(
                "Recurring Deposit (RD)",
                buildOption(
                        "Recurring Deposit",
                        6.0, 7.0,
                        "VERY_LOW", 1,
                        "LOW",
                        6, 24,
                        500, true,
                        "Monthly deposit scheme. "
                                + "Great for disciplined "
                                + "saving toward short goals.",
                        "💳",
                        "Monthly savings, "
                                + "short goals"
                ));

        // Government Bonds
        INVESTMENT_OPTIONS.put(
                "Government Bonds",
                buildOption(
                        "Bonds",
                        7.0, 7.75,
                        "LOW", 2,
                        "MEDIUM",
                        12, 84,
                        1000, true,
                        "Sovereign guaranteed bonds. "
                                + "Stable returns for "
                                + "medium-term goals.",
                        "📜",
                        "Education, "
                                + "medium-term goals"
                ));

        // PPF
        INVESTMENT_OPTIONS.put(
                "PPF (Public Provident Fund)",
                buildOption(
                        "Government Scheme",
                        7.1, 7.1,
                        "VERY_LOW", 1,
                        "LOW",
                        84, 180,
                        500, false,
                        "Tax-free long-term savings. "
                                + "15-year lock-in with "
                                + "7.1% guaranteed.",
                        "🏛️",
                        "Retirement, "
                                + "long-term wealth"
                ));

        // Debt Mutual Fund
        INVESTMENT_OPTIONS.put(
                "Debt Mutual Fund",
                buildOption(
                        "Mutual Fund",
                        7.0, 9.0,
                        "LOW", 2,
                        "HIGH",
                        12, 36,
                        500, true,
                        "Invests in bonds and "
                                + "fixed income. Better "
                                + "returns than FD with "
                                + "moderate safety.",
                        "📊",
                        "House down payment, "
                                + "car purchase"
                ));

        // SIP Equity Mutual Fund
        INVESTMENT_OPTIONS.put(
                "SIP — Equity Mutual Fund",
                buildOption(
                        "SIP",
                        10.0, 14.0,
                        "MEDIUM", 3,
                        "HIGH",
                        36, 120,
                        500, true,
                        "Monthly SIP in diversified "
                                + "equity. Best wealth "
                                + "creation tool for "
                                + "3-10 year goals.",
                        "📈",
                        "Vacation, wedding, "
                                + "medium-long goals"
                ));

        // Index Fund
        INVESTMENT_OPTIONS.put(
                "Index Fund (Nifty/Sensex)",
                buildOption(
                        "Index Fund",
                        11.0, 13.0,
                        "MEDIUM", 3,
                        "HIGH",
                        36, 120,
                        100, true,
                        "Tracks Nifty 50 or Sensex. "
                                + "Low cost, market-matching "
                                + "returns for long-term "
                                + "investors.",
                        "📉",
                        "Long-term wealth building"
                ));

        // Gold ETF
        INVESTMENT_OPTIONS.put(
                "Gold ETF",
                buildOption(
                        "Commodity",
                        8.0, 12.0,
                        "MEDIUM", 3,
                        "HIGH",
                        24, 120,
                        1000, true,
                        "Digital gold investment. "
                                + "Hedge against inflation "
                                + "and market volatility.",
                        "🥇",
                        "Diversification, wedding, "
                                + "medium-long goals"
                ));

        // Direct Stocks
        INVESTMENT_OPTIONS.put(
                "Direct Stocks (Equity)",
                buildOption(
                        "Stocks",
                        12.0, 20.0,
                        "HIGH", 5,
                        "VERY_HIGH",
                        60, 300,
                        100, true,
                        "Direct equity investment. "
                                + "Highest return potential "
                                + "with highest risk. "
                                + "Requires research and "
                                + "patience.",
                        "💹",
                        "Long-term wealth, "
                                + "retirement"
                ));

        // NPS
        INVESTMENT_OPTIONS.put(
                "NPS (National Pension Scheme)",
                buildOption(
                        "Pension",
                        9.0, 12.0,
                        "MEDIUM", 3,
                        "VERY_LOW",
                        120, 360,
                        500, false,
                        "Government pension scheme. "
                                + "Tax benefits under "
                                + "80C + 80CCD. Best for "
                                + "retirement planning.",
                        "🏗️",
                        "Retirement planning"
                ));
    }

    // ==========================================
    // GET SUGGESTIONS FOR A SPECIFIC GOAL
    // ==========================================

    public Map<String, Object> getSuggestionsForGoal(
            Long userId, Long goalId) {

        FinancialGoal goal = goalRepository
                .findById(goalId)
                .orElseThrow(() ->
                        new RuntimeException(
                                "Goal not found: "
                                        + goalId));

        double monthlyIncome = incomeService
                .getCurrentMonthIncome(userId);
        double monthlyExpenses = expenseService
                .getCurrentMonthExpenses(userId);
        double monthlySavings =
                monthlyIncome - monthlyExpenses;

        int months = goal.getMonths();
        double targetAmount = goal.getTargetAmount();
        double currentProgress = goal.getProgress();
        double remaining =
                targetAmount - currentProgress;
        double monthlyContribution =
                goal.getMonthlyContribution() != null
                        ? goal.getMonthlyContribution()
                        : targetAmount / months;

        String riskProfile = assessRiskProfile(
                months, monthlySavings,
                monthlyIncome, targetAmount);

        List<Map<String, Object>> suggestions =
                getSuitableInvestments(
                        months, riskProfile,
                        monthlyContribution);

        List<Map<String, Object>> projections =
                calculateProjections(
                        monthlyContribution,
                        remaining, months,
                        suggestions);

        Map<String, Object> response =
                new HashMap<>();
        response.put("userId", userId);
        response.put("goalId", goalId);
        response.put("goalName",
                goal.getGoalName());
        response.put("targetAmount", targetAmount);
        response.put("currentProgress",
                currentProgress);
        response.put("remainingAmount", remaining);
        response.put("monthsLeft", months);
        response.put("monthlyContribution",
                monthlyContribution);
        response.put("riskProfile", riskProfile);
        response.put("suggestions", suggestions);
        response.put("projections", projections);
        response.put("summary",
                buildGoalSummary(
                        goal, riskProfile,
                        suggestions,
                        monthlyIncome));
        return response;
    }

    // ==========================================
    // GET SUGGESTIONS FOR ALL GOALS
    // ==========================================

    public Map<String, Object> getAllGoalSuggestions(
            Long userId) {

        userRepository.findById(userId)
                .orElseThrow(() ->
                        new RuntimeException(
                                "User not found: "
                                        + userId));

        List<FinancialGoal> goals = goalRepository
                .findByUserIdAndStatus(
                        userId,
                        FinancialGoal.GoalStatus
                                .IN_PROGRESS);

        double monthlyIncome = incomeService
                .getCurrentMonthIncome(userId);
        double monthlyExpenses = expenseService
                .getCurrentMonthExpenses(userId);
        double availableToInvest =
                monthlyIncome - monthlyExpenses;

        List<Map<String, Object>> goalSuggestions =
                new ArrayList<>();

        for (FinancialGoal goal : goals) {
            try {
                Map<String, Object> suggestion =
                        getSuggestionsForGoal(
                                userId,
                                goal.getId());
                goalSuggestions.add(suggestion);
            } catch (Exception e) {
                Map<String, Object> errMap =
                        new HashMap<>();
                errMap.put("goalId", goal.getId());
                errMap.put("goalName",
                        goal.getGoalName());
                errMap.put("error", e.getMessage());
                goalSuggestions.add(errMap);
            }
        }

        String overallRisk =
                assessOverallRiskProfile(
                        monthlyIncome,
                        availableToInvest);

        Map<String, Object> response =
                new HashMap<>();
        response.put("userId", userId);
        response.put("totalActiveGoals",
                goals.size());
        response.put("monthlyIncome",
                monthlyIncome);
        response.put("monthlyExpenses",
                monthlyExpenses);
        response.put("availableToInvest",
                Math.max(availableToInvest, 0));
        response.put("overallRiskProfile",
                overallRisk);
        response.put("goalSuggestions",
                goalSuggestions);
        response.put("portfolioTips",
                getPortfolioTips(
                        overallRisk,
                        availableToInvest,
                        monthlyIncome));
        return response;
    }

    // ==========================================
    // RISK PROFILE ASSESSMENT
    // ==========================================

    private String assessRiskProfile(
            int months,
            double monthlySavings,
            double monthlyIncome,
            double targetAmount) {

        if (months <= 12) {
            return "CONSERVATIVE";
        } else if (months <= 36) {
            return "MODERATE";
        } else if (months <= 60) {
            return "MODERATE_AGGRESSIVE";
        } else {
            return "AGGRESSIVE";
        }
    }

    private String assessOverallRiskProfile(
            double monthlyIncome,
            double availableToInvest) {

        double investmentRatio =
                monthlyIncome > 0
                        ? availableToInvest
                        / monthlyIncome
                        : 0;

        if (investmentRatio >= 0.30) {
            return "AGGRESSIVE";
        } else if (investmentRatio >= 0.20) {
            return "MODERATE_AGGRESSIVE";
        } else if (investmentRatio >= 0.10) {
            return "MODERATE";
        } else {
            return "CONSERVATIVE";
        }
    }

    // ==========================================
    // GET SUITABLE INVESTMENTS
    // ==========================================

    private List<Map<String, Object>>
    getSuitableInvestments(
            int months,
            String riskProfile,
            double monthlyAmount) {

        List<Map<String, Object>> suitable =
                new ArrayList<>();

        int maxRiskScore =
                getRiskScoreLimit(riskProfile);

        for (Map.Entry<String,
                Map<String, Object>> entry :
                INVESTMENT_OPTIONS.entrySet()) {

            Map<String, Object> option =
                    entry.getValue();
            int riskScore =
                    (int) option.get("riskScore");
            int minMonths =
                    (int) option
                            .get("minHorizonMonths");
            int maxMonths =
                    (int) option
                            .get("maxHorizonMonths");
            int minAmount =
                    (int) option.get("minAmount");

            boolean horizonMatch =
                    months >= minMonths
                            && months <= maxMonths;
            boolean riskMatch =
                    riskScore <= maxRiskScore;
            boolean amountMatch =
                    monthlyAmount >= minAmount;

            if (horizonMatch
                    && riskMatch
                    && amountMatch) {

                Map<String, Object> suggestion =
                        new HashMap<>(option);
                suggestion.put("name",
                        entry.getKey());
                suggestion.put(
                        "recommendedMonthlyAmount",
                        Math.round(monthlyAmount
                                * 100.0) / 100.0);
                suggestion.put(
                        "horizonMatch",
                        horizonMatch);
                suggestion.put(
                        "matchScore",
                        calculateMatchScore(
                                months,
                                riskScore,
                                maxRiskScore,
                                minMonths,
                                maxMonths));
                suitable.add(suggestion);
            }
        }

        suitable.sort((a, b) ->
                Double.compare(
                        (double) b.get("matchScore"),
                        (double) a.get("matchScore")
                ));

        return suitable.size() > 4
                ? suitable.subList(0, 4)
                : suitable;
    }

    // ==========================================
    // CALCULATE PROJECTIONS
    // ==========================================

    private List<Map<String, Object>>
    calculateProjections(
            double monthlyAmount,
            double target,
            int months,
            List<Map<String, Object>> suggestions) {

        List<Map<String, Object>> projections =
                new ArrayList<>();

        for (Map<String, Object> inv :
                suggestions) {
            double minReturn =
                    (double) inv.get("minReturn")
                            / 100 / 12;
            double maxReturn =
                    (double) inv.get("maxReturn")
                            / 100 / 12;

            double fvMin = calculateSIPFutureValue(
                    monthlyAmount,
                    minReturn,
                    months);
            double fvMax = calculateSIPFutureValue(
                    monthlyAmount,
                    maxReturn,
                    months);

            double totalInvested =
                    monthlyAmount * months;
            double avgFV = (fvMin + fvMax) / 2;
            boolean goalAchievable =
                    avgFV >= target;

            Map<String, Object> proj =
                    new HashMap<>();
            proj.put("investmentName",
                    inv.get("name"));
            proj.put("monthlyInvestment",
                    monthlyAmount);
            proj.put("totalInvested",
                    Math.round(totalInvested
                            * 100.0) / 100.0);
            proj.put("projectedValueMin",
                    Math.round(fvMin * 100.0)
                            / 100.0);
            proj.put("projectedValueMax",
                    Math.round(fvMax * 100.0)
                            / 100.0);
            proj.put("estimatedReturns",
                    Math.round(
                            (avgFV - totalInvested)
                                    * 100.0) / 100.0);
            proj.put("goalAchievable",
                    goalAchievable);
            proj.put("goalTarget", target);
            proj.put("shortfall",
                    Math.max(target - avgFV, 0));
            projections.add(proj);
        }

        return projections;
    }

    // ==========================================
    // SIP FUTURE VALUE CALCULATION
    // ==========================================

    private double calculateSIPFutureValue(
            double monthlyAmount,
            double monthlyRate,
            int months) {

        if (monthlyRate == 0) {
            return monthlyAmount * months;
        }
        return monthlyAmount
                * (Math.pow(1 + monthlyRate,
                months) - 1)
                / monthlyRate
                * (1 + monthlyRate);
    }

    // ==========================================
    // RISK SCORE LIMITS
    // ==========================================

    private int getRiskScoreLimit(
            String riskProfile) {
        switch (riskProfile) {
            case "CONSERVATIVE":
                return 2;
            case "MODERATE":
                return 3;
            case "MODERATE_AGGRESSIVE":
                return 4;
            case "AGGRESSIVE":
                return 5;
            default:
                return 3;
        }
    }

    // ==========================================
    // MATCH SCORE CALCULATOR
    // ==========================================

    private double calculateMatchScore(
            int months,
            int riskScore,
            int maxRiskScore,
            int minMonths,
            int maxMonths) {

        double horizonScore = 1.0
                - Math.abs(months - minMonths)
                / (double) maxMonths;
        double riskFit = 1.0
                - Math.abs(riskScore - maxRiskScore)
                / 5.0;
        return (horizonScore * 0.6)
                + (riskFit * 0.4);
    }

    // ==========================================
    // BUILD GOAL SUMMARY
    // ==========================================

    private Map<String, Object> buildGoalSummary(
            FinancialGoal goal,
            String riskProfile,
            List<Map<String, Object>> suggestions,
            double monthlyIncome) {

        Map<String, Object> summary =
                new HashMap<>();

        String topPick = suggestions.isEmpty()
                ? "Fixed Deposit (FD)"
                : (String) suggestions
                .get(0).get("name");

        summary.put("topRecommendation", topPick);
        summary.put("riskProfile", riskProfile);
        summary.put("investmentCount",
                suggestions.size());

        int months = goal.getMonths();
        String advice;
        if (months <= 12) {
            advice = "Short-term goal: Stick to "
                    + "FD and RD for capital safety. "
                    + "Avoid market-linked "
                    + "instruments.";
        } else if (months <= 36) {
            advice = "Medium-term goal: Mix of "
                    + "Debt Mutual Funds and SIP "
                    + "will give better returns "
                    + "than FD.";
        } else {
            advice = "Long-term goal: Equity SIP "
                    + "and Index Funds are your best "
                    + "bet. Stay invested and don't "
                    + "panic on market dips.";
        }

        summary.put("advice", advice);
        summary.put("taxTip",
                "Consider ELSS Mutual Funds "
                        + "for tax saving under Section 80C "
                        + "(up to Rs.1.5L deduction).");
        return summary;
    }

    // ==========================================
    // PORTFOLIO TIPS
    // ==========================================

    private List<String> getPortfolioTips(
            String riskProfile,
            double availableToInvest,
            double monthlyIncome) {

        List<String> tips = new ArrayList<>();

        tips.add("Always maintain 3-6 months "
                + "emergency fund before investing.");
        tips.add("Diversify across at least "
                + "3 asset classes to reduce risk.");

        if ("AGGRESSIVE".equals(riskProfile)
                || "MODERATE_AGGRESSIVE"
                .equals(riskProfile)) {
            tips.add("Consider 60% equity, "
                    + "30% debt, 10% gold "
                    + "allocation for your "
                    + "portfolio.");
            tips.add("Start SIP early — "
                    + "time in market beats "
                    + "timing the market.");
        } else {
            tips.add("For conservative profile: "
                    + "60% FD/Bonds, 30% Debt MF, "
                    + "10% Gold.");
            tips.add("Gradually increase equity "
                    + "exposure as income grows.");
        }

        if (availableToInvest
                < monthlyIncome * 0.10) {
            tips.add("Less than 10% of income "
                    + "available to invest. Reduce "
                    + "unnecessary expenses first.");
        }

        tips.add("Review and rebalance "
                + "portfolio every 6 months.");
        tips.add("Link investments to specific "
                + "goals for better discipline.");

        return tips;
    }
}
