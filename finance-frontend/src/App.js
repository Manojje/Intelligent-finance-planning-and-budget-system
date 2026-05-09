// ==========================================
// App.js — Main Router
// Intelligent Financial Planning System
// ==========================================

import React from 'react';
import {
    BrowserRouter as Router,
    Routes, Route, Navigate
} from 'react-router-dom';
import { getCurrentUser }
    from './services/authService';

import { SettingsProvider }
    from './context/SettingsContext';

import ProfilePage
    from './pages/ProfilePage';
import SettingsPage
    from './pages/SettingsPage';
import Sidebar from './components/Sidebar';
import Navbar  from './components/Navbar';

import LandingPage
    from './pages/LandingPage';
import LoginPage
    from './pages/LoginPage';
import RegisterPage
    from './pages/RegisterPage';
import DashboardPage
    from './pages/DashboardPage';
import IncomePage
    from './pages/IncomePage';
import ExpensePage
    from './pages/ExpensePage';
import GoalPage
    from './pages/GoalPage';
import AnalyticsPage
    from './pages/AnalyticsPage';
import AIInsightsPage
    from './pages/AIInsightsPage';
import FinancialRulesPage
    from './pages/FinancialRulesPage';
import InvestmentSuggestionsPage
    from './pages/InvestmentSuggestionsPage';
import DematPortfolioPage
    from './pages/DematPortfolioPage';

import './styles/global.css';
import './styles/Auth.css';
import './styles/Sidebar.css';
import './styles/Dashboard.css';
import './styles/Charts.css';

// ==========================================
// PROTECTED ROUTE
// ==========================================

const ProtectedRoute = ({ children }) => {
    const user = getCurrentUser();
    if (!user) {
        return <Navigate to="/login" replace />;
    }
    return children;
};

// ==========================================
// LAYOUT WRAPPER
// ==========================================

const AppLayout = ({ children }) => (
    <div style={{
        display: 'flex',
        minHeight: '100vh',
        backgroundColor: 'var(--background)',
    }}>
        <Sidebar />
        <div style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            minWidth: 0,
            marginLeft: '260px',
        }}>
            <Navbar />
            <main style={{
                flex: 1,
                padding: '2rem',
                overflowY: 'auto',
            }}>
                {children}
            </main>
        </div>
    </div>
);

// ==========================================
// APP COMPONENT
// ==========================================

function App() {
    return (
        <SettingsProvider>
            <Router>
                <Routes>

                    {/* ====================
                        LANDING
                        Public, full-screen,
                        no sidebar/navbar
                    ==================== */}

                    <Route
                        path="/landing"
                        element={<LandingPage />}
                    />

                    {/* ====================
                        PUBLIC ROUTES
                    ==================== */}

                    <Route
                        path="/login"
                        element={<LoginPage />}
                    />
                    <Route
                        path="/register"
                        element={<RegisterPage />}
                    />

                    {/* ====================
                        PROTECTED ROUTES
                    ==================== */}

                    <Route path="/profile"
                        element={
                            <ProtectedRoute>
                                <AppLayout>
                                    <ProfilePage />
                                </AppLayout>
                            </ProtectedRoute>
                        }
                    />
                    <Route path="/settings"
                        element={
                            <ProtectedRoute>
                                <AppLayout>
                                    <SettingsPage />
                                </AppLayout>
                            </ProtectedRoute>
                        }
                    />
                    <Route path="/dashboard"
                        element={
                            <ProtectedRoute>
                                <AppLayout>
                                    <DashboardPage />
                                </AppLayout>
                            </ProtectedRoute>
                        }
                    />
                    <Route path="/income"
                        element={
                            <ProtectedRoute>
                                <AppLayout>
                                    <IncomePage />
                                </AppLayout>
                            </ProtectedRoute>
                        }
                    />
                    <Route path="/expenses"
                        element={
                            <ProtectedRoute>
                                <AppLayout>
                                    <ExpensePage />
                                </AppLayout>
                            </ProtectedRoute>
                        }
                    />
                    <Route path="/goals"
                        element={
                            <ProtectedRoute>
                                <AppLayout>
                                    <GoalPage />
                                </AppLayout>
                            </ProtectedRoute>
                        }
                    />
                    <Route path="/analytics"
                        element={
                            <ProtectedRoute>
                                <AppLayout>
                                    <AnalyticsPage />
                                </AppLayout>
                            </ProtectedRoute>
                        }
                    />
                    <Route path="/ai-insights"
                        element={
                            <ProtectedRoute>
                                <AppLayout>
                                    <AIInsightsPage />
                                </AppLayout>
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/financial-rules"
                        element={
                            <ProtectedRoute>
                                <AppLayout>
                                    <FinancialRulesPage />
                                </AppLayout>
                            </ProtectedRoute>
                        }
                    />
                    <Route path="/investments"
                        element={
                            <ProtectedRoute>
                                <AppLayout>
                                    <InvestmentSuggestionsPage />
                                </AppLayout>
                            </ProtectedRoute>
                        }
                    />
                    <Route path="/demat"
                        element={
                            <ProtectedRoute>
                                <AppLayout>
                                    <DematPortfolioPage />
                                </AppLayout>
                            </ProtectedRoute>
                        }
                    />

                    {/* ====================
                        REDIRECTS
                        ✅ / → /landing
                        ✅ unknown → /landing
                    ==================== */}

                    <Route
                        path="/"
                        element={
                            <Navigate
                                to="/landing"
                                replace
                            />
                        }
                    />
                    <Route
                        path="*"
                        element={
                            <Navigate
                                to="/landing"
                                replace
                            />
                        }
                    />

                </Routes>
            </Router>
        </SettingsProvider>
    );
}

export default App;