// ==========================================
// AI Insights Page
// Intelligent Financial Planning System
// ==========================================

import React, { useState, useEffect } from 'react';
import {
    FiCpu,
    FiRefreshCw,
    FiAlertTriangle,
    FiTrendingUp,
    FiShield,
    FiCheckCircle,
    FiAlertCircle,
    FiActivity
} from 'react-icons/fi';
import {
    getAllMLInsights,
    checkMLStatus,
    formatRecommendations
} from '../services/mlService';
import { getCurrentUser } from
    '../services/authService';
import { formatCurrency } from
    '../services/analyticsService';
import LoadingSpinner from
    '../components/LoadingSpinner';
import AlertMessage from
    '../components/AlertMessage';

const AIInsightsPage = () => {

    const user = getCurrentUser();

    // ==========================================
    // STATE
    // ==========================================

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [mlStatus, setMlStatus] =
        useState(null);
    const [insights, setInsights] = useState({
        prediction: null,
        anomaly: null,
        healthScore: null,
        mlAvailable: false
    });

    // ==========================================
    // FETCH ML INSIGHTS
    // ==========================================

    useEffect(() => {
        if (user?.userId) {
            fetchInsights();
        }
    }, []);

    const fetchInsights = async () => {
        setLoading(true);
        setError('');
        try {
            // Check ML service status
            const status = await checkMLStatus();
            setMlStatus(status);

            // Fetch all insights
            const data = await getAllMLInsights(
                user.userId);
            setInsights(data);

        } catch (err) {
            setError(
                'Failed to load AI insights');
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
                message="Analyzing your financial data with AI..."
            />
        );
    }

    const {
        prediction,
        anomaly,
        healthScore,
        mlAvailable
    } = insights;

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
                        AI Insights
                    </h2>
                    <p style={{
                        color: 'var(--gray-500)',
                        fontSize:
                            'var(--font-size-sm)',
                        marginTop: '4px'
                    }}>
                        ML-powered financial analysis
                        and recommendations
                    </p>
                </div>
                <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px'
                }}>
                    {/* ML Status Badge */}
                    <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                        padding: '6px 14px',
                        borderRadius:
                            'var(--radius-full)',
                        backgroundColor:
                            mlAvailable
                                ? 'var(--success-bg)'
                                : 'var(--warning-bg)',
                        fontSize: '0.8rem',
                        fontWeight: '600',
                        color: mlAvailable
                            ? '#065f46'
                            : '#92400e'
                    }}>
                        <div style={{
                            width: '8px',
                            height: '8px',
                            borderRadius: '50%',
                            backgroundColor:
                                mlAvailable
                                    ? 'var(--success)'
                                    : 'var(--warning)',
                            animation: mlAvailable
                                ? 'pulse 2s infinite'
                                : 'none'
                        }} />
                        {mlAvailable
                            ? 'ML Online'
                            : 'ML Offline'}
                    </div>

                    <button
                        className="btn btn-outline"
                        onClick={fetchInsights}
                    >
                        <FiRefreshCw size={16} />
                        Refresh
                    </button>
                </div>
            </div>

            {error && (
                <AlertMessage
                    type="error"
                    message={error}
                    onClose={() => setError('')}
                />
            )}

            {/* ML Offline Warning */}
            {!mlAvailable && (
                <AlertMessage
                    type="warning"
                    message="Flask ML service is offline. Showing rule-based predictions. Start Flask on port 5000 for AI-powered insights."
                />
            )}

            {/* Row 1: Prediction + Anomaly */}
            <div className="grid-2"
                style={{ marginBottom: '2rem' }}>

                {/* Expense Prediction */}
                <div className="card">
                    <div className="card-header">
                        <h3 className="card-title">
                            <FiTrendingUp style={{
                                marginRight: '8px',
                                verticalAlign: 'middle'
                            }} />
                            Next Month Prediction
                        </h3>
                        {prediction && (
                            <span className={`badge ${
                                prediction.source ===
                                'ML_MODEL'
                                    ? 'badge-success'
                                    : 'badge-warning'
                            }`}>
                                {prediction.source ===
                                'ML_MODEL'
                                    ? '🤖 AI Model'
                                    : '📊 Rule-Based'}
                            </span>
                        )}
                    </div>

                    {prediction?.prediction ? (
                        <div>
                            {/* Main Prediction */}
                            <div style={{
                                textAlign: 'center',
                                padding: '1.5rem',
                                backgroundColor:
                                    'var(--primary-bg)',
                                borderRadius:
                                    'var(--radius-lg)',
                                marginBottom: '1rem'
                            }}>
                                <p style={{
                                    fontSize:
                                        '0.8rem',
                                    color:
                                        'var(--gray-500)',
                                    marginBottom:
                                        '8px'
                                }}>
                                    Predicted Total
                                    Expense
                                </p>
                                <p style={{
                                    fontSize:
                                        '2rem',
                                    fontWeight: '800',
                                    color:
                                        'var(--primary)',
                                    lineHeight: '1'
                                }}>
                                    {formatCurrency(
                                        prediction
                                            .prediction
                                            .predictedTotalExpense
                                    )}
                                </p>
                                <p style={{
                                    fontSize:
                                        '0.8rem',
                                    color:
                                        'var(--gray-400)',
                                    marginTop: '6px'
                                }}>
                                    For Month{' '}
                                    {prediction
                                        .prediction
                                        .predictionMonth}
                                    /{prediction
                                        .prediction
                                        .predictionYear}
                                </p>
                            </div>

                            {/* Stats Grid */}
                            <div style={{
                                display: 'grid',
                                gridTemplateColumns:
                                    '1fr 1fr',
                                gap: '12px',
                                marginBottom: '1rem'
                            }}>
                                {[
                                    {
                                        label:
                                            'Predicted Savings',
                                        value:
                                            formatCurrency(
                                                prediction
                                                    .prediction
                                                    .predictedSavings),
                                        color:
                                            prediction
                                                .prediction
                                                .predictedSavings >= 0
                                                ? 'var(--success)'
                                                : 'var(--danger)'
                                    },
                                    {
                                        label:
                                            'Savings Rate',
                                        value: `${prediction
                                            .prediction
                                            .predictedSavingsRate
                                            .toFixed(1)}%`,
                                        color:
                                            prediction
                                                .prediction
                                                .predictedSavingsRate >= 20
                                                ? 'var(--success)'
                                                : 'var(--warning)'
                                    },
                                    {
                                        label:
                                            'Monthly Income',
                                        value:
                                            formatCurrency(
                                                prediction
                                                    .prediction
                                                    .monthlyIncome),
                                        color:
                                            'var(--info)'
                                    },
                                    {
                                        label: 'Trend',
                                        value:
                                            prediction
                                                .prediction
                                                .trendDirection,
                                        color:
                                            prediction
                                                .prediction
                                                .trendDirection ===
                                            'INCREASING'
                                                ? 'var(--danger)'
                                                : prediction
                                                    .prediction
                                                    .trendDirection ===
                                                'DECREASING'
                                                    ? 'var(--success)'
                                                    : 'var(--info)'
                                    }
                                ].map((stat) => (
                                    <div
                                        key={
                                            stat.label}
                                        style={{
                                            padding:
                                                '10px',
                                            backgroundColor:
                                                'var(--gray-50)',
                                            borderRadius:
                                                'var(--radius-md)',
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
                                                stat
                                                    .color
                                        }}>
                                            {stat
                                                .value}
                                        </p>
                                    </div>
                                ))}
                            </div>

                            {/* Category Predictions */}
                            {prediction.prediction
                                .predictedByCategory &&
                                Object.keys(
                                    prediction
                                        .prediction
                                        .predictedByCategory
                                ).length > 0 && (
                                <div>
                                    <p style={{
                                        fontSize:
                                            '0.8rem',
                                        fontWeight:
                                            '600',
                                        color:
                                            'var(--gray-600)',
                                        marginBottom:
                                            '8px'
                                    }}>
                                        By Category
                                    </p>
                                    <div style={{
                                        display:
                                            'flex',
                                        flexDirection:
                                            'column',
                                        gap: '6px'
                                    }}>
                                        {Object
                                            .entries(
                                                prediction
                                                    .prediction
                                                    .predictedByCategory
                                            )
                                            .filter(
                                                ([, v]) =>
                                                    v > 0
                                            )
                                            .slice(0, 5)
                                            .map(
                                                ([cat, amt]) => (
                                                <div
                                                    key={
                                                        cat}
                                                    style={{
                                                        display:
                                                            'flex',
                                                        justifyContent:
                                                            'space-between',
                                                        alignItems:
                                                            'center',
                                                        fontSize:
                                                            '0.8rem'
                                                    }}
                                                >
                                                    <span style={{
                                                        color:
                                                            'var(--gray-600)',
                                                        textTransform:
                                                            'capitalize'
                                                    }}>
                                                        {cat}
                                                    </span>
                                                    <span style={{
                                                        fontWeight:
                                                            '600',
                                                        color:
                                                            'var(--primary)'
                                                    }}>
                                                        {formatCurrency(
                                                            amt)}
                                                    </span>
                                                </div>
                                            ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    ) : (
                        <div className="empty-state">
                            <span style={{
                                fontSize: '3rem',
                                display: 'block',
                                marginBottom: '12px',
                                opacity: 0.4
                            }}>
                                🤖
                            </span>
                            <p>
                                Add more transactions
                                for AI predictions
                            </p>
                        </div>
                    )}
                </div>

                {/* Anomaly Detection */}
                <div className="card">
                    <div className="card-header">
                        <h3 className="card-title">
                            <FiAlertTriangle style={{
                                marginRight: '8px',
                                verticalAlign: 'middle'
                            }} />
                            Anomaly Detection
                        </h3>
                        {anomaly && (
                            <span style={{
                                padding: '4px 12px',
                                borderRadius:
                                    'var(--radius-full)',
                                fontSize: '0.75rem',
                                fontWeight: '700',
                                backgroundColor:
                                    anomaly
                                        .riskLevel ===
                                    'HIGH'
                                        ? 'var(--danger-bg)'
                                        : anomaly
                                            .riskLevel ===
                                        'MEDIUM'
                                            ? 'var(--warning-bg)'
                                            : 'var(--success-bg)',
                                color:
                                    anomaly
                                        .riskLevel ===
                                    'HIGH'
                                        ? '#991b1b'
                                        : anomaly
                                            .riskLevel ===
                                        'MEDIUM'
                                            ? '#92400e'
                                            : '#065f46'
                            }}>
                                {anomaly.riskLevel ===
                                'HIGH'
                                    ? '🚨 High Risk'
                                    : anomaly
                                        .riskLevel ===
                                    'MEDIUM'
                                        ? '⚠️ Medium Risk'
                                        : '✅ Low Risk'}
                            </span>
                        )}
                    </div>

                    {anomaly ? (
                        <div>
                            {/* Anomaly Status */}
                            <div style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '16px',
                                padding: '1rem',
                                backgroundColor:
                                    anomaly
                                        .anomalyDetected
                                        ? 'var(--danger-bg)'
                                        : 'var(--success-bg)',
                                borderRadius:
                                    'var(--radius-lg)',
                                marginBottom: '1rem'
                            }}>
                                <div style={{
                                    fontSize: '2.5rem'
                                }}>
                                    {anomaly
                                        .anomalyDetected
                                        ? '⚠️'
                                        : '✅'}
                                </div>
                                <div>
                                    <p style={{
                                        fontWeight:
                                            '600',
                                        color:
                                            anomaly
                                                .anomalyDetected
                                                ? '#991b1b'
                                                : '#065f46',
                                        marginBottom:
                                            '4px'
                                    }}>
                                        {anomaly
                                            .anomalyDetected
                                            ? 'Unusual Spending Detected!'
                                            : 'Normal Spending Pattern'}
                                    </p>
                                    <p style={{
                                        fontSize:
                                            '0.8rem',
                                        color:
                                            anomaly
                                                .anomalyDetected
                                                ? '#b91c1c'
                                                : '#059669'
                                    }}>
                                        {anomaly
                                            .message}
                                    </p>
                                </div>
                            </div>

                            {/* Summary Stats */}
                            {anomaly.summary && (
                                <div style={{
                                    display: 'grid',
                                    gridTemplateColumns:
                                        '1fr 1fr',
                                    gap: '12px',
                                    marginBottom:
                                        '1rem'
                                }}>
                                    {[
                                        {
                                            label:
                                                'Total Transactions',
                                            value:
                                                anomaly
                                                    .summary
                                                    .totalTransactions
                                        },
                                        {
                                            label:
                                                'Flagged',
                                            value:
                                                anomaly
                                                    .summary
                                                    .flaggedCount
                                        },
                                        {
                                            label:
                                                'Avg Monthly',
                                            value:
                                                formatCurrency(
                                                    anomaly
                                                        .summary
                                                        .avgMonthlyExpense)
                                        },
                                        {
                                            label:
                                                'This Month',
                                            value:
                                                formatCurrency(
                                                    anomaly
                                                        .summary
                                                        .currentMonthExpense)
                                        }
                                    ].map((stat) => (
                                        <div
                                            key={
                                                stat
                                                    .label}
                                            style={{
                                                padding:
                                                    '10px',
                                                backgroundColor:
                                                    'var(--gray-50)',
                                                borderRadius:
                                                    'var(--radius-md)',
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
                                                    'var(--gray-700)'
                                            }}>
                                                {stat
                                                    .value}
                                            </p>
                                        </div>
                                    ))}
                                </div>
                            )}

                            {/* Flagged Transactions */}
                            {anomaly
                                .flaggedTransactions
                                ?.length > 0 && (
                                <div>
                                    <p style={{
                                        fontSize:
                                            '0.8rem',
                                        fontWeight:
                                            '600',
                                        color:
                                            'var(--danger)',
                                        marginBottom:
                                            '8px'
                                    }}>
                                        🚩 Flagged
                                        Transactions
                                    </p>
                                    {anomaly
                                        .flaggedTransactions
                                        .map(
                                            (tx, i) => (
                                            <div
                                                key={i}
                                                style={{
                                                    padding:
                                                        '10px',
                                                    backgroundColor:
                                                        'var(--danger-bg)',
                                                    borderRadius:
                                                        'var(--radius-md)',
                                                    marginBottom:
                                                        '8px',
                                                    fontSize:
                                                        '0.8rem'
                                                }}
                                            >
                                                <div style={{
                                                    display:
                                                        'flex',
                                                    justifyContent:
                                                        'space-between'
                                                }}>
                                                    <span style={{
                                                        fontWeight:
                                                            '600',
                                                        color:
                                                            '#991b1b'
                                                    }}>
                                                        {tx
                                                            .category}
                                                    </span>
                                                    <span style={{
                                                        fontWeight:
                                                            '700',
                                                        color:
                                                            '#991b1b'
                                                    }}>
                                                        {formatCurrency(
                                                            tx
                                                                .amount)}
                                                    </span>
                                                </div>
                                                <p style={{
                                                    color:
                                                        '#b91c1c',
                                                    marginTop:
                                                        '4px'
                                                }}>
                                                    {tx
                                                        .reason}
                                                </p>
                                            </div>
                                        ))}
                                </div>
                            )}
                        </div>
                    ) : (
                        <div className="empty-state">
                            <span style={{
                                fontSize: '3rem',
                                display: 'block',
                                marginBottom: '12px',
                                opacity: 0.4
                            }}>
                                🔍
                            </span>
                            <p>
                                No anomaly data
                                available
                            </p>
                        </div>
                    )}
                </div>
            </div>

            {/* Row 2: ML Health Score */}
            {healthScore && (
                <div className="card"
                    style={{
                        marginBottom: '2rem'
                    }}>
                    <div className="card-header">
                        <h3 className="card-title">
                            <FiActivity style={{
                                marginRight: '8px',
                                verticalAlign: 'middle'
                            }} />
                            ML Financial Health
                            Classification
                        </h3>
                        <span className={`badge ${
                            healthScore.source ===
                            'ML_MODEL'
                                ? 'badge-success'
                                : 'badge-warning'
                        }`}>
                            {healthScore.source ===
                            'ML_MODEL'
                                ? '🤖 ML Classified'
                                : '📊 Rule-Based'}
                        </span>
                    </div>

                    {healthScore.healthScore ? (
                        <div style={{
                            display: 'grid',
                            gridTemplateColumns:
                                'repeat(4, 1fr)',
                            gap: '1rem'
                        }}>
                            {[
                                {
                                    label:
                                        'Health Label',
                                    value:
                                        healthScore
                                            .healthScore
                                            .label,
                                    icon: '🏷️',
                                    color:
                                        healthScore
                                            .healthScore
                                            .label ===
                                        'EXCELLENT'
                                            ? 'var(--success)'
                                            : healthScore
                                                .healthScore
                                                .label ===
                                            'GOOD'
                                                ? 'var(--primary)'
                                                : healthScore
                                                    .healthScore
                                                    .label ===
                                                'AVERAGE'
                                                    ? 'var(--warning)'
                                                    : 'var(--danger)'
                                },
                                {
                                    label:
                                        'Numeric Score',
                                    value: `${healthScore
                                        .healthScore
                                        .numericScore}/100`,
                                    icon: '📊',
                                    color:
                                        'var(--primary)'
                                },
                                {
                                    label:
                                        'ML Confidence',
                                    value: `${healthScore
                                        .healthScore
                                        .confidence}%`,
                                    icon: '🎯',
                                    color:
                                        'var(--info)'
                                },
                                {
                                    label:
                                        'Savings Rate',
                                    value: `${healthScore
                                        .healthScore
                                        .savingsRate}%`,
                                    icon: '💰',
                                    color:
                                        healthScore
                                            .healthScore
                                            .savingsRate >= 20
                                            ? 'var(--success)'
                                            : 'var(--warning)'
                                }
                            ].map((stat) => (
                                <div
                                    key={stat.label}
                                    style={{
                                        textAlign:
                                            'center',
                                        padding:
                                            '1rem',
                                        backgroundColor:
                                            'var(--gray-50)',
                                        borderRadius:
                                            'var(--radius-lg)'
                                    }}
                                >
                                    <div style={{
                                        fontSize:
                                            '2rem',
                                        marginBottom:
                                            '8px'
                                    }}>
                                        {stat.icon}
                                    </div>
                                    <p style={{
                                        fontSize:
                                            '1.1rem',
                                        fontWeight:
                                            '700',
                                        color:
                                            stat.color,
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
                    ) : null}
                </div>
            )}

            {/* Row 3: Recommendations */}
            <div className="card">
                <div className="card-header">
                    <h3 className="card-title">
                        <FiShield style={{
                            marginRight: '8px',
                            verticalAlign: 'middle'
                        }} />
                        AI Recommendations
                    </h3>
                    <span className="badge badge-primary">
                        {(
                            prediction
                                ?.recommendations
                                ?.length || 0
                        )}{' '}
                        insights
                    </span>
                </div>

                {prediction?.recommendations
                    ?.length > 0 ? (
                    <div style={{
                        display: 'grid',
                        gridTemplateColumns:
                            'repeat(auto-fill, minmax(300px, 1fr))',
                        gap: '1rem'
                    }}>
                        {formatRecommendations(
                            prediction
                                .recommendations
                        ).map((rec, index) => (
                            <div
                                key={index}
                                style={{
                                    padding: '1rem',
                                    borderRadius:
                                        'var(--radius-lg)',
                                    border:
                                        `1px solid ${rec.priorityColor}30`,
                                    backgroundColor:
                                        `${rec.priorityColor}08`
                                }}
                            >
                                {/* Header */}
                                <div style={{
                                    display: 'flex',
                                    alignItems:
                                        'center',
                                    justifyContent:
                                        'space-between',
                                    marginBottom:
                                        '10px'
                                }}>
                                    <div style={{
                                        display:
                                            'flex',
                                        alignItems:
                                            'center',
                                        gap: '8px'
                                    }}>
                                        <span style={{
                                            fontSize:
                                                '1.2rem'
                                        }}>
                                            {rec
                                                .priorityIcon}
                                        </span>
                                        <span style={{
                                            fontSize:
                                                '0.8rem',
                                            fontWeight:
                                                '600',
                                            color:
                                                rec
                                                    .priorityColor
                                        }}>
                                            {rec
                                                .category}
                                        </span>
                                    </div>
                                    <span style={{
                                        fontSize:
                                            '0.7rem',
                                        fontWeight:
                                            '700',
                                        padding:
                                            '2px 8px',
                                        borderRadius:
                                            'var(--radius-full)',
                                        backgroundColor:
                                            `${rec.priorityColor}20`,
                                        color:
                                            rec
                                                .priorityColor
                                    }}>
                                        {rec.priority}
                                    </span>
                                </div>

                                {/* Message */}
                                <p style={{
                                    fontSize:
                                        '0.85rem',
                                    color:
                                        'var(--gray-700)',
                                    marginBottom:
                                        '8px',
                                    lineHeight: '1.5'
                                }}>
                                    {rec.message}
                                </p>

                                {/* Action */}
                                <div style={{
                                    padding:
                                        '8px 10px',
                                    backgroundColor:
                                        'white',
                                    borderRadius:
                                        'var(--radius-md)',
                                    border:
                                        `1px solid ${rec.priorityColor}20`
                                }}>
                                    <p style={{
                                        fontSize:
                                            '0.75rem',
                                        color:
                                            'var(--gray-500)',
                                        lineHeight:
                                            '1.4'
                                    }}>
                                        💡 {rec.action}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="empty-state">
                        <span style={{
                            fontSize: '3rem',
                            display: 'block',
                            marginBottom: '12px',
                            opacity: 0.4
                        }}>
                            💡
                        </span>
                        <p>
                            Add more transactions
                            to get AI recommendations
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default AIInsightsPage;