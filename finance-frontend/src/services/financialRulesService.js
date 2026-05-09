// ==========================================
// Financial Rules Service
// Intelligent Financial Planning System
// ==========================================

import api from './api';
import { mlApi } from './api';

// ==========================================
// GET ALL 7 RULES — Spring Boot
// ==========================================

export const getAllRules = async (userId) => {
    try {
        const response = await api.get(
            `/api/rules/all/${userId}`
        );
        return response.data;
    } catch (error) {
        throw handleError(error);
    }
};

// ==========================================
// GET RULES DASHBOARD — Spring Boot
// ==========================================

export const getRulesDashboard = async (
    userId) => {
    try {
        const response = await api.get(
            `/api/rules/dashboard/${userId}`
        );
        return response.data;
    } catch (error) {
        throw handleError(error);
    }
};

// ==========================================
// RULE 1 — 50/30/20
// ==========================================

export const getFiftyThirtyTwenty = async (
    userId) => {
    try {
        const response = await api.get(
            `/api/rules/50-30-20/${userId}`
        );
        return response.data;
    } catch (error) {
        throw handleError(error);
    }
};

// ==========================================
// RULE 2 — 4% RULE
// ==========================================

export const getFourPercentRule = async (
    userId) => {
    try {
        const response = await api.get(
            `/api/rules/4-percent/${userId}`
        );
        return response.data;
    } catch (error) {
        throw handleError(error);
    }
};

// ==========================================
// RULE 3 — EMERGENCY FUND
// ==========================================

export const getEmergencyFundRule = async (
    userId) => {
    try {
        const response = await api.get(
            `/api/rules/emergency-fund/${userId}`
        );
        return response.data;
    } catch (error) {
        throw handleError(error);
    }
};

// ==========================================
// RULE 4 — RENT RULE
// ==========================================

export const getRentRule = async (userId) => {
    try {
        const response = await api.get(
            `/api/rules/rent/${userId}`
        );
        return response.data;
    } catch (error) {
        throw handleError(error);
    }
};

// ==========================================
// RULE 5 — 2x INVESTING
// ==========================================

export const getTwoXInvestingRule = async (
    userId) => {
    try {
        const response = await api.get(
            `/api/rules/2x-investing/${userId}`
        );
        return response.data;
    } catch (error) {
        throw handleError(error);
    }
};

// ==========================================
// RULE 6 — 20/4/10 CAR LOAN
// ==========================================

export const getCarLoanRule = async (
    userId, carPrice = 500000) => {
    try {
        const response = await api.get(
            `/api/rules/car-loan/${userId}`,
            { params: { carPrice } }
        );
        return response.data;
    } catch (error) {
        throw handleError(error);
    }
};

// ==========================================
// RULE 7 — RULE OF 72
// ==========================================

export const getRuleOf72 = async (
    userId, rate = 10.0) => {
    try {
        const response = await api.get(
            `/api/rules/rule-of-72/${userId}`,
            { params: { rate } }
        );
        return response.data;
    } catch (error) {
        throw handleError(error);
    }
};

// ==========================================
// GET ALL RULES FROM FLASK ML
// ==========================================

export const getAllRulesFromML = async (
    userId,
    monthlyIncome,
    monthlyExpenses,
    totalSavings,
    monthlyRent = 0,
    entertainmentSpend = 0,
    shoppingSpend = 0,
    carPrice = 500000,
    interestRate = 10.0) => {
    try {
        const response = await mlApi.post(
            '/investment/financial-rules',
            {
                userId,
                monthlyIncome,
                monthlyExpenses,
                totalSavings,
                monthlyRent,
                entertainmentSpend,
                shoppingSpend,
                carPrice,
                interestRate
            }
        );
        return response.data;
    } catch (error) {
        // Fallback to Spring Boot
        try {
            return await getRulesDashboard(
                userId);
        } catch (fallbackError) {
            throw handleError(error);
        }
    }
};

// ==========================================
// FORMAT RULE STATUS COLOR
// ==========================================

