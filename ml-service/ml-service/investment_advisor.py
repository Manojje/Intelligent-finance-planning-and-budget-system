# ==========================================
# Investment Advisor ML Module
# Intelligent Financial Planning System
# ==========================================

import pandas as pd
import numpy as np
from flask import Blueprint, request, jsonify
from datetime import datetime

# ==========================================
# BLUEPRINT
# ==========================================

investment_bp = Blueprint(
    'investment', __name__)

# ==========================================
# INVESTMENT OPTIONS DATABASE
# ==========================================

INVESTMENT_OPTIONS = {
    "Fixed Deposit (FD)": {
        "type": "Fixed Deposit",
        "minReturn": 6.5,
        "maxReturn": 7.5,
        "risk": "VERY_LOW",
        "riskScore": 1,
        "liquidity": "LOW",
        "minHorizonMonths": 3,
        "maxHorizonMonths": 24,
        "minAmount": 1000,
        "taxable": True,
        "icon": "🏦",
        "description":
            "Safe government-backed investment. "
            "Best for short-term goals.",
        "suitableFor":
            "Emergency fund, short-term goals"
    },
    "Recurring Deposit (RD)": {
        "type": "Recurring Deposit",
        "minReturn": 6.0,
        "maxReturn": 7.0,
        "risk": "VERY_LOW",
        "riskScore": 1,
        "liquidity": "LOW",
        "minHorizonMonths": 6,
        "maxHorizonMonths": 24,
        "minAmount": 500,
        "taxable": True,
        "icon": "💳",
        "description":
            "Monthly deposit scheme. "
            "Great for disciplined saving.",
        "suitableFor": "Monthly savings"
    },
    "Government Bonds": {
        "type": "Bonds",
        "minReturn": 7.0,
        "maxReturn": 7.75,
        "risk": "LOW",
        "riskScore": 2,
        "liquidity": "MEDIUM",
        "minHorizonMonths": 12,
        "maxHorizonMonths": 84,
        "minAmount": 1000,
        "taxable": True,
        "icon": "📜",
        "description":
            "Sovereign guaranteed bonds. "
            "Stable returns for medium-term.",
        "suitableFor": "Education, medium goals"
    },
    "PPF": {
        "type": "Government Scheme",
        "minReturn": 7.1,
        "maxReturn": 7.1,
        "risk": "VERY_LOW",
        "riskScore": 1,
        "liquidity": "LOW",
        "minHorizonMonths": 84,
        "maxHorizonMonths": 180,
        "minAmount": 500,
        "taxable": False,
        "icon": "🏛️",
        "description":
            "Tax-free 15-year savings scheme.",
        "suitableFor": "Retirement, long-term"
    },
    "Debt Mutual Fund": {
        "type": "Mutual Fund",
        "minReturn": 7.0,
        "maxReturn": 9.0,
        "risk": "LOW",
        "riskScore": 2,
        "liquidity": "HIGH",
        "minHorizonMonths": 12,
        "maxHorizonMonths": 36,
        "minAmount": 500,
        "taxable": True,
        "icon": "📊",
        "description":
            "Fixed income mutual fund. "
            "Better returns than FD.",
        "suitableFor":
            "House down payment, car"
    },
    "SIP Equity Mutual Fund": {
        "type": "SIP",
        "minReturn": 10.0,
        "maxReturn": 14.0,
        "risk": "MEDIUM",
        "riskScore": 3,
        "liquidity": "HIGH",
        "minHorizonMonths": 36,
        "maxHorizonMonths": 120,
        "minAmount": 500,
        "taxable": True,
        "icon": "📈",
        "description":
            "Monthly SIP in equity funds. "
            "Best for 3-10 year goals.",
        "suitableFor":
            "Vacation, wedding, medium goals"
    },
    "Index Fund": {
        "type": "Index Fund",
        "minReturn": 11.0,
        "maxReturn": 13.0,
        "risk": "MEDIUM",
        "riskScore": 3,
        "liquidity": "HIGH",
        "minHorizonMonths": 36,
        "maxHorizonMonths": 120,
        "minAmount": 100,
        "taxable": True,
        "icon": "📉",
        "description":
            "Tracks Nifty 50 or Sensex. "
            "Low cost market returns.",
        "suitableFor": "Long-term wealth"
    },
    "Gold ETF": {
        "type": "Commodity",
        "minReturn": 8.0,
        "maxReturn": 12.0,
        "risk": "MEDIUM",
        "riskScore": 3,
        "liquidity": "HIGH",
        "minHorizonMonths": 24,
        "maxHorizonMonths": 120,
        "minAmount": 1000,
        "taxable": True,
        "icon": "🥇",
        "description":
            "Digital gold. Hedge against "
            "inflation.",
        "suitableFor":
            "Diversification, wedding"
    },
    "Direct Stocks": {
        "type": "Stocks",
        "minReturn": 12.0,
        "maxReturn": 20.0,
        "risk": "HIGH",
        "riskScore": 5,
        "liquidity": "VERY_HIGH",
        "minHorizonMonths": 60,
        "maxHorizonMonths": 300,
        "minAmount": 100,
        "taxable": True,
        "icon": "💹",
        "description":
            "Direct equity. Highest return "
            "with highest risk.",
        "suitableFor":
            "Long-term wealth, retirement"
    },
    "NPS": {
        "type": "Pension",
        "minReturn": 9.0,
        "maxReturn": 12.0,
        "risk": "MEDIUM",
        "riskScore": 3,
        "liquidity": "VERY_LOW",
        "minHorizonMonths": 120,
        "maxHorizonMonths": 360,
        "minAmount": 500,
        "taxable": False,
        "icon": "🏗️",
        "description":
            "Government pension scheme. "
            "Tax benefits under 80C.",
        "suitableFor": "Retirement planning"
    }
}

