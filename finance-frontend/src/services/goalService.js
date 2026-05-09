// ==========================================
// Goal Service
// Intelligent Financial Planning System
// ==========================================

import api from './api';

// ==========================================
// CREATE GOAL
// ==========================================

export const createGoal = async (goalData) => {
    try {
        const response = await api.post(
            '/api/goals/create',
            {
                userId: goalData.userId,
                goalName: goalData.goalName,
                targetAmount: parseFloat(
                    goalData.targetAmount),
                months: parseInt(goalData.months),
                progress: parseFloat(
                    goalData.progress) || 0.0
            }
        );
        return response.data;
    } catch (error) {
        throw handleError(error);
    }
};

// ==========================================
// GET ALL GOALS BY USER
// ==========================================

export const getGoalsByUser = async (userId) => {
    try {
        const response = await api.get(
            `/api/goals/user/${userId}`
        );
        return response.data;
    } catch (error) {
        throw handleError(error);
    }
};

// ==========================================
// GET ACTIVE GOALS
// ==========================================

export const getActiveGoals = async (userId) => {
    try {
        const response = await api.get(
            `/api/goals/user/${userId}/active`
        );
        return response.data;
    } catch (error) {
        throw handleError(error);
    }
};

// ==========================================
// UPDATE GOAL PROGRESS
// ==========================================

export const updateGoalProgress = async (
    goalId, progress) => {
    try {
        const response = await api.put(
            `/api/goals/${goalId}/progress`,
            null,
            { params: { progress } }
        );
        return response.data;
    } catch (error) {
        throw handleError(error);
    }
};

// ==========================================
// DELETE GOAL
// ==========================================

export const deleteGoal = async (goalId) => {
    try {
        const response = await api.delete(
            `/api/goals/${goalId}`
        );
        return response.data;
    } catch (error) {
        throw handleError(error);
    }
};

// ==========================================
// GET GOALS FOR PROGRESS CHART
// ==========================================

export const getGoalsForChart = async (userId) => {
    try {
        const response = await api.get(
            `/api/goals/user/${userId}`
        );

        const goals = response.data.goals || [];

        // Format for progress chart
        return goals.map((goal) => ({
            name: goal.goalName,
            target: goal.targetAmount,
            current: goal.progress,
            percentage: parseFloat(
                (
                    (goal.progress /
                        goal.targetAmount) *
                    100
                ).toFixed(1)
            ),
            monthlyContribution:
                goal.monthlyContribution,
            months: goal.months,
            status: goal.status
        }));
    } catch (error) {
        throw handleError(error);
    }
};

// ==========================================
// GOAL TYPES
// ==========================================

export const GOAL_TYPES = [
    'Emergency Fund',
    'House Down Payment',
    'Car Purchase',
    'Vacation',
    'Education',
    'Wedding',
    'Retirement',
    'Business',
    'Investment',
    'Other'
];

// ==========================================
// CALCULATE GOAL METRICS
// ==========================================

export const calculateGoalMetrics = (goal) => {
    const progressPercent =
        goal.targetAmount > 0
            ? (goal.progress / goal.targetAmount) * 100
            : 0;

    const remaining =
        goal.targetAmount - goal.progress;

    const monthsRemaining =
        goal.monthlyContribution > 0
            ? Math.ceil(
                remaining / goal.monthlyContribution
            )
            : goal.months;

    const isCompleted =
        goal.progress >= goal.targetAmount;

    const isOnTrack =
        progressPercent >=
        (100 / goal.months) *
            (goal.months - monthsRemaining);

    return {
        progressPercent: Math.min(
            parseFloat(progressPercent.toFixed(1)),
            100
        ),
        remaining: parseFloat(remaining.toFixed(2)),
        monthsRemaining,
        isCompleted,
        isOnTrack
    };
};

// ==========================================
// ERROR HANDLER
// ==========================================

const handleError = (error) => {
    if (error.response) {
        const message =
            error.response.data?.message ||
            'Goal operation failed';
        return new Error(message);
    }
    if (error.request) {
        return new Error(
            'Cannot connect to server.'
        );
    }
    return new Error(error.message);
};