// ==========================================
// Analytics Service
// Intelligent Financial Planning System
// ==========================================

import api from './api';

// ==========================================
// GET FINANCIAL HEALTH SCORE
// ==========================================

export const getFinancialHealthScore = async (
    userId) => {
    try {
        const response = await api.get(
            `/api/financial-health/${userId}`
        );
        return response.data;
    } catch (error) {
        throw handleError(error);
    }
};

// ==========================================
// GET EMERGENCY FUND INDICATOR
// ==========================================

export const getEmergencyFundIndicator = async (
    userId) => {
    try {
        const response = await api.get(
            `/api/emergency-fund/${userId}`
        );
        return response.data;
    } catch (error) {
        throw handleError(error);
    }
};

// ==========================================
// GET SMART BUDGET (50/30/20)
// ==========================================

export const getSmartBudget = async (userId) => {
    try {
        const response = await api.get(
            `/api/smart-budget/${userId}`
        );
        return response.data;
    } catch (error) {
        throw handleError(error);
    }
};

// ==========================================
// GET SAVINGS RATE
// ==========================================

export const getSavingsRate = async (userId) => {
    try {
        const response = await api.get(
            `/api/savings-rate/${userId}`
        );
        return response.data;
    } catch (error) {
        throw handleError(error);
    }
};

// ==========================================
// GET FULL DASHBOARD DATA
// ==========================================

export const getDashboardData = async (userId) => {
    try {
        const response = await api.get(
            `/api/dashboard/${userId}`
        );
        return response.data;
    } catch (error) {
        throw handleError(error);
    }
};

// ==========================================
// GET ALL ANALYTICS (parallel requests)
// ==========================================

export const getAllAnalytics = async (userId) => {
    try {
        const [
            healthScore,
            emergencyFund,
            smartBudget,
            savingsRate
        ] = await Promise.all([
            getFinancialHealthScore(userId),
            getEmergencyFundIndicator(userId),
            getSmartBudget(userId),
            getSavingsRate(userId)
        ]);

        return {
            healthScore,
            emergencyFund,
            smartBudget,
            savingsRate
        };
    } catch (error) {
        throw handleError(error);
    }
};

// ==========================================
// GET BUDGET UTILIZATION FOR CHART
// ==========================================

export const getBudgetUtilizationData = async (
    userId) => {
    try {
        const response = await api.get(
            `/api/smart-budget/${userId}`
        );

        const data = response.data;
        const allocations =
            data.allocations || {};
        const actual = data.actual || {};

        // Format for bar chart
        return [
            {
                category: 'Needs (50%)',
                budget: allocations.needs || 0,
                actual: actual.totalExpenses || 0,
                color: '#4f46e5'
            },
            {
                category: 'Wants (30%)',
                budget: allocations.wants || 0,
                actual:
                    (actual.totalExpenses || 0) * 0.3,
                color: '#10b981'
            },
            {
                category: 'Savings (20%)',
                budget: allocations.savings || 0,
                actual:
                    actual.adjustedSavings || 0,
                color: '#f59e0b'
            }
        ];
    } catch (error) {
        throw handleError(error);
    }
};

// ==========================================
// FORMAT HEALTH SCORE COLOR
// ==========================================

export const getHealthScoreColor = (status) => {
    switch (status?.toUpperCase()) {
        case 'EXCELLENT':
            return '#10b981';
        case 'GOOD':
            return '#4f46e5';
        case 'FAIR':
            return '#f59e0b';
        case 'POOR':
            return '#ef4444';
        case 'CRITICAL':
            return '#7f1d1d';
        default:
            return '#6b7280';
    }
};

// ==========================================
// FORMAT EMERGENCY FUND COLOR
// ==========================================

export const getEmergencyFundColor = (status) => {
    switch (status?.toUpperCase()) {
        case 'SAFE':
            return '#10b981';
        case 'MODERATE':
            return '#f59e0b';
        case 'AT RISK':
            return '#ef4444';
        default:
            return '#6b7280';
    }
};

// ==========================================
// FORMAT SAVINGS RATING COLOR
// ==========================================

export const getSavingsRatingColor = (rating) => {
    switch (rating?.toUpperCase()) {
        case 'EXCELLENT':
            return '#10b981';
        case 'GOOD':
            return '#4f46e5';
        case 'AVERAGE':
            return '#f59e0b';
        case 'BELOW AVERAGE':
            return '#f97316';
        case 'POOR':
            return '#ef4444';
        default:
            return '#6b7280';
    }
};

// ==========================================
// FORMAT CURRENCY (Indian Rupees)
// ==========================================

export const formatCurrency = (amount) => {
    if (amount === null || amount === undefined) {
        return '₹0';
    }
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 0
    }).format(amount);
};

// ==========================================
// FORMAT PERCENTAGE
// ==========================================

export const formatPercentage = (value) => {
    if (value === null || value === undefined) {
        return '0%';
    }
    return `${parseFloat(value).toFixed(1)}%`;
};

// ==========================================
// ERROR HANDLER
// ==========================================

const handleError = (error) => {
    if (error.response) {
        const message =
            error.response.data?.message ||
            'Analytics operation failed';
        return new Error(message);
    }
    if (error.request) {
        return new Error(
            'Cannot connect to server.'
        );
    }
    return new Error(error.message);
};