# ==========================================
# FINANCIAL RULES ENGINE
# ==========================================

def apply_50_30_20(monthly_income,
                    monthly_expenses):
    needs = monthly_income * 0.50
    wants = monthly_income * 0.30
    savings = monthly_income * 0.20
    actual_savings = (
        monthly_income - monthly_expenses)
    savings_rate = (
        actual_savings / monthly_income * 100
        if monthly_income > 0 else 0)

    return {
        "rule": "50/30/20",
        "needsLimit": round(needs, 2),
        "wantsLimit": round(wants, 2),
        "savingsLimit": round(savings, 2),
        "actualExpenses":
            round(monthly_expenses, 2),
        "actualSavings":
            round(actual_savings, 2),
        "savingsRate": round(savings_rate, 2),
        "status": "ON_TRACK"
            if monthly_expenses <= needs
            else "OVER_BUDGET",
        "description":
            "Budget 50% needs, "
            "30% wants, 20% savings"
    }


def apply_4_percent_rule(total_savings,
                          monthly_expenses):
    annual_expenses = monthly_expenses * 12
    required_corpus = (
        annual_expenses / 0.04
        if annual_expenses > 0 else 0)
    annual_withdrawal = total_savings * 0.04
    monthly_withdrawal = annual_withdrawal / 12
    shortfall = max(
        required_corpus - total_savings, 0)

    if total_savings >= required_corpus:
        status = "RETIREMENT_READY"
    elif total_savings >= required_corpus * 0.5:
        status = "ON_TRACK"
    else:
        status = "NEEDS_MORE_SAVINGS"

    return {
        "rule": "4% Rule",
        "totalSavings": round(total_savings, 2),
        "annualWithdrawal":
            round(annual_withdrawal, 2),
        "monthlyWithdrawal":
            round(monthly_withdrawal, 2),
        "requiredCorpus":
            round(required_corpus, 2),
        "shortfall": round(shortfall, 2),
        "status": status,
        "description":
            "Withdraw 4% of savings annually "
            "in retirement"
    }


