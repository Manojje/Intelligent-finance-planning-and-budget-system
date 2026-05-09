// ==========================================
// Auth Service
// Intelligent Financial Planning System
// ==========================================

import api, {
    setAuthToken,
    setStoredUser,
    removeAuthToken
} from './api';

// ==========================================
// REGISTER
// ==========================================

export const register = async (userData) => {
    try {
        const response = await api.post(
            '/api/register',
            {
                name: userData.name,
                email: userData.email,
                password: userData.password,
                monthlyIncome: parseFloat(
                    userData.monthlyIncome) || 0
            }
        );
        return response.data;
    } catch (error) {
        throw handleAuthError(error);
    }
};

// ==========================================
// LOGIN
// ✅ FIX — now stores monthlyIncome so the
// Profile page loads it correctly on mount.
// Previously only userId/name/email were
// stored, so income always showed empty.
// ==========================================

export const login = async (credentials) => {
    try {
        const response = await api.post(
            '/api/login',
            {
                email: credentials.email,
                password: credentials.password
            }
        );

        const {
            token,
            userId,
            name,
            email,
            monthlyIncome   // ✅ added
        } = response.data;

        // Store token and full user data
        setAuthToken(token);
        setStoredUser({
            userId,
            name,
            email,
            monthlyIncome: monthlyIncome || 0  // ✅ added
        });

        return response.data;

    } catch (error) {
        throw handleAuthError(error);
    }
};

// ==========================================
// LOGOUT
// ==========================================

export const logout = () => {
    removeAuthToken();
    window.location.href = '/login';
};

// ==========================================
// GET CURRENT USER
// ==========================================

export const getCurrentUser = () => {
    try {
        const user = localStorage.getItem('user');
        return user ? JSON.parse(user) : null;
    } catch {
        return null;
    }
};

// ==========================================
// CHECK IF AUTHENTICATED
// ==========================================

export const isLoggedIn = () => {
    const token = localStorage.getItem('token');
    const user  = localStorage.getItem('user');
    return !!(token && user);
};

// ==========================================
// ERROR HANDLER
// ==========================================

const handleAuthError = (error) => {
    if (error.response) {
        const message =
            error.response.data?.message ||
            error.response.data?.error ||
            'Authentication failed';
        return new Error(message);
    }
    if (error.request) {
        return new Error(
            'Cannot connect to server. ' +
            'Is Spring Boot running on port 8080?'
        );
    }
    return new Error(error.message);
};