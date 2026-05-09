// ==========================================
// Investment Service
// Intelligent Financial Planning System
// ==========================================

import api from './api';
import { mlApi } from './api';

// ==========================================
// GET INVESTMENT SUGGESTIONS FOR GOAL
// ==========================================

export const getInvestmentSuggestions = async (
    userId, goalId) => {
    try {
        const response = await api.get(
            `/api/investments/suggestions`
            + `/${userId}/${goalId}`
        );
        return response.data;
    } catch (error) {
        throw handleError(error);
    }
};

// ==========================================
// GET SUGGESTIONS FOR ALL GOALS
// ==========================================

export const getAllGoalSuggestions = async (
    userId) => {
    try {
        const response = await api.get(
            `/api/investments/all-goals/${userId}`
        );
        return response.data;
    } catch (error) {
        throw handleError(error);
    }
};

// ==========================================
// GET ML INVESTMENT SUGGESTIONS
// ==========================================

export const getMLInvestmentSuggestions =
    async (
        userId,
        goalName,
        targetAmount,
        currentProgress,
        months,
        monthlyIncome,
        monthlyExpenses,
        monthlyContribution) => {
    try {
        const response = await mlApi.post(
            '/investment/suggest',
            {
                userId,
                goalName,
                targetAmount,
                currentProgress,
                months,
                monthlyIncome,
                monthlyExpenses,
                monthlyContribution
            }
        );
        return response.data;
    } catch (error) {
        // Fallback to Spring Boot
        try {
            const goals = await api.get(
                `/api/goals/user/${userId}`
            );
            const goal = goals.data
                ?.goals?.find(
                g => g.goalName === goalName);
            if (goal) {
                return await getInvestmentSuggestions(
                    userId, goal.id);
            }
        } catch (fallbackError) {
            throw handleError(error);
        }
        throw handleError(error);
    }
};

// ==========================================
// GET PORTFOLIO ANALYSIS FROM ML
// ==========================================

export const getPortfolioAnalysis = async (
    userId,
    holdings,
    monthlyIncome,
    goals) => {
    try {
        const response = await mlApi.post(
            '/investment/portfolio-analysis',
            {
                userId,
                holdings,
                monthlyIncome,
                goals
            }
        );
        return response.data;
    } catch (error) {
        throw handleError(error);
    }
};

// ==========================================
// ANGEL ONE — LOGIN
// ==========================================

export const angelOneLogin = async (
    clientId,
    password,
    apiKey,
    totpSecret) => {
    try {
        const response = await api.post(
            '/api/angelone/auth/login',
            {
                clientId,
                password,
                apiKey,
                totpSecret
            }
        );
        return response.data;
    } catch (error) {
        throw handleError(error);
    }
};

// ==========================================
// ANGEL ONE — LOGOUT
// ==========================================

export const angelOneLogout = async () => {
    try {
        const response = await api.post(
            '/api/angelone/auth/logout'
        );
        // Clear stored token
        localStorage.removeItem(
            'angelOneToken');
        return response.data;
    } catch (error) {
        throw handleError(error);
    }
};

// ==========================================
// ANGEL ONE — GET TOKEN STATUS
// ==========================================

export const getAngelOneStatus = async () => {
    try {
        const response = await api.get(
            '/api/angelone/auth/status'
        );
        return response.data;
    } catch (error) {
        throw handleError(error);
    }
};

// ==========================================
// ANGEL ONE — GET HOLDINGS
// ==========================================

export const getHoldings = async (
    jwtToken) => {
    try {
        const headers = jwtToken
            ? { 'Angel-Token': jwtToken }
            : {};
        const response = await api.get(
            '/api/angelone/portfolio/holdings',
            { headers }
        );
        return response.data;
    } catch (error) {
        throw handleError(error);
    }
};

// ==========================================
// ANGEL ONE — GET POSITIONS
// ==========================================

export const getPositions = async (
    jwtToken) => {
    try {
        const headers = jwtToken
            ? { 'Angel-Token': jwtToken }
            : {};
        const response = await api.get(
            '/api/angelone/portfolio/positions',
            { headers }
        );
        return response.data;
    } catch (error) {
        throw handleError(error);
    }
};

// ==========================================
// ANGEL ONE — GET FUNDS
// ==========================================

export const getFunds = async (jwtToken) => {
    try {
        const headers = jwtToken
            ? { 'Angel-Token': jwtToken }
            : {};
        const response = await api.get(
            '/api/angelone/portfolio/funds',
            { headers }
        );
        return response.data;
    } catch (error) {
        throw handleError(error);
    }
};

// ==========================================
// ANGEL ONE — GET PORTFOLIO SUMMARY
// ==========================================

export const getPortfolioSummary = async (
    jwtToken) => {
    try {
        const headers = jwtToken
            ? { 'Angel-Token': jwtToken }
            : {};
        const response = await api.get(
            '/api/angelone/portfolio/summary',
            { headers }
        );
        return response.data;
    } catch (error) {
        throw handleError(error);
    }
};

// ==========================================
// ANGEL ONE — GET P&L
// ==========================================

export const getProfitLoss = async (
    jwtToken) => {
    try {
        const headers = jwtToken
            ? { 'Angel-Token': jwtToken }
            : {};
        const response = await api.get(
            '/api/angelone/portfolio/pnl',
            { headers }
        );
        return response.data;
    } catch (error) {
        throw handleError(error);
    }
};

// ==========================================
// ANGEL ONE — GET ORDER BOOK
// ==========================================

export const getOrderBook = async (
    jwtToken) => {
    try {
        const headers = jwtToken
            ? { 'Angel-Token': jwtToken }
            : {};
        const response = await api.get(
            '/api/angelone/orders/book',
            { headers }
        );
        return response.data;
    } catch (error) {
        throw handleError(error);
    }
};