def apply_emergency_fund_rule(
        monthly_expenses, current_savings):
    min_required = monthly_expenses * 3
    max_required = monthly_expenses * 6
    coverage = (
        current_savings / monthly_expenses
        if monthly_expenses > 0 else 0)

    if coverage >= 6:
        status = "FULLY_FUNDED"
    elif coverage >= 3:
        status = "PARTIALLY_FUNDED"
    else:
        status = "UNDERFUNDED"

    return {
        "rule": "3x-6x Emergency Fund",
        "monthlyExpenses":
            round(monthly_expenses, 2),
        "currentSavings":
            round(current_savings, 2),
        "minimumRequired":
            round(min_required, 2),
        "maximumRequired":
            round(max_required, 2),
        "coverageMonths": round(coverage, 2),
        "status": status,
        "shortfallToMin": round(
            max(min_required
                - current_savings, 0), 2),
        "shortfallToMax": round(
            max(max_required
                - current_savings, 0), 2)
    }


def apply_rent_rule(monthly_income,
                     monthly_rent):
    max_rent = monthly_income / 3
    rent_pct = (
        monthly_rent / monthly_income * 100
        if monthly_income > 0 else 0)
    is_compliant = monthly_rent <= max_rent

    return {
        "rule": "1/3 Rent Rule",
        "monthlyIncome":
            round(monthly_income, 2),
        "currentRent": round(monthly_rent, 2),
        "maxAllowedRent": round(max_rent, 2),
        "rentPercentage": round(rent_pct, 2),
        "isCompliant": is_compliant,
        "status": "COMPLIANT"
            if is_compliant else "OVER_LIMIT",
        "recommendation":
            "Rent is within limit."
            if is_compliant
            else f"Rent exceeds limit by "
                 f"Rs.{round(monthly_rent - max_rent, 0)}"
    }


def apply_2x_investing_rule(
        monthly_income,
        entertainment_spend,
        shopping_spend):
    total_luxury = (
        entertainment_spend + shopping_spend)
    recommended_investment = total_luxury
    luxury_pct = (
        total_luxury / monthly_income * 100
        if monthly_income > 0 else 0)

    return {
        "rule": "2x Investing Rule",
        "entertainmentSpend":
            round(entertainment_spend, 2),
        "shoppingSpend":
            round(shopping_spend, 2),
        "totalLuxurySpend":
            round(total_luxury, 2),
        "recommendedInvestment":
            round(recommended_investment, 2),
        "luxuryPercentage":
            round(luxury_pct, 2),
        "status": "BALANCED"
            if luxury_pct <= 15
            else "HIGH_LUXURY_SPEND",
        "message":
            f"Spent Rs.{round(total_luxury, 0)}"
            f" on luxury. Invest same amount."
    }


def apply_car_loan_rule(monthly_income,
                         car_price):
    min_down = car_price * 0.20
    loan_amount = car_price - min_down
    max_months = 48
    annual_rate = 0.09
    monthly_rate = annual_rate / 12

    if monthly_rate > 0:
        emi = (loan_amount
               * (monthly_rate
                  * (1 + monthly_rate)
                  ** max_months)
               / ((1 + monthly_rate)
                  ** max_months - 1))
    else:
        emi = loan_amount / max_months

    max_car_expense = monthly_income * 0.10
    is_affordable = emi <= max_car_expense

    max_loan = (
        max_car_expense
        * ((1 + monthly_rate) ** max_months - 1)
        / (monthly_rate
           * (1 + monthly_rate) ** max_months)
        if monthly_rate > 0
        else max_car_expense * max_months)
    max_car_price = max_loan / 0.80

    return {
        "rule": "20/4/10 Car Loan Rule",
        "carPrice": round(car_price, 2),
        "minimumDownPayment":
            round(min_down, 2),
        "loanAmount": round(loan_amount, 2),
        "maxLoanYears": 4,
        "estimatedEMI": round(emi, 2),
        "maxAllowedCarExpense":
            round(max_car_expense, 2),
        "isAffordable": is_affordable,
        "maxAffordableCarPrice":
            round(max_car_price, 2),
        "status": "AFFORDABLE"
            if is_affordable
            else "OVER_BUDGET"
    }


def apply_rule_of_72(interest_rate,
                      current_savings):
    if interest_rate <= 0:
        interest_rate = 10.0

    years_to_double = 72 / interest_rate
    doubled_amount = current_savings * 2

    rate_comparison = {}
    for rate in [4, 6, 8, 10, 12, 15]:
        rate_comparison[f"{rate}% p.a."] = round(
            72 / rate, 2)

    return {
        "rule": "Rule of 72",
        "interestRate": interest_rate,
        "yearsToDouble":
            round(years_to_double, 2),
        "currentSavings":
            round(current_savings, 2),
        "projectedDoubledAmount":
            round(doubled_amount, 2),
        "rateComparison": rate_comparison,
        "description":
            f"At {interest_rate}% your money "
            f"doubles in "
            f"{round(years_to_double, 1)} years"
    }

