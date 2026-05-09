// ==========================================
// Axios Base Configuration
// Intelligent Financial Planning System
// ==========================================

import axios from 'axios';

// ==========================================
// BASE URLs
// ==========================================

const SPRING_BOOT_URL = 'http://localhost:8080';
const FLASK_ML_URL = 'http://localhost:5000';

// ==========================================
// SPRING BOOT API INSTANCE
// ==========================================

const api = axios.create({
    baseURL: SPRING_BOOT_URL,
    headers: {
        'Content-Type': 'application/json',
    },
    timeout: 10000,
});

// ==========================================
// FLASK ML API INSTANCE
// ==========================================

export const mlApi = axios.create({
    baseURL: FLASK_ML_URL,
    headers: {
        'Content-Type': 'application/json',
    },
    timeout: 15000,
});

// ==========================================
// REQUEST INTERCEPTOR
// Attach JWT token to every request
// ==========================================

api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization =
                `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// ==========================================
// RESPONSE INTERCEPTOR
// Handle token expiry and errors globally
//
// FIX: Angel One endpoints return 401 when
// the Angel One JWT expires — this should
// NOT redirect to /login (that's an app-level
// session, not the user's FinPlan session).
// Only redirect on 401 from non-Angel-One
// routes, i.e. when the app's own JWT expired.
// ==========================================

api.interceptors.response.use(
    (response) => {
        return response;
    },
    (error) => {
        const url = error.config?.url || '';
        const status = error.response?.status;

        // ✅ FIX: Only redirect to /login if
        // the 401 is from the app's own auth
        // routes — NOT from Angel One routes.
        // Angel One 401s are handled in
        // DematPortfolioPage via handleTokenExpired()
        if (status === 401) {
            const isAngelOneRoute =
                url.includes('/api/angelone/');

            if (!isAngelOneRoute) {
                // App session expired — logout
                localStorage.removeItem('token');
                localStorage.removeItem('user');
                window.location.href = '/login';
            }
            // Angel One 401 — let the calling
            // code handle it (returns requiresLogin)
        }

        // Server error
        if (status === 500) {
            console.error(
                'Server error:',
                error.response.data
            );
        }

        // Network error
        if (!error.response) {
            console.error(
                'Network error — is Spring Boot running?'
            );
        }

        return Promise.reject(error);
    }
);

// ==========================================
// AUTH HELPERS
// ==========================================

export const setAuthToken = (token) => {
    if (token) {
        localStorage.setItem('token', token);
        api.defaults.headers.common[
            'Authorization'
        ] = `Bearer ${token}`;
    }
};

export const removeAuthToken = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    delete api.defaults.headers.common['Authorization'];
};

export const getStoredUser = () => {
    try {
        const user = localStorage.getItem('user');
        return user ? JSON.parse(user) : null;
    } catch {
        return null;
    }
};

export const setStoredUser = (user) => {
    localStorage.setItem(
        'user', JSON.stringify(user));
};

export const isAuthenticated = () => {
    return !!localStorage.getItem('token');
};

export default api;