// ==========================================
// ANGEL ONE — GET TRADE BOOK
// ==========================================

export const getTradeBook = async (
    jwtToken) => {
    try {
        const headers = jwtToken
            ? { 'Angel-Token': jwtToken }
            : {};
        const response = await api.get(
            '/api/angelone/orders/trades',
            { headers }
        );
        return response.data;
    } catch (error) {
        throw handleError(error);
    }
};

// ==========================================
// ANGEL ONE — GET MARKET INDICES
// ==========================================

export const getMarketIndices = async (
    jwtToken) => {
    try {
        const headers = jwtToken
            ? { 'Angel-Token': jwtToken }
            : {};
        const response = await api.get(
            '/api/angelone/market/indices',
            { headers }
        );
        return response.data;
    } catch (error) {
        throw handleError(error);
    }
};

// ==========================================
// ANGEL ONE — SEARCH STOCK
// ==========================================

export const searchStock = async (
    jwtToken,
    exchange,
    searchTerm) => {
    try {
        const headers = jwtToken
            ? { 'Angel-Token': jwtToken }
            : {};
        const response = await api.get(
            '/api/angelone/market/search',
            {
                headers,
                params: {
                    exchange,
                    term: searchTerm
                }
            }
        );
        return response.data;
    } catch (error) {
        throw handleError(error);
    }
};

// ==========================================
// ANGEL ONE — GET LIVE QUOTE
// ==========================================

export const getLiveQuote = async (
    jwtToken,
    exchange,
    symbolToken) => {
    try {
        const headers = jwtToken
            ? { 'Angel-Token': jwtToken }
            : {};
        const response = await api.get(
            '/api/angelone/market/quote',
            {
                headers,
                params: {
                    exchange,
                    symbolToken
                }
            }
        );
        return response.data;
    } catch (error) {
        throw handleError(error);
    }
};

// ==========================================
// ANGEL ONE — FULL DASHBOARD
// ==========================================

export const getAngelOneDashboard = async (
    jwtToken) => {
    try {
        const headers = jwtToken
            ? { 'Angel-Token': jwtToken }
            : {};
        const response = await api.get(
            '/api/angelone/dashboard',
            { headers }
        );
        return response.data;
    } catch (error) {
        throw handleError(error);
    }
};

// ==========================================
// ANGEL ONE — GOAL PROGRESS
// ==========================================

export const getGoalProgressViaPortfolio =
    async (
        jwtToken,
        goalTarget,
        goalSavings,
        goalName) => {
    try {
        const headers = jwtToken
            ? { 'Angel-Token': jwtToken }
            : {};
        const response = await api.get(
            '/api/angelone/portfolio'
            + '/goal-progress',
            {
                headers,
                params: {
                    goalTarget,
                    goalSavings,
                    goalName
                }
            }
        );
        return response.data;
    } catch (error) {
        throw handleError(error);
    }
};

// ==========================================
// ANGEL ONE TOKEN STORAGE
// ==========================================

export const saveAngelOneToken = (token) => {
    if (token) {
        localStorage.setItem(
            'angelOneToken', token);
    }
};

export const getStoredAngelOneToken = () => {
    return localStorage.getItem(
        'angelOneToken');
};

export const clearAngelOneToken = () => {
    localStorage.removeItem('angelOneToken');
};

export const isAngelOneConnected = () => {
    return !!localStorage.getItem(
        'angelOneToken');
};

// ==========================================
// FORMAT HELPERS
// ==========================================

export const formatPnL = (pnl) => {
    const formatted = new Intl.NumberFormat(
        'en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 2
    }).format(Math.abs(pnl));

    return pnl >= 0
        ? `+${formatted}`
        : `-${formatted}`;
};

export const getPnLColor = (pnl) => {
    return pnl >= 0
        ? '#10b981'
        : '#ef4444';
};

export const getPnLBackground = (pnl) => {
    return pnl >= 0
        ? '#d1fae5'
        : '#fee2e2';
};

export const formatVolume = (volume) => {
    if (volume >= 10000000) {
        return `${(volume / 10000000)
            .toFixed(2)} Cr`;
    }
    if (volume >= 100000) {
        return `${(volume / 100000)
            .toFixed(2)} L`;
    }
    if (volume >= 1000) {
        return `${(volume / 1000)
            .toFixed(2)} K`;
    }
    return volume?.toString() || '0';
};

export const formatStockPrice = (price) => {
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 2
    }).format(price);
};

// ==========================================
// RISK PROFILE HELPERS
// ==========================================

export const getRiskColor = (risk) => {
    switch (risk?.toUpperCase()) {
        case 'VERY_LOW':
            return '#10b981';
        case 'LOW':
            return '#3b82f6';
        case 'MEDIUM':
            return '#f59e0b';
        case 'HIGH':
            return '#ef4444';
        case 'VERY_HIGH':
            return '#7f1d1d';
        default:
            return '#6b7280';
    }
};

export const getRiskLabel = (profile) => {
    switch (profile?.toUpperCase()) {
        case 'CONSERVATIVE':
            return '🛡️ Conservative';
        case 'MODERATE':
            return '⚖️ Moderate';
        case 'MODERATE_AGGRESSIVE':
            return '📈 Moderate Aggressive';
        case 'AGGRESSIVE':
            return '🚀 Aggressive';
        default:
            return '⚖️ Moderate';
    }
};

// ==========================================
// ERROR HANDLER
// ==========================================

const handleError = (error) => {
    if (error.response) {
        const message =
            error.response.data?.message
            || 'Investment service failed';
        return new Error(message);
    }
    if (error.request) {
        return new Error(
            'Cannot connect to server. '
            + 'Is Spring Boot running?'
        );
    }
    return new Error(error.message);
};