# ==========================================
# INVESTMENT SUGGESTION ENGINE
# ==========================================

def get_risk_profile(months):
    if months <= 12:
        return "CONSERVATIVE", 2
    elif months <= 36:
        return "MODERATE", 3
    elif months <= 60:
        return "MODERATE_AGGRESSIVE", 4
    else:
        return "AGGRESSIVE", 5


def calculate_sip_future_value(
        monthly_amount, annual_rate, months):
    if annual_rate <= 0:
        return monthly_amount * months
    monthly_rate = annual_rate / 100 / 12
    fv = (monthly_amount
          * ((1 + monthly_rate) ** months - 1)
          / monthly_rate
          * (1 + monthly_rate))
    return round(fv, 2)


def get_suitable_investments(
        months, max_risk_score,
        monthly_amount):
    suitable = []
    for name, option in (
            INVESTMENT_OPTIONS.items()):
        risk_score = option["riskScore"]
        min_months = option["minHorizonMonths"]
        max_months = option["maxHorizonMonths"]
        min_amount = option["minAmount"]

        horizon_match = (
            min_months <= months <= max_months)
        risk_match = risk_score <= max_risk_score
        amount_match = monthly_amount >= min_amount

        if horizon_match and risk_match \
                and amount_match:
            suggestion = dict(option)
            suggestion["name"] = name
            suggestion[
                "recommendedMonthlyAmount"] = (
                round(monthly_amount, 2))

            # Match score
            horizon_score = max(0, 1 - abs(
                months - min_months)
                / max(max_months, 1))
            risk_fit = max(0, 1 - abs(
                risk_score - max_risk_score) / 5)
            suggestion["matchScore"] = round(
                horizon_score * 0.6
                + risk_fit * 0.4, 3)

            # Projections
            fv_min = calculate_sip_future_value(
                monthly_amount,
                option["minReturn"], months)
            fv_max = calculate_sip_future_value(
                monthly_amount,
                option["maxReturn"], months)
            avg_fv = (fv_min + fv_max) / 2
            total_invested = (
                monthly_amount * months)

            suggestion["projection"] = {
                "totalInvested":
                    round(total_invested, 2),
                "projectedMin":
                    round(fv_min, 2),
                "projectedMax":
                    round(fv_max, 2),
                "estimatedReturns": round(
                    avg_fv - total_invested, 2),
                "avgProjected":
                    round(avg_fv, 2)
            }
            suitable.append(suggestion)

    suitable.sort(
        key=lambda x: x["matchScore"],
        reverse=True)
    return suitable[:4]


