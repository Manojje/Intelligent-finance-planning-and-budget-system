// ==========================================
// Income Service
// Intelligent Financial Planning System
// ==========================================

import api from './api';

// ==========================================
// ADD INCOME
// POST /api/income/add
// ==========================================

export const addIncome = async (incomeData) => {
    try {
        const response = await api.post(
            '/api/income/add',
            {
                userId: incomeData.userId,
                amount: parseFloat(incomeData.amount),
                source: incomeData.source,
                // ✅ date sent as string "YYYY-MM-DD"
                // Spring auto-converts LocalDate
                date: incomeData.date
            }
        );
        return response.data;
    } catch (error) {
        throw handleError(error);
    }
};

// ==========================================
// GET ALL INCOME BY USER
// GET /api/income/user/{userId}
// ==========================================

export const getIncomeByUser = async (userId) => {
    try {
        const response = await api.get(
            `/api/income/user/${userId}`
        );
        return response.data;
    } catch (error) {
        throw handleError(error);
    }
};

// ==========================================
// UPDATE INCOME
// PUT /api/income/{id}
// ==========================================

export const updateIncome = async (id, incomeData) => {
    try {
        const response = await api.put(
            `/api/income/${id}`,
            {
                userId: incomeData.userId,
                amount: parseFloat(incomeData.amount),
                source: incomeData.source,
                date:   incomeData.date
            }
        );
        return response.data;
    } catch (error) {
        throw handleError(error);
    }
};

// ==========================================
// DELETE INCOME
// DELETE /api/income/{id}
// ==========================================

export const deleteIncome = async (id) => {
    try {
        const response = await api.delete(
            `/api/income/${id}`
        );
        return response.data;
    } catch (error) {
        throw handleError(error);
    }
};

// ==========================================
// GET MONTHLY INCOME
// ==========================================

export const getMonthlyIncome = async (
    userId, month, year) => {
    try {
        const response = await api.get(
            `/api/income/user/${userId}/monthly`,
            { params: { month, year } }
        );
        return response.data;
    } catch (error) {
        throw handleError(error);
    }
};

// ==========================================
// GET INCOME SOURCES (for charts)
// ==========================================

export const getIncomeSources = async (userId) => {
    try {
        const response = await api.get(
            `/api/income/user/${userId}`
        );
        const incomeList =
            response.data.incomeList || [];

        const sourceMap = {};
        incomeList.forEach((income) => {
            const source = income.source;
            sourceMap[source] =
                (sourceMap[source] || 0)
                + income.amount;
        });

        return Object.entries(sourceMap).map(
            ([name, value]) => ({ name, value })
        );
    } catch (error) {
        throw handleError(error);
    }
};

// ==========================================
// ERROR HANDLER
// ==========================================

const handleError = (error) => {
    if (error.response) {
        const message =
            error.response.data?.message ||
            'Income operation failed';
        return new Error(message);
    }
    if (error.request) {
        return new Error(
            'Cannot connect to server.'
        );
    }
    return new Error(error.message);
};