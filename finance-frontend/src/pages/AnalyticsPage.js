// ==========================================
// Analytics Page
// Intelligent Financial Planning System
// ==========================================

import React, { useState, useEffect } from 'react';
import {
    FiRefreshCw,
    FiTrendingUp,
    FiShield,
    FiActivity,
    FiPieChart
} from 'react-icons/fi';
import {
    getAllAnalytics,
    getBudgetUtilizationData,
    getHealthScoreColor,
    getEmergencyFundColor,
    getSavingsRatingColor,
    formatCurrency,
    formatPercentage
} from '../services/analyticsService';
import { getCurrentUser } from
    '../services/authService';
import LoadingSpinner from
    '../components/LoadingSpinner';
import AlertMessage from
    '../components/AlertMessage';
import ExpensePieChart from
    '../charts/ExpensePieChart';
import MonthlyTrendChart from
    '../charts/MonthlyTrendChart';
import BudgetBarChart from
    '../charts/BudgetBarChart';
import SavingsGaugeChart from
    '../charts/SavingsGaugeChart';
import { getExpensesForChart,
    getMonthlyTrendData }
    from '../services/expenseService';

const AnalyticsPage = () => {

    const user = getCurrentUser();

    // ==========================================
    // STATE
    // ==========================================

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [analytics, setAnalytics] =
        useState(null);
    const [budgetData, setBudgetData] =
        useState([]);
    const [expenseChartData, setExpenseChartData] =
        useState([]);
    const [trendData, setTrendData] = useState([]);

    // ==========================================
    // FETCH DATA
    // ==========================================

    useEffect(() => {
        if (user?.userId) {
            fetchAnalytics();
        }
    }, []);

    const fetchAnalytics = async () => {
        setLoading(true);
        setError('');
        try {
            const [
                analyticsData,
                budgetChartData,
                expChart,
                trend
            ] = await Promise.allSettled([
                getAllAnalytics(user.userId),
                getBudgetUtilizationData(
                    user.userId),
                getExpensesForChart(user.userId),
                getMonthlyTrendData(user.userId)
            ]);

            if (analyticsData.status ===
                'fulfilled') {
                setAnalytics(analyticsData.value);
            }
            if (budgetChartData.status ===
                'fulfilled') {
                setBudgetData(budgetChartData.value);
            }
            if (expChart.status === 'fulfilled') {
                setExpenseChartData(expChart.value);
            }
            if (trend.status === 'fulfilled') {
                setTrendData(trend.value);
            }

        } catch (err) {
            setError(
                'Failed to load analytics data');
        } finally {
            setLoading(false);
        }
    };

    // ==========================================
    // LOADING
    // ==========================================

    if (loading) {
        return (
            <LoadingSpinner
                message="Loading analytics..."
            />
        );
    }

    const {
        healthScore,
        emergencyFund,
        smartBudget,
        savingsRate
    } = analytics || {};

    // ==========================================
    // RENDER
    // ==========================================

    return (
        <div>

            {/* Page Header */}
            <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: '2rem'
            }}>
                <div>
                    <h2 style={{
                        fontSize:
                            'var(--font-size-2xl)',
                        fontWeight: '700'
                    }}>
                        Financial Analytics
                    </h2>
                    <p style={{
                        color: 'var(--gray-500)',
                        fontSize:
                            'var(--font-size-sm)',
                        marginTop: '4px'
                    }}>
                        Deep insights into your
                        financial health
                    </p>
                </div>
                <button
                    className="btn btn-outline"
                    onClick={fetchAnalytics}
                >
                    <FiRefreshCw size={16} />
                    Refresh
                </button>
            </div>

            {error && (
                <AlertMessage
                    type="error"
                    message={error}
                    onClose={() => setError('')}
                />
            )}

            {/* Row 1: Health + Savings Gauge */}
            <div className="grid-2"
                style={{ marginBottom: '2rem' }}>

                {/* Financial Health Score */}
                <div className="card">
                    <div className="card-header">
                        <h3 className="card-title">
                            <FiActivity style={{
                                marginRight: '8px',
                                verticalAlign: 'middle'
                            }} />
                            Financial Health Score
                        </h3>
                        {healthScore && (
                            <span style={{
                                padding: '4px 12px',
                                borderRadius:
                                    'var(--radius-full)',
                                fontSize: '0.75rem',
                                fontWeight: '700',
                                backgroundColor:
                                    `${getHealthScoreColor(
                                        healthScore
                                            .healthStatus
                                    )}20`,
                                color:
                                    getHealthScoreColor(
                                        healthScore
                                            .healthStatus)
                            }}>
                                {healthScore
                                    .healthStatus}
                            </span>
                        )}
                    </div>

                    {healthScore ? (
                        <div>
                            {/* Score Display */}
                            <div style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '2rem',
                                marginBottom: '1.5rem'
                            }}>
                                <div style={{
                                    width: '110px',
                                    height: '110px',
                                    borderRadius:
                                        '50%',
                                    border: `8px solid ${
                                        getHealthScoreColor(
                                            healthScore
                                                .healthStatus)
                                    }`,
                                    display: 'flex',
                                    flexDirection:
                                        'column',
                                    alignItems:
                                        'center',
                                    justifyContent:
                                        'center',
                                    flexShrink: 0,
                                    backgroundColor:
                                        `${getHealthScoreColor(
                                            healthScore
                                                .healthStatus
                                        )}15`
                                }}>
                                    <span style={{
                                        fontSize:
                                            '2rem',
                                        fontWeight:
                                            '800',
                                        color:
                                            getHealthScoreColor(
                                                healthScore
                                                    .healthStatus),
                                        lineHeight: '1'
                                    }}>
                                        {healthScore
                                            .healthScore}
                                    </span>
                                    <span style={{
                                        fontSize:
                                            '0.7rem',
                                        color:
                                            'var(--gray-400)'
                                    }}>
                                        out of 100
                                    </span>
                                </div>

                                {/* Score Breakdown */}
                                <div style={{
                                    flex: 1
                                }}>
                                    {healthScore
                                        .breakdown && (
                                        <div style={{
                                            display:
                                                'flex',
                                            flexDirection:
                                                'column',
                                            gap: '10px'
                                        }}>
                                            {[
                                                {
                                                    label:
                                                        'Savings Rate',
                                                    score:
                                                        healthScore
                                                            .breakdown
                                                            .savingsScore,
                                                    max: 30,
                                                    extra:
                                                        `${healthScore
                                                            .breakdown
                                                            .savingsRate
                                                            ?.toFixed(1)
                                                        }%`
                                                },
                                                {
                                                    label:
                                                        'Budget Adherence',
                                                    score:
                                                        healthScore
                                                            .breakdown
                                                            .budgetScore,
                                                    max: 25,
                                                    extra: ''
                                                },
                                                {
                                                    label:
                                                        'Emergency Fund',
                                                    score:
                                                        healthScore
                                                            .breakdown
                                                            .emergencyFundScore,
                                                    max: 25,
                                                    extra: ''
                                                },
                                                {
                                                    label:
                                                        'Goal Progress',
                                                    score:
                                                        healthScore
                                                            .breakdown
                                                            .goalScore,
                                                    max: 20,
                                                    extra:
                                                        `${healthScore
                                                            .breakdown
                                                            .goalCompletionRate
                                                            ?.toFixed(0)
                                                        }%`
                                                }
                                            ].map(
                                                (item) => (
                                                <div
                                                    key={
                                                        item
                                                            .label}
                                                >
                                                    <div style={{
                                                        display:
                                                            'flex',
                                                        justifyContent:
                                                            'space-between',
                                                        marginBottom:
                                                            '4px'
                                                    }}>
                                                        <span style={{
                                                            fontSize:
                                                                '0.75rem',
                                                            color:
                                                                'var(--gray-500)'
                                                        }}>
                                                            {item
                                                                .label}
                                                        </span>
                                                        <span style={{
                                                            fontSize:
                                                                '0.75rem',
                                                            fontWeight:
                                                                '600',
                                                            color:
                                                                getHealthScoreColor(
                                                                    healthScore
                                                                        .healthStatus)
                                                        }}>
                                                            {item
                                                                .score}
                                                            /{item
                                                                .max}
                                                            {item
                                                                .extra &&
                                                                ` (${item.extra})`}
                                                        </span>
                                                    </div>
                                                    <div style={{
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
                                                                (item
                                                                    .score /
                                                                    item
                                                                    .max) *
                                                                100
                                                            }%`,
                                                            backgroundColor:
                                                                getHealthScoreColor(
                                                                    healthScore
                                                                        .healthStatus),
                                                            borderRadius:
                                                                'var(--radius-full)'
                                                        }} />
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Summary Stats */}
                            <div style={{
                                display: 'grid',
                                gridTemplateColumns:
                                    '1fr 1fr 1fr',
                                gap: '12px',
                                padding: '12px',
                                backgroundColor:
                                    'var(--gray-50)',
                                borderRadius:
                                    'var(--radius-lg)'
                            }}>
                                {[
                                    {
                                        label:
                                            'Income',
                                        value:
                                            formatCurrency(
                                                healthScore
                                                    .monthlyIncome)
                                    },
                                    {
                                        label:
                                            'Expenses',
                                        value:
                                            formatCurrency(
                                                healthScore
                                                    .monthlyExpenses)
                                    },
                                    {
                                        label:
                                            'Savings',
                                        value:
                                            formatCurrency(
                                                healthScore
                                                    .monthlySavings)
                                    }
                                ].map((stat) => (
                                    <div
                                        key={
                                            stat.label}
                                        style={{
                                            textAlign:
                                                'center'
                                        }}
                                    >
                                        <p style={{
                                            fontSize:
                                                '0.7rem',
                                            color:
                                                'var(--gray-400)',
                                            marginBottom:
                                                '4px'
                                        }}>
                                            {stat
                                                .label}
                                        </p>
                                        <p style={{
                                            fontSize:
                                                '0.9rem',
                                            fontWeight:
                                                '700',
                                            color:
                                                'var(--gray-800)'
                                        }}>
                                            {stat
                                                .value}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ) : (
                        <div className="empty-state">
                            <p>
                                No health data
                                available
                            </p>
                        </div>
                    )}
                </div>

                {/* Savings Gauge */}
                <div className="card">
                    <div className="card-header">
                        <h3 className="card-title">
                            <FiTrendingUp style={{
                                marginRight: '8px',
                                verticalAlign: 'middle'
                            }} />
                            Savings Rate
                        </h3>
                        {savingsRate && (
                            <span style={{
                                padding: '4px 12px',
                                borderRadius:
                                    'var(--radius-full)',
                                fontSize: '0.75rem',
                                fontWeight: '700',
                                backgroundColor:
                                    `${getSavingsRatingColor(
                                        savingsRate
                                            .savingsRating
                                    )}20`,
                                color:
                                    getSavingsRatingColor(
                                        savingsRate
                                            .savingsRating)
                            }}>
                                {savingsRate
                                    .savingsRating}
                            </span>
                        )}
                    </div>
                    {savingsRate ? (
                        <SavingsGaugeChart
                            savingsRate={
                                savingsRate
                                    .savingsRate}
                            monthlySavings={
                                savingsRate
                                    .monthlySavings}
                            monthlyIncome={
                                savingsRate
                                    .monthlyIncome}
                            height={220}
                        />
                    ) : (
                        <div className="empty-state">
                            <p>No savings data</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Row 2: Budget Analysis */}
            <div className="grid-2"
                style={{ marginBottom: '2rem' }}>

                {/* Smart Budget 50/30/20 */}
                <div className="card">
                    <div className="card-header">
                        <h3 className="card-title">
                            <FiPieChart style={{
                                marginRight: '8px',
                                verticalAlign: 'middle'
                            }} />
                            Smart Budget (50/30/20)
                        </h3>
                        <span className="badge badge-primary">
                            {smartBudget?.rule}
                        </span>
                    </div>

                    {smartBudget ? (
                        <div>
                            {/* Budget Bars */}
                            {[
                                {
                                    label: 'Needs',
                                    percent: '50%',
                                    budget:
                                        smartBudget
                                            .allocations
                                            ?.needs || 0,
                                    color:
                                        'var(--primary)'
                                },
                                {
                                    label: 'Wants',
                                    percent: '30%',
                                    budget:
                                        smartBudget
                                            .allocations
                                            ?.wants || 0,
                                    color:
                                        'var(--success)'
                                },
                                {
                                    label: 'Savings',
                                    percent: '20%',
                                    budget:
                                        smartBudget
                                            .allocations
                                            ?.savings || 0,
                                    color:
                                        'var(--warning)'
                                }
                            ].map((item) => (
                                <div
                                    key={item.label}
                                    style={{
                                        marginBottom:
                                            '1rem'
                                    }}
                                >
                                    <div style={{
                                        display:
                                            'flex',
                                        justifyContent:
                                            'space-between',
                                        marginBottom:
                                            '6px'
                                    }}>
                                        <div style={{
                                            display:
                                                'flex',
                                            alignItems:
                                                'center',
                                            gap: '8px'
                                        }}>
                                            <div style={{
                                                width:
                                                    '10px',
                                                height:
                                                    '10px',
                                                borderRadius:
                                                    '50%',
                                                backgroundColor:
                                                    item
                                                        .color
                                            }} />
                                            <span style={{
                                                fontSize:
                                                    '0.85rem',
                                                fontWeight:
                                                    '500',
                                                color:
                                                    'var(--gray-700)'
                                            }}>
                                                {item
                                                    .label}{' '}
                                                ({item
                                                    .percent})
                                            </span>
                                        </div>
                                        <span style={{
                                            fontSize:
                                                '0.85rem',
                                            fontWeight:
                                                '700',
                                            color:
                                                item
                                                    .color
                                        }}>
                                            {formatCurrency(
                                                item
                                                    .budget)}
                                        </span>
                                    </div>
                                    <div className="progress-bar">
                                        <div
                                            className="progress-fill"
                                            style={{
                                                width:
                                                    item
                                                        .percent,
                                                backgroundColor:
                                                    item
                                                        .color
                                            }}
                                        />
                                    </div>
                                </div>
                            ))}

                            {/* Status */}
                            <div style={{
                                marginTop: '1rem',
                                padding: '12px',
                                backgroundColor:
                                    smartBudget
                                        .status
                                        ?.isOverBudget
                                        ? 'var(--danger-bg)'
                                        : 'var(--success-bg)',
                                borderRadius:
                                    'var(--radius-md)',
                                display: 'flex',
                                justifyContent:
                                    'space-between',
                                alignItems: 'center'
                            }}>
                                <span style={{
                                    fontSize:
                                        '0.8rem',
                                    fontWeight: '500',
                                    color:
                                        smartBudget
                                            .status
                                            ?.isOverBudget
                                            ? '#991b1b'
                                            : '#065f46'
                                }}>
                                    {smartBudget
                                        .status
                                        ?.isOverBudget
                                        ? '⚠️ Over budget this month'
                                        : '✅ Within budget this month'}
                                </span>
                                <span style={{
                                    fontSize:
                                        '0.85rem',
                                    fontWeight: '700',
                                    color:
                                        smartBudget
                                            .status
                                            ?.isOverBudget
                                            ? '#991b1b'
                                            : '#065f46'
                                }}>
                                    {formatCurrency(
                                        Math.abs(
                                            smartBudget
                                                .status
                                                ?.remainingBudget ||
                                            0
                                        )
                                    )}
                                    {' '}
                                    {smartBudget
                                        .status
                                        ?.isOverBudget
                                        ? 'over'
                                        : 'remaining'}
                                </span>
                            </div>
                        </div>
                    ) : (
                        <div className="empty-state">
                            <p>No budget data</p>
                        </div>
                    )}
                </div>

                {/* Budget Bar Chart */}
                <div className="card">
                    <div className="card-header">
                        <h3 className="card-title">
                            Budget vs Actual
                        </h3>
                    </div>
                    <BudgetBarChart
                        data={budgetData}
                        height={280}
                    />
                </div>
            </div>

            {/* Row 3: Emergency Fund */}
            <div className="card"
                style={{ marginBottom: '2rem' }}>
                <div className="card-header">
                    <h3 className="card-title">
                        <FiShield style={{
                            marginRight: '8px',
                            verticalAlign: 'middle'
                        }} />
                        Emergency Fund Analysis
                    </h3>
                    {emergencyFund && (
                        <span style={{
                            padding: '4px 14px',
                            borderRadius:
                                'var(--radius-full)',
                            fontSize: '0.8rem',
                            fontWeight: '700',
                            backgroundColor:
                                `${getEmergencyFundColor(
                                    emergencyFund
                                        .safetyStatus
                                )}20`,
                            color:
                                getEmergencyFundColor(
                                    emergencyFund
                                        .safetyStatus)
                        }}>
                            {emergencyFund
                                .safetyStatus}
                        </span>
                    )}
                </div>

                {emergencyFund ? (
                    <div style={{
                        display: 'grid',
                        gridTemplateColumns:
                            'repeat(4, 1fr)',
                        gap: '1rem'
                    }}>
                        {[
                            {
                                label:
                                    'Current Savings',
                                value: formatCurrency(
                                    emergencyFund
                                        .currentSavings),
                                color:
                                    getEmergencyFundColor(
                                        emergencyFund
                                            .safetyStatus),
                                icon: '💰'
                            },
                            {
                                label:
                                    'Recommended Fund',
                                value: formatCurrency(
                                    emergencyFund
                                        .recommendedFund),
                                color:
                                    'var(--primary)',
                                icon: '🎯'
                            },
                            {
                                label:
                                    'Coverage Months',
                                value: `${emergencyFund
                                    .coverageMonths
                                    .toFixed(1)} mo`,
                                color:
                                    emergencyFund
                                        .coverageMonths >= 6
                                        ? 'var(--success)'
                                        : 'var(--danger)',
                                icon: '📅'
                            },
                            {
                                label: 'Shortfall',
                                value: formatCurrency(
                                    emergencyFund
                                        .shortfall),
                                color:
                                    emergencyFund
                                        .shortfall === 0
                                        ? 'var(--success)'
                                        : 'var(--danger)',
                                icon: emergencyFund
                                    .shortfall === 0
                                    ? '✅'
                                    : '⚠️'
                            }
                        ].map((stat) => (
                            <div
                                key={stat.label}
                                style={{
                                    textAlign:
                                        'center',
                                    padding: '1rem',
                                    backgroundColor:
                                        'var(--gray-50)',
                                    borderRadius:
                                        'var(--radius-lg)'
                                }}
                            >
                                <div style={{
                                    fontSize: '2rem',
                                    marginBottom:
                                        '8px'
                                }}>
                                    {stat.icon}
                                </div>
                                <p style={{
                                    fontSize:
                                        '1.1rem',
                                    fontWeight: '700',
                                    color: stat.color,
                                    marginBottom:
                                        '4px'
                                }}>
                                    {stat.value}
                                </p>
                                <p style={{
                                    fontSize:
                                        '0.75rem',
                                    color:
                                        'var(--gray-400)'
                                }}>
                                    {stat.label}
                                </p>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="empty-state">
                        <p>
                            No emergency fund data
                        </p>
                    </div>
                )}
            </div>

            {/* Row 4: Charts */}
            <div className="grid-2">

                {/* Expense Distribution */}
                <div className="card">
                    <div className="card-header">
                        <h3 className="card-title">
                            Expense Distribution
                        </h3>
                    </div>
                    <ExpensePieChart
                        data={expenseChartData}
                        height={300}
                    />
                </div>

                {/* Monthly Trend */}
                <div className="card">
                    <div className="card-header">
                        <h3 className="card-title">
                            Monthly Trend
                        </h3>
                    </div>
                    <MonthlyTrendChart
                        data={trendData}
                        height={300}
                        type="area"
                    />
                </div>
            </div>
        </div>
    );
};

export default AnalyticsPage;