def generate_recommendations(
        monthly_income, savings_rate,
        total_luxury, risk_profile,
        available_to_invest):
    recs = []

    if savings_rate < 0:
        recs.append({
            "priority": "CRITICAL",
            "category": "Savings",
            "message":
                "You are spending more than "
                "you earn! Immediate action needed.",
            "action":
                "Cut all non-essential expenses."
        })
    elif savings_rate < 10:
        recs.append({
            "priority": "HIGH",
            "category": "Savings",
            "message":
                f"Savings rate {savings_rate:.1f}%"
                f" is very low. Target 20%.",
            "action":
                "Set up automatic savings on "
                "salary day."
        })
    elif savings_rate < 20:
        recs.append({
            "priority": "MEDIUM",
            "category": "Savings",
            "message":
                f"Savings rate {savings_rate:.1f}%"
                f". Good progress — aim for 20%.",
            "action":
                "Increase SIP amount by Rs.500/month."
        })
    else:
        recs.append({
            "priority": "LOW",
            "category": "Savings",
            "message":
                f"Excellent savings rate of "
                f"{savings_rate:.1f}%!",
            "action":
                "Invest surplus in equity SIP "
                "for wealth creation."
        })

    # Luxury spending check
    luxury_pct = (
        total_luxury / monthly_income * 100
        if monthly_income > 0 else 0)
    if luxury_pct > 20:
        recs.append({
            "priority": "MEDIUM",
            "category": "Spending",
            "message":
                f"Luxury spending is "
                f"{luxury_pct:.1f}% of income.",
            "action":
                "Apply 2x investing rule: invest "
                "same amount as luxury spend."
        })

    # Investment tips by risk
    if risk_profile in [
            "AGGRESSIVE",
            "MODERATE_AGGRESSIVE"]:
        recs.append({
            "priority": "LOW",
            "category": "Investment",
            "message":
                "Your profile suits equity "
                "investments for high growth.",
            "action":
                "Allocate 60% equity, 30% debt,"
                " 10% gold in portfolio."
        })
    else:
        recs.append({
            "priority": "LOW",
            "category": "Investment",
            "message":
                "Conservative profile suits "
                "safe investments.",
            "action":
                "Allocate 60% FD/Bonds, "
                "30% Debt MF, 10% Gold."
        })

    # Available to invest check
    if available_to_invest < (
            monthly_income * 0.10):
        recs.append({
            "priority": "HIGH",
            "category": "Budget",
            "message":
                "Less than 10% of income "
                "available to invest.",
            "action":
                "Reduce discretionary spending "
                "to free up investment money."
        })

    recs.append({
        "priority": "LOW",
        "category": "General",
        "message":
            "Diversify across 3+ asset classes.",
        "action":
            "Review and rebalance portfolio "
            "every 6 months."
    })

    return recs[:5]

# ==========================================
# ENDPOINT 1: GET INVESTMENT SUGGESTIONS
# POST /investment/suggest
# ==========================================

@investment_bp.route(
    '/suggest', methods=['POST'])
def get_investment_suggestions():
    try:
        data = request.get_json()
        if not data:
            return jsonify({
                "error": "No data provided"
            }), 400

        user_id = data.get("userId", 0)
        goal_name = data.get(
            "goalName", "Goal")
        target_amount = float(
            data.get("targetAmount", 0))
        current_progress = float(
            data.get("currentProgress", 0))
        months = int(data.get("months", 12))
        monthly_income = float(
            data.get("monthlyIncome", 0))
        monthly_expenses = float(
            data.get("monthlyExpenses", 0))

        if target_amount <= 0 or months <= 0:
            return jsonify({
                "error":
                    "Invalid target or months"
            }), 400

        remaining = max(
            target_amount - current_progress, 0)
        monthly_contribution = (
            data.get("monthlyContribution")
            or remaining / months)
        monthly_contribution = float(
            monthly_contribution)

        # Risk profile
        risk_profile, max_risk_score = (
            get_risk_profile(months))

        # Get suitable investments
        suggestions = get_suitable_investments(
            months, max_risk_score,
            monthly_contribution)

        # SIP projection for goal achievement
        projections = []
        for inv in suggestions:
            fv_min = calculate_sip_future_value(
                monthly_contribution,
                inv["minReturn"], months)
            fv_max = calculate_sip_future_value(
                monthly_contribution,
                inv["maxReturn"], months)
            avg_fv = (fv_min + fv_max) / 2
            total_invested = (
                monthly_contribution * months)
            goal_achievable = avg_fv >= remaining

            projections.append({
                "investmentName": inv["name"],
                "monthlyInvestment":
                    monthly_contribution,
                "totalInvested":
                    round(total_invested, 2),
                "projectedMin":
                    round(fv_min, 2),
                "projectedMax":
                    round(fv_max, 2),
                "avgProjected":
                    round(avg_fv, 2),
                "estimatedReturns": round(
                    avg_fv - total_invested, 2),
                "goalAchievable":
                    goal_achievable,
                "shortfall": round(
                    max(remaining - avg_fv, 0),
                    2),
                "verdict":
                    "Goal achievable!"
                    if goal_achievable
                    else "Increase monthly "
                         "contribution."
            })

        # Advice based on timeline
        if months <= 12:
            advice = (
                "Short-term goal: Use FD/RD "
                "for capital safety.")
        elif months <= 36:
            advice = (
                "Medium-term: Mix of Debt MF "
                "and SIP recommended.")
        else:
            advice = (
                "Long-term: Equity SIP and "
                "Index Funds are best bet.")

        # Recommendations
        available = max(
            monthly_income - monthly_expenses, 0)
        savings_rate = (
            available / monthly_income * 100
            if monthly_income > 0 else 0)
        recommendations = (
            generate_recommendations(
                monthly_income,
                savings_rate, 0,
                risk_profile, available))

        return jsonify({
            "success": True,
            "userId": user_id,
            "goalName": goal_name,
            "targetAmount": target_amount,
            "currentProgress": current_progress,
            "remainingAmount": remaining,
            "monthsLeft": months,
            "monthlyContribution":
                monthly_contribution,
            "riskProfile": risk_profile,
            "suggestions": suggestions,
            "projections": projections,
            "advice": advice,
            "taxTip":
                "Consider ELSS Mutual Fund "
                "for 80C tax deduction "
                "(up to Rs.1.5L).",
            "recommendations": recommendations,
            "generatedAt":
                datetime.now().isoformat()
        })

    except Exception as e:
        return jsonify({
            "success": False,
            "error": str(e)
        }), 500

