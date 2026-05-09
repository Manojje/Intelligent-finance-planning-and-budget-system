// ==========================================
// Notification Service
// Intelligent Financial Planning System
// ==========================================

import api from './api';

// ==========================================
// GET ALL NOTIFICATIONS
// GET /api/notifications/user/{userId}
// ==========================================

export const getNotifications = async (userId) => {
    try {
        const response = await api.get(
            `/api/notifications/user/${userId}`
        );
        return response.data;
    } catch (error) {
        throw handleError(error);
    }
};

// ==========================================
// GET UNREAD COUNT (lightweight)
// GET /api/notifications/user/{userId}/count
// ==========================================

export const getUnreadCount = async (userId) => {
    try {
        const response = await api.get(
            `/api/notifications/user/${userId}/count`
        );
        return response.data.unreadCount || 0;
    } catch {
        return 0;
    }
};

// ==========================================
// MARK ONE AS READ
// PUT /api/notifications/{id}/read
// ==========================================

export const markNotificationRead = async (id) => {
    try {
        await api.put(
            `/api/notifications/${id}/read`
        );
    } catch (error) {
        throw handleError(error);
    }
};

// ==========================================
// MARK ALL AS READ
// PUT /api/notifications/user/{userId}/read-all
// ==========================================

export const markAllNotificationsRead = async (
    userId) => {
    try {
        await api.put(
            `/api/notifications/user/${userId}/read-all`
        );
    } catch (error) {
        throw handleError(error);
    }
};

// ==========================================
// DELETE NOTIFICATION
// DELETE /api/notifications/{id}
// ==========================================

export const deleteNotification = async (id) => {
    try {
        await api.delete(
            `/api/notifications/${id}`
        );
    } catch (error) {
        throw handleError(error);
    }
};

// ==========================================
// GET ICON + COLOR FOR NOTIFICATION TYPE
// ==========================================

export const getNotificationStyle = (type) => {
    const styles = {
        BUDGET_EXCEEDED: {
            color:  '#991b1b',
            bg:     '#fee2e2',
            dot:    '#ef4444',
            emoji:  '⚠️',
        },
        GOAL_MILESTONE: {
            color:  '#065f46',
            bg:     '#d1fae5',
            dot:    '#10b981',
            emoji:  '🎯',
        },
        LOW_EMERGENCY_FUND: {
            color:  '#92400e',
            bg:     '#fef3c7',
            dot:    '#f59e0b',
            emoji:  '🛡️',
        },
        INCOME_ADDED: {
            color:  '#065f46',
            bg:     '#d1fae5',
            dot:    '#10b981',
            emoji:  '💰',
        },
        EXPENSE_ADDED: {
            color:  '#1e40af',
            bg:     '#dbeafe',
            dot:    '#3b82f6',
            emoji:  '💳',
        },
        ANGEL_ONE_EXPIRED: {
            color:  '#3730a3',
            bg:     '#eef2ff',
            dot:    '#4f46e5',
            emoji:  '🏦',
        },
        SYSTEM: {
            color:  '#374151',
            bg:     '#f3f4f6',
            dot:    '#6b7280',
            emoji:  'ℹ️',
        },
    };
    return styles[type] || styles.SYSTEM;
};

// ==========================================
// FORMAT RELATIVE TIME
// e.g. "2 min ago", "3 hr ago", "Yesterday"
// ==========================================

export const formatRelativeTime = (dateStr) => {
    if (!dateStr) return '';
    try {
        const date  = new Date(dateStr);
        const now   = new Date();
        const diffMs = now - date;
        const diffMin = Math.floor(
            diffMs / 60000);
        const diffHr  = Math.floor(
            diffMs / 3600000);
        const diffDay = Math.floor(
            diffMs / 86400000);

        if (diffMin < 1)  return 'Just now';
        if (diffMin < 60) return `${diffMin} min ago`;
        if (diffHr  < 24) return `${diffHr} hr ago`;
        if (diffDay === 1) return 'Yesterday';
        if (diffDay < 7)  return `${diffDay} days ago`;
        return date.toLocaleDateString('en-IN');
    } catch {
        return '';
    }
};

// ==========================================
// ERROR HANDLER
// ==========================================

const handleError = (error) => {
    if (error.response) {
        return new Error(
            error.response.data?.message
            || 'Notification operation failed');
    }
    if (error.request) {
        return new Error(
            'Cannot connect to server.');
    }
    return new Error(error.message);
};