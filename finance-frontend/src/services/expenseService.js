// ==========================================
// Expense Service
// Intelligent Financial Planning System
// ==========================================

import api from './api';

// ==========================================
// ADD EXPENSE
// ==========================================

export const addExpense = async (expenseData) => {
    try {
        const response = await api.post(
            '/api/expenses/add',
            {
                userId: expenseData.userId,
                amount: parseFloat(expenseData.amount),
                category: expenseData.category,
                date: expenseData.date,
                description: expenseData.description || ''
            }
        );
        return response.data;
    } catch (error) {
        throw handleError(error);
    }
};

// ==========================================
// GET ALL EXPENSES BY USER
// ==========================================

export const getExpensesByUser = async (userId) => {
    try {
        const response = await api.get(
            `/api/expenses/user/${userId}`
        );
        return response.data;
    } catch (error) {
        throw handleError(error);
    }
};

// ==========================================
// DELETE EXPENSE
// ==========================================

export const deleteExpense = async (expenseId) => {
    try {
        const response = await api.delete(
            `/api/expenses/${expenseId}`
        );
        return response.data;
    } catch (error) {
        throw handleError(error);
    }
};

// ==========================================
// GET EXPENSES BY CATEGORY
// ==========================================

export const getExpensesByCategory = async (
    userId) => {
    try {
        const response = await api.get(
            `/api/expenses/user/${userId}/category`
        );
        return response.data;
    } catch (error) {
        throw handleError(error);
    }
};

// ==========================================
// GET MONTHLY EXPENSES
// ==========================================

export const getMonthlyExpenses = async (
    userId, month, year) => {
    try {
        const response = await api.get(
            `/api/expenses/user/${userId}/monthly`,
            { params: { month, year } }
        );
        return response.data;
    } catch (error) {
        throw handleError(error);
    }
};

// ==========================================
// GET EXPENSES FOR PIE CHART
// ==========================================

export const getExpensesForChart = async (
    userId) => {
    try {
        const response = await api.get(
            `/api/expenses/user/${userId}/category`
        );

        const categoryData =
            response.data.expensesByCategory || {};

        // Convert to chart format
        return Object.entries(categoryData).map(
            ([name, value]) => ({
                name,
                value: parseFloat(value.toFixed(2))
            })
        );
    } catch (error) {
        throw handleError(error);
    }
};

// ==========================================
// GET MONTHLY TREND DATA (for line chart)
// ==========================================

export const getMonthlyTrendData = async (
    userId) => {
    try {
        const response = await api.get(
            `/api/expenses/user/${userId}`
        );

        const expenseList =
            response.data.expenseList || [];

        // Group by month
        const monthlyMap = {};
        const monthNames = [
            'Jan', 'Feb', 'Mar', 'Apr',
            'May', 'Jun', 'Jul', 'Aug',
            'Sep', 'Oct', 'Nov', 'Dec'
        ];

        expenseList.forEach((expense) => {
            const date = new Date(expense.date);
            const monthKey = `${
                monthNames[date.getMonth()]
            } ${date.getFullYear()}`;

            if (monthlyMap[monthKey]) {
                monthlyMap[monthKey] += expense.amount;
            } else {
                monthlyMap[monthKey] = expense.amount;
            }
        });

        // Convert to chart format
        return Object.entries(monthlyMap)
            .slice(-6)
            .map(([month, amount]) => ({
                month,
                amount: parseFloat(amount.toFixed(2))
            }));

    } catch (error) {
        throw handleError(error);
    }
};

// ==========================================
// EXPENSE CATEGORIES LIST
// ==========================================

export const EXPENSE_CATEGORIES = [
    'Food',
    'Rent',
    'Transport',
    'Entertainment',
    'Shopping',
    'Utilities',
    'Healthcare',
    'Education',
    'Investment',
    'Other'
];

// ==========================================
// ERROR HANDLER
// ==========================================

const handleError = (error) => {
    if (error.response) {
        const message =
            error.response.data?.message ||
            'Expense operation failed';
        return new Error(message);
    }
    if (error.request) {
        return new Error(
            'Cannot connect to server.'
        );
    }
    return new Error(error.message);
};