# ==========================================
# ENDPOINT 2: APPLY ALL 7 FINANCIAL RULES
# POST /investment/financial-rules
# ==========================================

@investment_bp.route(
    '/financial-rules', methods=['POST'])
def apply_financial_rules():
    try:
        data = request.get_json()
        if not data:
            return jsonify({
                "error": "No data provided"
            }), 400

        user_id = data.get("userId", 0)
        monthly_income = float(
            data.get("monthlyIncome", 0))
        monthly_expenses = float(
            data.get("monthlyExpenses", 0))
        total_savings = float(
            data.get("totalSavings", 0))
        monthly_rent = float(
            data.get("monthlyRent", 0))
        entertainment = float(
            data.get("entertainmentSpend", 0))
        shopping = float(
            data.get("shoppingSpend", 0))
        car_price = float(
            data.get("carPrice", 500000))
        interest_rate = float(
            data.get("interestRate", 10.0))

        rules = {}

        # Rule 1 — 50/30/20
        rules["rule1_50_30_20"] = (
            apply_50_30_20(
                monthly_income,
                monthly_expenses))

        # Rule 2 — 4% Rule
        rules["rule2_4_percent"] = (
            apply_4_percent_rule(
                total_savings,
                monthly_expenses))

        # Rule 3 — Emergency Fund
        rules["rule3_emergency_fund"] = (
            apply_emergency_fund_rule(
                monthly_expenses,
                total_savings))

        # Rule 4 — Rent Rule
        rules["rule4_rent"] = (
            apply_rent_rule(
                monthly_income,
                monthly_rent))

        # Rule 5 — 2x Investing
        rules["rule5_2x_investing"] = (
            apply_2x_investing_rule(
                monthly_income,
                entertainment,
                shopping))

        # Rule 6 — Car Loan
        rules["rule6_car_loan"] = (
            apply_car_loan_rule(
                monthly_income,
                car_price))

        # Rule 7 — Rule of 72
        rules["rule7_rule_of_72"] = (
            apply_rule_of_72(
                interest_rate,
                total_savings))

        # Overall score
        followed = 0
        violated = 0

        if rules["rule1_50_30_20"][
                "status"] == "ON_TRACK":
            followed += 1
        else:
            violated += 1

        if rules["rule3_emergency_fund"][
                "status"] in [
                    "FULLY_FUNDED",
                    "PARTIALLY_FUNDED"]:
            followed += 1
        else:
            violated += 1

        if rules["rule4_rent"][
                "isCompliant"]:
            followed += 1
        else:
            violated += 1

        total = followed + violated
        score = (
            followed / total * 100
            if total > 0 else 0)

        if score >= 80:
            overall = "EXCELLENT"
        elif score >= 60:
            overall = "GOOD"
        elif score >= 40:
            overall = "AVERAGE"
        else:
            overall = "NEEDS_IMPROVEMENT"

        return jsonify({
            "success": True,
            "userId": user_id,
            "rules": rules,
            "summary": {
                "rulesFollowed": followed,
                "rulesViolated": violated,
                "overallScore": round(score, 1),
                "overallStatus": overall,
                "recommendation":
                    "Great financial discipline!"
                    if score >= 80
                    else "Focus on violated rules."
            },
            "generatedAt":
                datetime.now().isoformat()
        })

    except Exception as e:
        return jsonify({
            "success": False,
            "error": str(e)
        }), 500

