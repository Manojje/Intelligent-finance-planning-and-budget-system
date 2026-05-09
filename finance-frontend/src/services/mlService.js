// ==========================================
// ML Service
// Intelligent Financial Planning System
// ==========================================

import { mlApi } from './api';
import api from './api';

// ==========================================
// PREDICT NEXT MONTH EXPENSES
// ==========================================

export const predictExpenses = async (userId) => {
    try {
        // Get expense history from Spring Boot
        const expenseResponse = await api.get(
            `/api/expenses/user/${userId}`
        );

        const incomeResponse = await api.get(
            `/api/income/user/${userId}`
        );

        const expenseList =
            expenseResponse.data.expenseList || [];
        const monthlyIncome =
            incomeResponse.data.currentMonthIncome ||
            0;
        const categoryTotals =
            expenseResponse.data.expensesByCategory ||
            {};

        // Call Flask ML API
        const mlResponse = await mlApi.post(
            '/predict-expense',
            {
                userId: userId,
                monthlyIncome: monthlyIncome,
                expenseHistory: expenseList.map(
                    (e) => ({
                        amount: e.amount,
                        category: e.category,
                        date: e.date,
                        description:
                            e.description || ''
                    })
                ),
                categoryTotals: categoryTotals
            }
        );

        return mlResponse.data;

    } catch (error) {
        // Fallback to Spring Boot ML endpoint
        try {
            const fallbackResponse = await api.get(
                `/api/ml/predict-expense/${userId}`
            );
            return fallbackResponse.data;
        } catch (fallbackError) {
            throw handleError(error);
        }
    }
};

// ==========================================
// DETECT ANOMALIES
// ==========================================

export const detectAnomalies = async (userId) => {
    try {
        // Get data from Spring Boot
        const expenseResponse = await api.get(
            `/api/expenses/user/${userId}`
        );

        const incomeResponse = await api.get(
            `/api/income/user/${userId}`
        );

        const expenseList =
            expenseResponse.data.expenseList || [];
        const currentMonthExpenses =
            expenseResponse.data
                .currentMonthExpenses || 0;
        const monthlyIncome =
            incomeResponse.data.currentMonthIncome ||
            0;

        // Call Flask ML API
        const mlResponse = await mlApi.post(
            '/detect-anomaly',
            {
                userId: userId,
                monthlyIncome: monthlyIncome,
                currentMonthExpenses:
                    currentMonthExpenses,
                expenseHistory: expenseList.map(
                    (e) => ({
                        amount: e.amount,
                        category: e.category,
                        date: e.date
                    })
                )
            }
        );

        return mlResponse.data;

    } catch (error) {
        throw handleError(error);
    }
};

// ==========================================
// GET FINANCIAL HEALTH SCORE FROM ML
// ==========================================

export const getMLFinancialScore = async (
    userId) => {
    try {
        // Get analytics from Spring Boot
        const savingsResponse = await api.get(
            `/api/savings-rate/${userId}`
        );

        const categoryResponse = await api.get(
            `/api/expenses/user/${userId}/category`
        );

        const savingsData = savingsResponse.data;
        const categoryData =
            categoryResponse.data
                .expensesByCategory || {};

        // Call Flask ML API
        const mlResponse = await mlApi.post(
            '/financial-score',
            {
                userId: userId,
                monthlyIncome:
                    savingsData.monthlyIncome || 0,
                totalExpenses:
                    savingsData.monthlyExpenses || 0,
                savings:
                    savingsData.monthlySavings || 0,
                savingsRate:
                    savingsData.savingsRate || 0,
                categoryExpenses: categoryData,
                monthsOfData: 6
            }
        );

        return mlResponse.data;

    } catch (error) {
        throw handleError(error);
    }
};

// ==========================================
// GET ALL ML INSIGHTS
// ==========================================

export const getAllMLInsights = async (userId) => {
    try {
        const [
            prediction,
            anomaly,
            healthScore
        ] = await Promise.allSettled([
            predictExpenses(userId),
            detectAnomalies(userId),
            getMLFinancialScore(userId)
        ]);

        return {
            prediction:
                prediction.status === 'fulfilled'
                    ? prediction.value
                    : null,
            anomaly:
                anomaly.status === 'fulfilled'
                    ? anomaly.value
                    : null,
            healthScore:
                healthScore.status === 'fulfilled'
                    ? healthScore.value
                    : null,
            mlAvailable:
                prediction.status === 'fulfilled'
        };

    } catch (error) {
        throw handleError(error);
    }
};

// ==========================================
// CHECK ML SERVICE STATUS
// ==========================================

export const checkMLStatus = async () => {
    try {
        const response = await mlApi.get('/health');
        return {
            available: true,
            status: response.data
        };
    } catch {
        return {
            available: false,
            status: null
        };
    }
};

// ==========================================
// FORMAT ML RECOMMENDATIONS
// ==========================================

export const formatRecommendations = (
    recommendations) => {
    if (!recommendations ||
        !Array.isArray(recommendations)) {
        return [];
    }

    return recommendations.map((rec) => ({
        ...rec,
        priorityColor: getPriorityColor(
            rec.priority),
        priorityIcon: getPriorityIcon(
            rec.priority)
    }));
};

// ==========================================
// PRIORITY HELPERS
// ==========================================

const getPriorityColor = (priority) => {
    switch (priority?.toUpperCase()) {
        case 'CRITICAL':
            return '#ef4444';
        case 'HIGH':
            return '#f97316';
        case 'MEDIUM':
            return '#f59e0b';
        case 'LOW':
            return '#10b981';
        default:
            return '#6b7280';
    }
};

const getPriorityIcon = (priority) => {
    switch (priority?.toUpperCase()) {
        case 'CRITICAL':
            return '🚨';
        case 'HIGH':
            return '⚠️';
        case 'MEDIUM':
            return '💡';
        case 'LOW':
            return '✅';
        default:
            return 'ℹ️';
    }
};

// ==========================================
// ERROR HANDLER
// ==========================================

const handleError = (error) => {
    if (error.response) {
        const message =
            error.response.data?.message ||
            error.response.data?.error ||
            'ML service operation failed';
        return new Error(message);
    }
    if (error.request) {
        return new Error(
            'Cannot connect to ML service. ' +
            'Is Flask running on port 5000?'
        );
    }
    return new Error(error.message);
};