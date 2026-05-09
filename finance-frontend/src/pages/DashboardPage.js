// ==========================================
// Dashboard Page
// Intelligent Financial Planning System
// ==========================================

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    FiDollarSign,
    FiCreditCard,
    FiTrendingUp,
    FiTarget,
    FiShield,
    FiActivity,
    FiPlus,
    FiArrowRight
} from 'react-icons/fi';
import StatCard from '../components/StatCard';
import LoadingSpinner from '../components/LoadingSpinner';
import AlertMessage from '../components/AlertMessage';
import ExpensePieChart from '../charts/ExpensePieChart';
import MonthlyTrendChart from '../charts/MonthlyTrendChart';
import { getCurrentUser } from '../services/authService';
import { getIncomeByUser } from '../services/incomeService';
import { getExpensesByUser, getExpensesForChart, getMonthlyTrendData } from '../services/expenseService';
import { getGoalsByUser } from '../services/goalService';
import { getFinancialHealthScore, getEmergencyFundIndicator, formatCurrency } from '../services/analyticsService';
import '../styles/Dashboard.css';

const DashboardPage = () => {

    const navigate = useNavigate();
    const user = getCurrentUser();

    // ==========================================
    // STATE
    // ==========================================

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [dashboardData, setDashboardData] =
        useState({
            totalIncome: 0,
            currentMonthIncome: 0,
            totalExpenses: 0,
            currentMonthExpenses: 0,
            savings: 0,
            savingsRate: 0,
            healthScore: null,
            emergencyFund: null,
            goals: [],
            recentExpenses: [],
            expenseChartData: [],
            trendData: []
        });

    // ==========================================
    // FETCH DASHBOARD DATA
    // ==========================================

    useEffect(() => {
        if (user?.userId) {
            fetchDashboardData();
        }
    }, []);

    const fetchDashboardData = async () => {
        setLoading(true);
        setError('');
        try {
            const userId = user.userId;

            // Parallel API calls
            const [
                incomeData,
                expenseData,
                goalsData,
                healthData,
                emergencyData,
                chartData,
                trendData
            ] = await Promise.allSettled([
                getIncomeByUser(userId),
                getExpensesByUser(userId),
                getGoalsByUser(userId),
                getFinancialHealthScore(userId),
                getEmergencyFundIndicator(userId),
                getExpensesForChart(userId),
                getMonthlyTrendData(userId)
            ]);

            // Extract values safely
            const income = incomeData.status ===
                'fulfilled'
                ? incomeData.value : {};
            const expenses = expenseData.status ===
                'fulfilled'
                ? expenseData.value : {};
            const goals = goalsData.status ===
                'fulfilled'
                ? goalsData.value : {};
            const health = healthData.status ===
                'fulfilled'
                ? healthData.value : null;
            const emergency = emergencyData.status ===
                'fulfilled'
                ? emergencyData.value : null;
            const chart = chartData.status ===
                'fulfilled'
                ? chartData.value : [];
            const trend = trendData.status ===
                'fulfilled'
                ? trendData.value : [];

            // Calculate savings
            const monthlyIncome =
                income.currentMonthIncome || 0;
            const monthlyExpenses =
                expenses.currentMonthExpenses || 0;
            const savings =
                monthlyIncome - monthlyExpenses;
            const savingsRate = monthlyIncome > 0
                ? (savings / monthlyIncome) * 100
                : 0;

            setDashboardData({
                totalIncome: income.totalIncome || 0,
                currentMonthIncome: monthlyIncome,
                totalExpenses:
                    expenses.totalExpenses || 0,
                currentMonthExpenses: monthlyExpenses,
                savings: savings,
                savingsRate: savingsRate,
                healthScore: health,
                emergencyFund: emergency,
                goals: goals.goals || [],
                recentExpenses: (
                    expenses.expenseList || []
                ).slice(0, 5),
                expenseChartData: chart,
                trendData: trend
            });

        } catch (err) {
            setError(
                'Failed to load dashboard data');
        } finally {
            setLoading(false);
        }
    };

    // ==========================================
    // HEALTH SCORE COLOR
    // ==========================================

    const getScoreColor = (status) => {
        switch (status?.toUpperCase()) {
            case 'EXCELLENT': return '#10b981';
            case 'GOOD':      return '#4f46e5';
            case 'FAIR':      return '#f59e0b';
            case 'POOR':      return '#ef4444';
            default:          return '#6b7280';
        }
    };

    // ==========================================
    // EMERGENCY FUND COLOR
    // ==========================================

    const getEmergencyColor = (status) => {
        switch (status?.toUpperCase()) {
            case 'SAFE':     return '#10b981';
            case 'MODERATE': return '#f59e0b';
            case 'AT RISK':  return '#ef4444';
            default:         return '#6b7280';
        }
    };

    // ==========================================
    // LOADING STATE
    // ==========================================

    if (loading) {
        return (
            <LoadingSpinner
                message="Loading your dashboard..."
                fullPage={false}
            />
        );
    }

    const {
        currentMonthIncome,
        currentMonthExpenses,
        savings,
        savingsRate,
        healthScore,
        emergencyFund,
        goals,
        recentExpenses,
        expenseChartData,
        trendData
    } = dashboardData;

    // ==========================================
    // RENDER
    // ==========================================

    return (
        <div>

            {/* Page Header */}
            <div style={{
                marginBottom: '2rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between'
            }}>
                <div>
                    <h2 style={{
                        fontSize:
                            'var(--font-size-2xl)',
                        fontWeight: '700',
                        color: 'var(--gray-900)'
                    }}>
                        Good {getGreeting()},{' '}
                        {user?.name?.split(' ')[0]}!
                        👋
                    </h2>
                    <p style={{
                        color: 'var(--gray-500)',
                        fontSize:
                            'var(--font-size-sm)',
                        marginTop: '4px'
                    }}>
                        Here's your financial
                        overview for this month
                    </p>
                </div>
                <button
                    className="btn btn-primary"
                    onClick={() =>
                        navigate('/expenses')}
                >
                    <FiPlus size={16} />
                    Add Expense
                </button>
            </div>

            {/* Error */}
            {error && (
                <AlertMessage
                    type="error"
                    message={error}
                    onClose={() => setError('')}
                />
            )}

            {/* Stat Cards Row */}
            <div className="grid-4"
                style={{ marginBottom: '2rem' }}>

                <StatCard
                    title="Monthly Income"
                    value={formatCurrency(
                        currentMonthIncome)}
                    subtitle="This month"
                    icon={<FiDollarSign />}
                    color="#10b981"
                    bgColor="#d1fae5"
                    onClick={() =>
                        navigate('/income')}
                />

                <StatCard
                    title="Monthly Expenses"
                    value={formatCurrency(
                        currentMonthExpenses)}
                    subtitle="This month"
                    icon={<FiCreditCard />}
                    color="#ef4444"
                    bgColor="#fee2e2"
                    onClick={() =>
                        navigate('/expenses')}
                />

                <StatCard
                    title="Monthly Savings"
                    value={formatCurrency(savings)}
                    subtitle={`${savingsRate.toFixed(1)}% savings rate`}
                    icon={<FiTrendingUp />}
                    color="#4f46e5"
                    bgColor="#eef2ff"
                    trend={
                        savings > 0 ? 'up' : 'down'}
                    trendValue={`${Math.abs(savingsRate).toFixed(1)}%`}
                />

                <StatCard
                    title="Active Goals"
                    value={goals.filter(
                        g => g.status ===
                            'IN_PROGRESS').length}
                    subtitle="In progress"
                    icon={<FiTarget />}
                    color="#f59e0b"
                    bgColor="#fef3c7"
                    onClick={() =>
                        navigate('/goals')}
                />
            </div>

            {/* Health Score + Emergency Fund Row */}
            <div className="grid-2"
                style={{ marginBottom: '2rem' }}>

                {/* Financial Health Score */}
                <div className="card">
                    <div className="card-header">
                        <h3 className="card-title">
                            <FiActivity
                                style={{
                                    marginRight:
                                        '8px',
                                    verticalAlign:
                                        'middle'
                                }}
                            />
                            Financial Health Score
                        </h3>
                        <button
                            className="btn btn-outline btn-sm"
                            onClick={() =>
                                navigate(
                                    '/analytics')}
                        >
                            Details
                            <FiArrowRight size={14} />
                        </button>
                    </div>

                    {healthScore ? (
                        <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '2rem'
                        }}>
                            {/* Score Circle */}
                            <div style={{
                                width: '100px',
                                height: '100px',
                                borderRadius: '50%',
                                border: `6px solid ${
                                    getScoreColor(
                                        healthScore
                                            .healthStatus)
                                }`,
                                display: 'flex',
                                flexDirection:
                                    'column',
                                alignItems: 'center',
                                justifyContent:
                                    'center',
                                flexShrink: 0,
                                backgroundColor: `${
                                    getScoreColor(
                                        healthScore
                                            .healthStatus)
                                }15`
                            }}>
                                <span style={{
                                    fontSize: '1.6rem',
                                    fontWeight: '800',
                                    color: getScoreColor(
                                        healthScore
                                            .healthStatus),
                                    lineHeight: '1'
                                }}>
                                    {healthScore
                                        .healthScore}
                                </span>
                                <span style={{
                                    fontSize: '0.65rem',
                                    color: 'var(--gray-400)',
                                    marginTop: '2px'
                                }}>
                                    / 100
                                </span>
                            </div>

                            {/* Score Details */}
                            <div style={{ flex: 1 }}>
                                <div style={{
                                    display: 'inline-block',
                                    padding:
                                        '4px 12px',
                                    borderRadius:
                                        'var(--radius-full)',
                                    backgroundColor: `${
                                        getScoreColor(
                                            healthScore
                                                .healthStatus)
                                    }20`,
                                    marginBottom:
                                        '12px'
                                }}>
                                    <span style={{
                                        fontSize:
                                            '0.8rem',
                                        fontWeight:
                                            '700',
                                        color: getScoreColor(
                                            healthScore
                                                .healthStatus)
                                    }}>
                                        {healthScore
                                            .healthStatus}
                                    </span>
                                </div>

                                {/* Breakdown */}
                                {healthScore
                                    .breakdown && (
                                    <div style={{
                                        display: 'flex',
                                        flexDirection:
                                            'column',
                                        gap: '6px'
                                    }}>
                                        {[
                                            {
                                                label:
                                                    'Savings',
                                                value:
                                                    healthScore
                                                        .breakdown
                                                        .savingsScore,
                                                max: 30
                                            },
                                            {
                                                label:
                                                    'Budget',
                                                value:
                                                    healthScore
                                                        .breakdown
                                                        .budgetScore,
                                                max: 25
                                            },
                                            {
                                                label:
                                                    'Emergency',
                                                value:
                                                    healthScore
                                                        .breakdown
                                                        .emergencyFundScore,
                                                max: 25
                                            },
                                            {
                                                label:
                                                    'Goals',
                                                value:
                                                    healthScore
                                                        .breakdown
                                                        .goalScore,
                                                max: 20
                                            }
                                        ].map(
                                            (item) => (
                                            <div
                                                key={
                                                    item
                                                        .label}
                                                style={{
                                                    display:
                                                        'flex',
                                                    alignItems:
                                                        'center',
                                                    gap:
                                                        '8px'
                                                }}
                                            >
                                                <span style={{
                                                    fontSize:
                                                        '0.7rem',
                                                    color:
                                                        'var(--gray-500)',
                                                    width:
                                                        '60px',
                                                    flexShrink: 0
                                                }}>
                                                    {item.label}
                                                </span>
                                                <div style={{
                                                    flex: 1,
                                                    height:
                                                        '6px',
                                                    backgroundColor:
                                                        'var(--gray-200)',
                                                    borderRadius:
                                                        'var(--radius-full)',
                                                    overflow:
                                                        'hidden'
                                                }}>
                                                    <div style={{
                                                        height:
                                                            '100%',
                                                        width: `${
                                                            (item.value /
                                                                item.max) *
                                                            100
                                                        }%`,
                                                        backgroundColor:
                                                            getScoreColor(
                                                                healthScore
                                                                    .healthStatus),
                                                        borderRadius:
                                                            'var(--radius-full)'
                                                    }} />
                                                </div>
                                                <span style={{
                                                    fontSize:
                                                        '0.7rem',
                                                    fontWeight:
                                                        '600',
                                                    color:
                                                        'var(--gray-600)',
                                                    width:
                                                        '30px'
                                                }}>
                                                    {item.value}/{item.max}
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    ) : (
                        <div className="empty-state">
                            <p>
                                Add transactions to
                                see your health score
                            </p>
                        </div>
                    )}
                </div>

                {/* Emergency Fund */}
                <div className="card">
                    <div className="card-header">
                        <h3 className="card-title">
                            <FiShield
                                style={{
                                    marginRight:
                                        '8px',
                                    verticalAlign:
                                        'middle'
                                }}
                            />
                            Emergency Fund
                        </h3>
                        <span style={{
                            padding: '4px 12px',
                            borderRadius:
                                'var(--radius-full)',
                            fontSize: '0.75rem',
                            fontWeight: '700',
                            backgroundColor:
                                emergencyFund
                                    ? `${getEmergencyColor(
                                        emergencyFund
                                            .safetyStatus)
                                    }20`
                                    : 'var(--gray-100)',
                            color: emergencyFund
                                ? getEmergencyColor(
                                    emergencyFund
                                        .safetyStatus)
                                : 'var(--gray-400)'
                        }}>
                            {emergencyFund
                                ?.safetyStatus ||
                                'N/A'}
                        </span>
                    </div>

                    {emergencyFund ? (
                        <div>
                            {/* Coverage Months */}
                            <div style={{
                                display: 'flex',
                                justifyContent:
                                    'space-between',
                                marginBottom: '1rem'
                            }}>
                                <div>
                                    <p style={{
                                        fontSize:
                                            '0.75rem',
                                        color:
                                            'var(--gray-400)'
                                    }}>
                                        Coverage
                                    </p>
                                    <p style={{
                                        fontSize:
                                            '1.5rem',
                                        fontWeight:
                                            '700',
                                        color: getEmergencyColor(
                                            emergencyFund
                                                .safetyStatus)
                                    }}>
                                        {emergencyFund
                                            .coverageMonths
                                            .toFixed(1)}
                                        <span style={{
                                            fontSize:
                                                '0.85rem',
                                            fontWeight:
                                                '400',
                                            color:
                                                'var(--gray-400)',
                                            marginLeft:
                                                '4px'
                                        }}>
                                            months
                                        </span>
                                    </p>
                                </div>
                                <div style={{
                                    textAlign: 'right'
                                }}>
                                    <p style={{
                                        fontSize:
                                            '0.75rem',
                                        color:
                                            'var(--gray-400)'
                                    }}>
                                        Target
                                    </p>
                                    <p style={{
                                        fontSize:
                                            '1.5rem',
                                        fontWeight:
                                            '700',
                                        color:
                                            'var(--gray-500)'
                                    }}>
                                        6
                                        <span style={{
                                            fontSize:
                                                '0.85rem',
                                            fontWeight:
                                                '400',
                                            color:
                                                'var(--gray-400)',
                                            marginLeft:
                                                '4px'
                                        }}>
                                            months
                                        </span>
                                    </p>
                                </div>
                            </div>

                            {/* Progress */}
                            <div className="progress-bar"
                                style={{
                                    marginBottom:
                                        '8px'
                                }}>
                                <div
                                    className="progress-fill"
                                    style={{
                                        width: `${Math.min(
                                            (emergencyFund
                                                .coverageMonths /
                                                6) *
                                            100,
                                            100
                                        )}%`,
                                        backgroundColor:
                                            getEmergencyColor(
                                                emergencyFund
                                                    .safetyStatus)
                                    }}
                                />
                            </div>

                            <div style={{
                                display: 'flex',
                                justifyContent:
                                    'space-between',
                                fontSize: '0.75rem',
                                color:
                                    'var(--gray-400)'
                            }}>
                                <span>
                                    Current: {formatCurrency(
                                        emergencyFund
                                            .currentSavings)}
                                </span>
                                <span>
                                    Target: {formatCurrency(
                                        emergencyFund
                                            .recommendedFund)}
                                </span>
                            </div>

                            {emergencyFund
                                .shortfall > 0 && (
                                <div style={{
                                    marginTop: '12px',
                                    padding:
                                        '8px 12px',
                                    backgroundColor:
                                        '#fef3c7',
                                    borderRadius:
                                        'var(--radius-md)',
                                    fontSize:
                                        '0.75rem',
                                    color: '#92400e'
                                }}>
                                    💡 Save{' '}
                                    {formatCurrency(
                                        emergencyFund
                                            .shortfall)}{' '}
                                    more to reach
                                    6-month coverage
                                </div>
                            )}
                        </div>
                    ) : (
                        <div className="empty-state">
                            <p>
                                Add expenses to see
                                emergency fund status
                            </p>
                        </div>
                    )}
                </div>
            </div>

            {/* Charts Row */}
            <div className="grid-2"
                style={{ marginBottom: '2rem' }}>

                {/* Expense Pie Chart */}
                <div className="card">
                    <div className="card-header">
                        <h3 className="card-title">
                            Expense Distribution
                        </h3>
                        <button
                            className="btn btn-outline btn-sm"
                            onClick={() =>
                                navigate('/analytics')}
                        >
                            Full Report
                        </button>
                    </div>
                    <ExpensePieChart
                        data={expenseChartData}
                        height={280}
                    />
                </div>

                {/* Monthly Trend Chart */}
                <div className="card">
                    <div className="card-header">
                        <h3 className="card-title">
                            Monthly Expense Trend
                        </h3>
                    </div>
                    <MonthlyTrendChart
                        data={trendData}
                        height={280}
                    />
                </div>
            </div>

            {/* Goals + Recent Transactions Row */}
            <div className="grid-2">

                {/* Goal Progress */}
                <div className="card">
                    <div className="card-header">
                        <h3 className="card-title">
                            Goal Progress
                        </h3>
                        <button
                            className="btn btn-outline btn-sm"
                            onClick={() =>
                                navigate('/goals')}
                        >
                            View All
                        </button>
                    </div>

                    {goals.length > 0 ? (
                        <div style={{
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '16px'
                        }}>
                            {goals
                                .filter(g =>
                                    g.status ===
                                    'IN_PROGRESS')
                                .slice(0, 4)
                                .map((goal) => {
                                    const pct =
                                        Math.min(
                                            (goal
                                                .progress /
                                                goal
                                                .targetAmount)
                                            * 100,
                                            100
                                        ).toFixed(1);
                                    return (
                                        <div
                                            key={
                                                goal.id}
                                        >
                                            <div style={{
                                                display:
                                                    'flex',
                                                justifyContent:
                                                    'space-between',
                                                marginBottom:
                                                    '6px'
                                            }}>
                                                <span style={{
                                                    fontSize:
                                                        '0.85rem',
                                                    fontWeight:
                                                        '500',
                                                    color:
                                                        'var(--gray-700)'
                                                }}>
                                                    {goal.goalName}
                                                </span>
                                                <span style={{
                                                    fontSize:
                                                        '0.8rem',
                                                    fontWeight:
                                                        '600',
                                                    color:
                                                        'var(--primary)'
                                                }}>
                                                    {pct}%
                                                </span>
                                            </div>
                                            <div className="progress-bar">
                                                <div
                                                    className="progress-fill progress-primary"
                                                    style={{
                                                        width: `${pct}%`
                                                    }}
                                                />
                                            </div>
                                            <div style={{
                                                display:
                                                    'flex',
                                                justifyContent:
                                                    'space-between',
                                                marginTop:
                                                    '4px',
                                                fontSize:
                                                    '0.7rem',
                                                color:
                                                    'var(--gray-400)'
                                            }}>
                                                <span>
                                                    {formatCurrency(
                                                        goal
                                                            .progress)}
                                                </span>
                                                <span>
                                                    {formatCurrency(
                                                        goal
                                                            .targetAmount)}
                                                </span>
                                            </div>
                                        </div>
                                    );
                                })}
                        </div>
                    ) : (
                        <div className="empty-state">
                            <p>No active goals</p>
                            <button
                                className="btn btn-primary btn-sm"
                                style={{
                                    marginTop: '12px'
                                }}
                                onClick={() =>
                                    navigate('/goals')}
                            >
                                <FiPlus size={14} />
                                Create Goal
                            </button>
                        </div>
                    )}
                </div>

                {/* Recent Transactions */}
                <div className="card">
                    <div className="card-header">
                        <h3 className="card-title">
                            Recent Transactions
                        </h3>
                        <button
                            className="btn btn-outline btn-sm"
                            onClick={() =>
                                navigate('/expenses')}
                        >
                            View All
                        </button>
                    </div>

                    {recentExpenses.length > 0 ? (
                        <div style={{
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '12px'
                        }}>
                            {recentExpenses.map(
                                (expense) => (
                                <div
                                    key={expense.id}
                                    style={{
                                        display:
                                            'flex',
                                        alignItems:
                                            'center',
                                        justifyContent:
                                            'space-between',
                                        padding:
                                            '8px 0',
                                        borderBottom:
                                            '1px solid var(--gray-100)'
                                    }}
                                >
                                    <div style={{
                                        display:
                                            'flex',
                                        alignItems:
                                            'center',
                                        gap: '12px'
                                    }}>
                                        <div style={{
                                            width:
                                                '36px',
                                            height:
                                                '36px',
                                            borderRadius:
                                                'var(--radius-md)',
                                            backgroundColor:
                                                'var(--primary-bg)',
                                            display:
                                                'flex',
                                            alignItems:
                                                'center',
                                            justifyContent:
                                                'center',
                                            fontSize:
                                                '1rem'
                                        }}>
                                            {getCategoryEmoji(
                                                expense
                                                    .category)}
                                        </div>
                                        <div>
                                            <p style={{
                                                fontSize:
                                                    '0.85rem',
                                                fontWeight:
                                                    '500',
                                                color:
                                                    'var(--gray-700)'
                                            }}>
                                                {expense
                                                    .category}
                                            </p>
                                            <p style={{
                                                fontSize:
                                                    '0.7rem',
                                                color:
                                                    'var(--gray-400)'
                                            }}>
                                                {expense
                                                    .date}
                                            </p>
                                        </div>
                                    </div>
                                    <span style={{
                                        fontSize:
                                            '0.9rem',
                                        fontWeight:
                                            '600',
                                        color:
                                            'var(--danger)'
                                    }}>
                                        -{formatCurrency(
                                            expense
                                                .amount)}
                                    </span>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="empty-state">
                            <p>
                                No recent transactions
                            </p>
                            <button
                                className="btn btn-primary btn-sm"
                                style={{
                                    marginTop: '12px'
                                }}
                                onClick={() =>
                                    navigate(
                                        '/expenses')}
                            >
                                <FiPlus size={14} />
                                Add Expense
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

// ==========================================
// HELPER FUNCTIONS
// ==========================================

const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 17) return 'Good Afternoon';
    return 'Good Evening';
};

const getCategoryEmoji = (category) => {
    const emojis = {
        Food: '🍔',
        Rent: '🏠',
        Transport: '🚗',
        Entertainment: '🎬',
        Shopping: '🛍️',
        Utilities: '💡',
        Healthcare: '🏥',
        Education: '📚',
        Investment: '📈',
        Other: '💰'
    };
    return emojis[category] || '💰';
};

export default DashboardPage;