# ==========================================
# ENDPOINT 3: PORTFOLIO ANALYSIS
# POST /investment/portfolio-analysis
# ==========================================

@investment_bp.route(
    '/portfolio-analysis', methods=['POST'])
def portfolio_analysis():
    try:
        data = request.get_json()
        if not data:
            return jsonify({
                "error": "No data provided"
            }), 400

        user_id = data.get("userId", 0)
        holdings = data.get("holdings", [])
        monthly_income = float(
            data.get("monthlyIncome", 0))
        goals = data.get("goals", [])

        if not holdings:
            return jsonify({
                "success": True,
                "userId": user_id,
                "message":
                    "No holdings to analyse.",
                "analysis": {}
            })

        # Build DataFrame
        df = pd.DataFrame(holdings)

        # Portfolio metrics
        total_invested = float(
            df["investedValue"].sum()
            if "investedValue" in df
            else 0)
        current_value = float(
            df["currentValue"].sum()
            if "currentValue" in df
            else 0)
        total_pnl = current_value - total_invested
        pnl_pct = (
            total_pnl / total_invested * 100
            if total_invested > 0 else 0)

        # Sector concentration (simplified)
        stock_count = len(df)
        avg_allocation = (
            100 / stock_count
            if stock_count > 0 else 0)

        # Diversification score
        if stock_count >= 10:
            diversification = "EXCELLENT"
            div_score = 100
        elif stock_count >= 7:
            diversification = "GOOD"
            div_score = 75
        elif stock_count >= 5:
            diversification = "AVERAGE"
            div_score = 50
        else:
            diversification = "POOR"
            div_score = 25

        # Goal mapping
        goal_analysis = []
        for goal in goals:
            goal_target = float(
                goal.get("targetAmount", 0))
            goal_savings = float(
                goal.get("progress", 0))
            goal_name = goal.get(
                "goalName", "Goal")
            total_towards = (
                goal_savings + current_value)
            progress_pct = (
                total_towards / goal_target * 100
                if goal_target > 0 else 0)

            goal_analysis.append({
                "goalName": goal_name,
                "targetAmount": goal_target,
                "goalSavings": goal_savings,
                "portfolioContribution":
                    round(current_value, 2),
                "totalTowardsGoal": round(
                    total_towards, 2),
                "progressPercentage": round(
                    progress_pct, 2),
                "status":
                    "ACHIEVED"
                    if progress_pct >= 100
                    else "IN_PROGRESS"
            })

        # Recommendations
        recs = []
        if stock_count < 5:
            recs.append(
                "Add more stocks to "
                "diversify portfolio.")
        if pnl_pct < 0:
            recs.append(
                "Portfolio is in loss. "
                "Review underperforming stocks.")
        if total_invested > monthly_income * 6:
            recs.append(
                "Good investment amount! "
                "Maintain regular SIP.")
        recs.append(
            "Rebalance portfolio every 6 months.")

        return jsonify({
            "success": True,
            "userId": user_id,
            "portfolioMetrics": {
                "totalStocks": stock_count,
                "totalInvested":
                    round(total_invested, 2),
                "currentValue":
                    round(current_value, 2),
                "totalPnl": round(total_pnl, 2),
                "pnlPercentage":
                    round(pnl_pct, 2),
                "isProfitable": total_pnl >= 0,
                "diversificationScore":
                    div_score,
                "diversificationStatus":
                    diversification,
                "avgStockAllocation": round(
                    avg_allocation, 2)
            },
            "goalAnalysis": goal_analysis,
            "recommendations": recs,
            "generatedAt":
                datetime.now().isoformat()
        })

    except Exception as e:
        return jsonify({
            "success": False,
            "error": str(e)
        }), 500