export const getRuleStatusColor = (status) => {
    switch (status?.toUpperCase()) {
        case 'ON_TRACK':
        case 'COMPLIANT':
        case 'FULLY_FUNDED':
        case 'AFFORDABLE':
        case 'RETIREMENT_READY':
        case 'BALANCED':
            return '#10b981';

        case 'PARTIALLY_FUNDED':
        case 'NEEDS_MORE_SAVINGS':
        case 'HIGH_LUXURY_SPEND':
            return '#f59e0b';

        case 'OVER_BUDGET':
        case 'OVER_LIMIT':
        case 'UNDERFUNDED':
        case 'NEEDS_IMPROVEMENT':
            return '#ef4444';

        default:
            return '#6b7280';
    }
};

// ==========================================
// FORMAT RULE STATUS ICON
// ==========================================

export const getRuleStatusIcon = (status) => {
    switch (status?.toUpperCase()) {
        case 'ON_TRACK':
        case 'COMPLIANT':
        case 'FULLY_FUNDED':
        case 'AFFORDABLE':
        case 'RETIREMENT_READY':
        case 'BALANCED':
            return '✅';

        case 'PARTIALLY_FUNDED':
        case 'NEEDS_MORE_SAVINGS':
            return '⚠️';

        case 'OVER_BUDGET':
        case 'OVER_LIMIT':
        case 'UNDERFUNDED':
            return '❌';

        default:
            return 'ℹ️';
    }
};

// ==========================================
// FORMAT CURRENCY
// ==========================================

export const formatRupees = (amount) => {
    if (amount === null
        || amount === undefined) {
        return '₹0';
    }
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 0
    }).format(amount);
};

// ==========================================
// RULE DESCRIPTIONS
// ==========================================

export const RULE_DESCRIPTIONS = {
    rule1: {
        name: '50/30/20 Rule',
        icon: '📊',
        color: '#4f46e5',
        description:
            'Budget 50% needs, 30% wants, '
            + '20% savings',
        tip:
            'Track your spending by category '
            + 'to stay within limits'
    },
    rule2: {
        name: '4% Rule',
        icon: '🏖️',
        color: '#10b981',
        description:
            'Withdraw 4% of savings annually '
            + 'in retirement',
        tip:
            'Build a corpus 25x your annual '
            + 'expenses for retirement'
    },
    rule3: {
        name: '3x-6x Emergency Fund',
        icon: '🛡️',
        color: '#f59e0b',
        description:
            'Save 3-6 months of living '
            + 'expenses as emergency fund',
        tip:
            'Keep emergency fund in liquid '
            + 'FD or savings account'
    },
    rule4: {
        name: '1/3 Rent Rule',
        icon: '🏠',
        color: '#ef4444',
        description:
            'Rent should not exceed 1/3 '
            + 'of gross monthly income',
        tip:
            'If rent exceeds limit consider '
            + 'a roommate or relocation'
    },
    rule5: {
        name: '2x Investing Rule',
        icon: '💰',
        color: '#8b5cf6',
        description:
            'For every rupee spent on luxury '
            + 'invest the same amount',
        tip:
            'Creates a healthy balance between '
            + 'spending and investing'
    },
    rule6: {
        name: '20/4/10 Car Loan Rule',
        icon: '🚗',
        color: '#f97316',
        description:
            '20% down, 4yr max loan, '
            + '10% income toward car',
        tip:
            'Never take a car loan longer '
            + 'than 4 years'
    },
    rule7: {
        name: 'Rule of 72',
        icon: '📈',
        color: '#14b8a6',
        description:
            'Divide 72 by interest rate to '
            + 'find doubling time',
        tip:
            'Higher return rate = faster '
            + 'wealth doubling'
    }
};

// ==========================================
// ERROR HANDLER
// ==========================================

const handleError = (error) => {
    if (error.response) {
        const message =
            error.response.data?.message
            || 'Financial rules fetch failed';
        return new Error(message);
    }
    if (error.request) {
        return new Error(
            'Cannot connect to server.'
        );
    }
    return new Error(error.message);
};