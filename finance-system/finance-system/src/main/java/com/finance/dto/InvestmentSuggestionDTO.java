package com.finance.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;
import java.util.Map;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class InvestmentSuggestionDTO {

    // ==========================================
    // USER & GOAL INFO
    // ==========================================

    private Long userId;
    private Long goalId;
    private String goalName;
    private Double targetAmount;
    private Double currentProgress;
    private Double remainingAmount;
    private Integer monthsLeft;
    private Double monthlyContribution;

    // ==========================================
    // RISK PROFILE
    // ==========================================

    private String riskProfile;
    private String riskDescription;
    private Integer riskScore;

    // ==========================================
    // TOP RECOMMENDATION
    // ==========================================

    private String topRecommendation;
    private String topRecommendationIcon;
    private Double topExpectedReturnMin;
    private Double topExpectedReturnMax;
    private String topRisk;
    private String topDescription;

    // ==========================================
    // ALL SUGGESTIONS LIST
    // ==========================================

    private List<InvestmentOption> suggestions;

    // ==========================================
    // PROJECTIONS
    // ==========================================

    private List<InvestmentProjection> projections;

    // ==========================================
    // PORTFOLIO TIPS
    // ==========================================

    private List<String> portfolioTips;
    private String taxTip;
    private String generalAdvice;

    // ==========================================
    // SUMMARY
    // ==========================================

    private String summary;
    private Boolean isGoalAchievable;
    private Double shortfallAmount;

    // ==========================================
    // INVESTMENT OPTION INNER CLASS
    // ==========================================

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class InvestmentOption {

        private String name;
        private String type;
        private String icon;
        private Double minReturn;
        private Double maxReturn;
        private String risk;
        private Integer riskScore;
        private String liquidity;
        private Integer minHorizonMonths;
        private Integer maxHorizonMonths;
        private Integer minAmount;
        private Boolean taxable;
        private String description;
        private String suitableFor;
        private Double recommendedMonthlyAmount;
        private Double matchScore;

        // ==========================================
        // FACTORY FROM MAP
        // ==========================================

        @SuppressWarnings("unchecked")
        public static InvestmentOption fromMap(
                Map<String, Object> map) {
            InvestmentOption opt =
                    new InvestmentOption();
            opt.setName(getString(map, "name"));
            opt.setType(getString(map, "type"));
            opt.setIcon(getString(map, "icon"));
            opt.setMinReturn(
                    getDouble(map, "minReturn"));
            opt.setMaxReturn(
                    getDouble(map, "maxReturn"));
            opt.setRisk(getString(map, "risk"));
            opt.setRiskScore(
                    getInt(map, "riskScore"));
            opt.setLiquidity(
                    getString(map, "liquidity"));
            opt.setMinHorizonMonths(
                    getInt(map, "minHorizonMonths"));
            opt.setMaxHorizonMonths(
                    getInt(map, "maxHorizonMonths"));
            opt.setMinAmount(
                    getInt(map, "minAmount"));
            opt.setTaxable(
                    (Boolean) map.get("taxable"));
            opt.setDescription(
                    getString(map, "description"));
            opt.setSuitableFor(
                    getString(map, "suitableFor"));
            opt.setRecommendedMonthlyAmount(
                    getDouble(map,
                            "recommendedMonthlyAmount"));
            opt.setMatchScore(
                    getDouble(map, "matchScore"));
            return opt;
        }
    }

    // ==========================================
    // INVESTMENT PROJECTION INNER CLASS
    // ==========================================

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class InvestmentProjection {

        private String investmentName;
        private Double monthlyInvestment;
        private Double totalInvested;
        private Double projectedValueMin;
        private Double projectedValueMax;
        private Double estimatedReturns;
        private Boolean goalAchievable;
        private Double goalTarget;
        private Double shortfall;
        private String verdict;

        // ==========================================
        // FACTORY FROM MAP
        // ==========================================

        public static InvestmentProjection fromMap(
                Map<String, Object> map) {
            InvestmentProjection proj =
                    new InvestmentProjection();
            proj.setInvestmentName(
                    getString(map,
                            "investmentName"));
            proj.setMonthlyInvestment(
                    getDouble(map,
                            "monthlyInvestment"));
            proj.setTotalInvested(
                    getDouble(map,
                            "totalInvested"));
            proj.setProjectedValueMin(
                    getDouble(map,
                            "projectedValueMin"));
            proj.setProjectedValueMax(
                    getDouble(map,
                            "projectedValueMax"));
            proj.setEstimatedReturns(
                    getDouble(map,
                            "estimatedReturns"));
            proj.setGoalAchievable(
                    (Boolean) map.get(
                            "goalAchievable"));
            proj.setGoalTarget(
                    getDouble(map, "goalTarget"));
            proj.setShortfall(
                    getDouble(map, "shortfall"));

            // Set verdict
            Boolean achievable =
                    (Boolean) map.get(
                            "goalAchievable");
            Double shortfallAmt =
                    getDouble(map, "shortfall");
            if (Boolean.TRUE.equals(achievable)) {
                proj.setVerdict(
                        "✅ Goal achievable with "
                                + "this investment");
            } else if (shortfallAmt != null
                    && shortfallAmt
                    < getDouble(map,
                    "goalTarget")
                    * 0.10) {
                proj.setVerdict(
                        "⚠️ Almost there! Small "
                                + "shortfall of ₹"
                                + Math.round(shortfallAmt));
            } else {
                proj.setVerdict(
                        "❌ Increase monthly "
                                + "contribution to reach goal");
            }
            return proj;
        }
    }

    // ==========================================
    // FACTORY METHOD — BUILD FROM SERVICE MAP
    // ==========================================

    @SuppressWarnings("unchecked")
    public static InvestmentSuggestionDTO fromMap(
            Map<String, Object> serviceResult) {

        InvestmentSuggestionDTO dto =
                new InvestmentSuggestionDTO();

        // Basic info
        dto.setUserId(getLong(
                serviceResult, "userId"));
        dto.setGoalId(getLong(
                serviceResult, "goalId"));
        dto.setGoalName(getString(
                serviceResult, "goalName"));
        dto.setTargetAmount(getDouble(
                serviceResult, "targetAmount"));
        dto.setCurrentProgress(getDouble(
                serviceResult, "currentProgress"));
        dto.setRemainingAmount(getDouble(
                serviceResult, "remainingAmount"));
        dto.setMonthsLeft((Integer) serviceResult
                .get("monthsLeft"));
        dto.setMonthlyContribution(getDouble(
                serviceResult,
                "monthlyContribution"));
        dto.setRiskProfile(getString(
                serviceResult, "riskProfile"));

        // Risk description
        dto.setRiskDescription(
                getRiskDescription(
                        dto.getRiskProfile()));
        dto.setRiskScore(getRiskScoreValue(
                dto.getRiskProfile()));

        // Convert suggestions
        List<Map<String, Object>> rawSuggestions =
                (List<Map<String, Object>>)
                        serviceResult.get("suggestions");
        if (rawSuggestions != null
                && !rawSuggestions.isEmpty()) {
            List<InvestmentOption> options =
                    new java.util.ArrayList<>();
            for (Map<String, Object> raw :
                    rawSuggestions) {
                options.add(
                        InvestmentOption.fromMap(raw));
            }
            dto.setSuggestions(options);

            // Set top recommendation
            InvestmentOption top = options.get(0);
            dto.setTopRecommendation(top.getName());
            dto.setTopRecommendationIcon(
                    top.getIcon());
            dto.setTopExpectedReturnMin(
                    top.getMinReturn());
            dto.setTopExpectedReturnMax(
                    top.getMaxReturn());
            dto.setTopRisk(top.getRisk());
            dto.setTopDescription(
                    top.getDescription());
        }

        // Convert projections
        List<Map<String, Object>> rawProjections =
                (List<Map<String, Object>>)
                        serviceResult.get("projections");
        if (rawProjections != null) {
            List<InvestmentProjection> projs =
                    new java.util.ArrayList<>();
            for (Map<String, Object> raw :
                    rawProjections) {
                projs.add(
                        InvestmentProjection
                                .fromMap(raw));
            }
            dto.setProjections(projs);

            // Check overall goal achievability
            boolean anyAchievable = projs.stream()
                    .anyMatch(p -> Boolean.TRUE
                            .equals(p
                                    .getGoalAchievable()));
            dto.setIsGoalAchievable(anyAchievable);

            double minShortfall = projs.stream()
                    .mapToDouble(p -> p.getShortfall()
                            != null
                            ? p.getShortfall() : 0)
                    .min()
                    .orElse(0);
            dto.setShortfallAmount(minShortfall);
        }

        // Summary
        Map<String, Object> summaryMap =
                (Map<String, Object>)
                        serviceResult.get("summary");
        if (summaryMap != null) {
            dto.setGeneralAdvice(
                    getString(summaryMap, "advice"));
            dto.setTaxTip(
                    getString(summaryMap, "taxTip"));
        }

        // Portfolio tips
        dto.setPortfolioTips(
                (List<String>) serviceResult
                        .get("portfolioTips"));

        // Build summary string
        dto.setSummary(buildSummaryString(dto));

        return dto;
    }

    // ==========================================
    // BUILD SUMMARY STRING
    // ==========================================

    private static String buildSummaryString(
            InvestmentSuggestionDTO dto) {
        if (dto.getTopRecommendation() == null) {
            return "Add more transaction data "
                    + "for investment suggestions.";
        }
        return "For your "
                + dto.getGoalName()
                + " goal of ₹"
                + Math.round(
                dto.getTargetAmount())
                + " in "
                + dto.getMonthsLeft()
                + " months, we recommend "
                + dto.getTopRecommendation()
                + " with expected returns of "
                + dto.getTopExpectedReturnMin()
                + "% – "
                + dto.getTopExpectedReturnMax()
                + "% per year.";
    }

    // ==========================================
    // RISK HELPERS
    // ==========================================

    private static String getRiskDescription(
            String riskProfile) {
        if (riskProfile == null)
            return "Moderate";
        switch (riskProfile) {
            case "CONSERVATIVE":
                return "Low risk — "
                        + "capital protection priority";
            case "MODERATE":
                return "Balanced risk — "
                        + "mix of safety and growth";
            case "MODERATE_AGGRESSIVE":
                return "Growth focused — "
                        + "higher returns with "
                        + "moderate risk";
            case "AGGRESSIVE":
                return "High growth — "
                        + "maximum returns "
                        + "with higher risk";
            default:
                return "Moderate risk profile";
        }
    }

    private static Integer getRiskScoreValue(
            String riskProfile) {
        if (riskProfile == null) return 3;
        switch (riskProfile) {
            case "CONSERVATIVE":         return 1;
            case "MODERATE":             return 2;
            case "MODERATE_AGGRESSIVE":  return 3;
            case "AGGRESSIVE":           return 4;
            default:                     return 2;
        }
    }

    // ==========================================
    // HELPER METHODS
    // ==========================================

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

    private static Integer getInt(
            Map<String, Object> map, String key) {
        Object val = map.get(key);
        if (val instanceof Integer) {
            return (Integer) val;
        }
        if (val instanceof Long) {
            return ((Long) val).intValue();
        }
        return null;
    }

}