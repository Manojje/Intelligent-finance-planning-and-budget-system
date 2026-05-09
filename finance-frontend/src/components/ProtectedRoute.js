// ==========================================
// Protected Route Component
// Intelligent Financial Planning System
// ==========================================

import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { isLoggedIn } from '../services/authService';

const ProtectedRoute = ({ children }) => {

    const location = useLocation();
    const authenticated = isLoggedIn();

    // ==========================================
    // REDIRECT TO LOGIN IF NOT AUTHENTICATED
    // ==========================================

    if (!authenticated) {
        return (
            <Navigate
                to="/login"
                state={{ from: location }}
                replace
            />
        );
    }

    return children;
};

export default ProtectedRoute;