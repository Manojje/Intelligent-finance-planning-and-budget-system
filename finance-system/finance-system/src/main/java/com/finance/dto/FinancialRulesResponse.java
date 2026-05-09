package com.finance.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.Map;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class FinancialRulesResponse {

    // ==========================================
    // USER INFO
    // ==========================================

    private Long userId;
    private String userName;
    private Double monthlyIncome;
    private Double monthlyExpenses;
    private Double monthlySavings;

    // ==========================================
    // RULE 1 — 50/30/20
    // ==========================================

    private Double needsLimit;
    private Double wantsLimit;
    private Double savingsLimit;
    private Double actualExpenses;
    private String fiftyThirtyTwentyStatus;

    // ==========================================
    // RULE 2 — 4% RULE
    // ==========================================

    private Double totalSavings;
    private Double annualWithdrawal;
    private Double monthlyWithdrawal;
    private Double requiredRetirementCorpus;
    private Double retirementShortfall;
    private String retirementStatus;

    // ==========================================
    // RULE 3 — 3x-6x EMERGENCY FUND
    // ==========================================

    private Double emergencyFundMinRequired;
    private Double emergencyFundMaxRequired;
    private Double emergencyFundCurrent;
    private Double emergencyFundCoverageMonths;
    private String emergencyFundStatus;

    // ==========================================
    // RULE 4 — 1/3 RENT RULE
    // ==========================================

    private Double currentRent;
    private Double maxAllowedRent;
    private Double rentPercentage;
    private Boolean isRentCompliant;
    private String rentStatus;

    // ==========================================
    // RULE 5 — 2x INVESTING RULE
    // ==========================================

    private Double totalLuxurySpend;
    private Double recommendedInvestment;
    private Double luxuryPercentageOfIncome;
    private String twoXInvestingStatus;

    // ==========================================
    // RULE 6 — 20/4/10 CAR LOAN RULE
    // (Calculated on demand with car price)
    // ==========================================

    private Double carPrice;
    private Double minDownPayment;
    private Double estimatedEMI;
    private Double maxAllowedCarExpense;
    private Boolean isCarAffordable;
    private Double maxAffordableCarPrice;
    private String carLoanStatus;

    // ==========================================
    // RULE 7 — RULE OF 72
    // ==========================================

    private Double interestRate;
    private Double yearsToDouble;
    private Double projectedDoubledAmount;
    private Map<String, Double> rateComparison;
    private String ruleOf72Recommendation;

    // ==========================================
    // OVERALL FINANCIAL HEALTH
    // ==========================================

    private Integer totalRulesFollowed;
    private Integer totalRulesViolated;
    private String overallStatus;
    private String overallRecommendation;

    // ==========================================
    // FACTORY METHOD — BUILD FROM MAP
    // ==========================================

    public static FinancialRulesResponse
    fromAllRulesMap(
            Map<String, Object> allRules) {

        FinancialRulesResponse response =
                new FinancialRulesResponse();

        // User info
        response.setUserId(
                getLong(allRules, "userId"));

        // Rule 1 — 50/30/20
        Map<String, Object> rule1 =
                getMap(allRules,
                        "rule1_50_30_20");
        if (rule1 != null) {
            response.setMonthlyIncome(
                    getDouble(rule1,
                            "monthlyIncome"));
            response.setNeedsLimit(
                    getDouble(rule1,
                            "needsLimit"));
            response.setWantsLimit(
                    getDouble(rule1,
                            "wantsLimit"));
            response.setSavingsLimit(
                    getDouble(rule1,
                            "savingsLimit"));
            response.setActualExpenses(
                    getDouble(rule1,
                            "actualExpenses"));
            response.setFiftyThirtyTwentyStatus(
                    getString(rule1, "status"));
            Double income = getDouble(rule1,
                    "monthlyIncome");
            Double expenses = getDouble(rule1,
                    "actualExpenses");
            if (income != null && expenses != null) {
                response.setMonthlySavings(
                        income - expenses);
            }
        }

        // Rule 2 — 4% Rule
        Map<String, Object> rule2 =
                getMap(allRules,
                        "rule2_4_percent");
        if (rule2 != null) {
            response.setTotalSavings(
                    getDouble(rule2,
                            "totalSavings"));
            response.setAnnualWithdrawal(
                    getDouble(rule2,
                            "annualWithdrawal"));
            response.setMonthlyWithdrawal(
                    getDouble(rule2,
                            "monthlyWithdrawal"));
            response.setRequiredRetirementCorpus(
                    getDouble(rule2,
                            "requiredCorpus"));
            response.setRetirementShortfall(
                    getDouble(rule2,
                            "shortfall"));
            response.setRetirementStatus(
                    getString(rule2, "status"));
        }

        // Rule 3 — Emergency Fund
        Map<String, Object> rule3 =
                getMap(allRules,
                        "rule3_emergency_fund");
        if (rule3 != null) {
            response.setEmergencyFundMinRequired(
                    getDouble(rule3,
                            "minimumRequired"));
            response.setEmergencyFundMaxRequired(
                    getDouble(rule3,
                            "maximumRequired"));
            response.setEmergencyFundCurrent(
                    getDouble(rule3,
                            "currentSavings"));
            response.setEmergencyFundCoverageMonths(
                    getDouble(rule3,
                            "coverageMonths"));
            response.setEmergencyFundStatus(
                    getString(rule3, "status"));
        }

        // Rule 4 — Rent Rule
        Map<String, Object> rule4 =
                getMap(allRules, "rule4_rent");
        if (rule4 != null) {
            response.setCurrentRent(
                    getDouble(rule4,
                            "currentRent"));
            response.setMaxAllowedRent(
                    getDouble(rule4,
                            "maxAllowedRent"));
            response.setRentPercentage(
                    getDouble(rule4,
                            "rentPercentage"));
            response.setIsRentCompliant(
                    (Boolean) rule4
                            .get("isCompliant"));
            response.setRentStatus(
                    getString(rule4, "status"));
        }

        // Rule 5 — 2x Investing
        Map<String, Object> rule5 =
                getMap(allRules,
                        "rule5_2x_investing");
        if (rule5 != null) {
            response.setTotalLuxurySpend(
                    getDouble(rule5,
                            "totalLuxurySpend"));
            response.setRecommendedInvestment(
                    getDouble(rule5,
                            "recommendedInvestment"));
            response.setLuxuryPercentageOfIncome(
                    getDouble(rule5,
                            "luxuryPercentageOfIncome"));
            response.setTwoXInvestingStatus(
                    getString(rule5, "status"));
        }

        // Rule 7 — Rule of 72
        Map<String, Object> rule7 =
                getMap(allRules,
                        "rule7_rule_of_72");
        if (rule7 != null) {
            response.setInterestRate(
                    getDouble(rule7,
                            "interestRate"));
            response.setYearsToDouble(
                    getDouble(rule7,
                            "yearsToDouble"));
            response.setProjectedDoubledAmount(
                    getDouble(rule7,
                            "projectedDoubledAmount"));
            response.setRuleOf72Recommendation(
                    getString(rule7,
                            "recommendation"));
        }

        // Calculate overall status
        response.calculateOverallStatus();

        return response;
    }

    // ==========================================
    // CALCULATE OVERALL STATUS
    // ==========================================

    public void calculateOverallStatus() {
        int followed = 0;
        int violated = 0;

        if ("ON_TRACK".equals(
                fiftyThirtyTwentyStatus)
                || "BALANCED".equals(
                fiftyThirtyTwentyStatus)) {
            followed++;
        } else {
            violated++;
        }

        if ("RETIREMENT_READY".equals(
                retirementStatus)
                || "ON_TRACK".equals(
                retirementStatus)) {
            followed++;
        } else if (retirementStatus != null) {
            violated++;
        }

        if ("FULLY_FUNDED".equals(
                emergencyFundStatus)
                || "PARTIALLY_FUNDED".equals(
                emergencyFundStatus)) {
            followed++;
        } else if (emergencyFundStatus != null) {
            violated++;
        }

        if (Boolean.TRUE.equals(
                isRentCompliant)) {
            followed++;
        } else if (isRentCompliant != null) {
            violated++;
        }

        this.totalRulesFollowed = followed;
        this.totalRulesViolated = violated;

        int total = followed + violated;
        double score = total > 0
                ? (double) followed / total * 100
                : 0;

        if (score >= 80) {
            this.overallStatus = "EXCELLENT";
            this.overallRecommendation =
                    "You are following most financial "
                            + "rules. Focus on growing "
                            + "your investments.";
        } else if (score >= 60) {
            this.overallStatus = "GOOD";
            this.overallRecommendation =
                    "Good financial habits. Work on "
                            + "the violated rules to improve.";
        } else if (score >= 40) {
            this.overallStatus = "AVERAGE";
            this.overallRecommendation =
                    "Review your budget and spending. "
                            + "Focus on building emergency "
                            + "fund first.";
        } else {
            this.overallStatus = "NEEDS_IMPROVEMENT";
            this.overallRecommendation =
                    "Immediate action needed. "
                            + "Start with 50/30/20 rule "
                            + "and emergency fund.";
        }
    }

    // ==========================================
    // HELPER METHODS
    // ==========================================

    @SuppressWarnings("unchecked")
    private static Map<String, Object> getMap(
            Map<String, Object> map, String key) {
        Object val = map.get(key);
        if (val instanceof Map) {
            return (Map<String, Object>) val;
        }
        return null;
    }

    private static Double getDouble(
            Map<String, Object> map, String key) {
        Object val = map.get(key);
        if (val instanceof Double) return (Double) val;
        if (val instanceof Integer) {
            return ((Integer) val).doubleValue();
        }
        if (val instanceof Long) {
            return ((Long) val).doubleValue();
        }
        return null;
    }

    private static Long getLong(
            Map<String, Object> map, String key) {
        Object val = map.get(key);
        if (val instanceof Long) return (Long) val;
        if (val instanceof Integer) {
            return ((Integer) val).longValue();
        }
        return null;
    }

    private static String getString(
            Map<String, Object> map, String key) {
        Object val = map.get(key);
        return val != null ? val.toString() : null;
    }

}