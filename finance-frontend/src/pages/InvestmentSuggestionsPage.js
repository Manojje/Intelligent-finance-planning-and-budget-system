// ==========================================
// Investment Suggestions Page
// Intelligent Financial Planning System
// ==========================================

import React, { useState, useEffect } from 'react';
import {
    FiTrendingUp,
    FiTarget,
    FiRefreshCw,
    FiChevronDown,
    FiChevronUp,
    FiInfo
} from 'react-icons/fi';
import {
    getAllGoalSuggestions,
    getMLInvestmentSuggestions
} from '../services/investmentService';
import {
    getRiskColor,
    getRiskLabel,
    formatStockPrice
} from '../services/investmentService';
import { getGoalsByUser }
    from '../services/goalService';
import { getIncomeByUser }
    from '../services/incomeService';
import { getExpensesByUser }
    from '../services/expenseService';
import { getCurrentUser }
    from '../services/authService';
import { formatCurrency }
    from '../services/analyticsService';
import LoadingSpinner
    from '../components/LoadingSpinner';
import AlertMessage
    from '../components/AlertMessage';

const InvestmentSuggestionsPage = () => {

    const user = getCurrentUser();

    // ==========================================
    // STATE
    // ==========================================

    const [loading, setLoading] =
        useState(true);
    const [error, setError] = useState('');
    const [goals, setGoals] = useState([]);
    const [selectedGoal, setSelectedGoal] =
        useState(null);
    const [suggestions, setSuggestions] =
        useState(null);
    const [allSuggestions, setAllSuggestions] =
        useState(null);
    const [loadingSuggestions, setLoadingSuggestions] =
        useState(false);
    const [expandedCard, setExpandedCard] =
        useState(null);
    const [monthlyIncome, setMonthlyIncome] =
        useState(0);
    const [monthlyExpenses, setMonthlyExpenses] =
        useState(0);

    // ==========================================
    // FETCH INITIAL DATA
    // ==========================================

    useEffect(() => {
        if (user?.userId) {
            fetchInitialData();
        }
    }, []);

    const fetchInitialData = async () => {
        setLoading(true);
        try {
            const [
                goalsData,
                incomeData,
                expenseData,
                allSuggestionsData
            ] = await Promise.allSettled([
                getGoalsByUser(user.userId),
                getIncomeByUser(user.userId),
                getExpensesByUser(user.userId),
                getAllGoalSuggestions(user.userId)
            ]);

            if (goalsData.status === 'fulfilled') {
                const activeGoals =
                    goalsData.value.goals?.filter(
                        g => g.status ===
                            'IN_PROGRESS'
                    ) || [];
                setGoals(activeGoals);
                if (activeGoals.length > 0) {
                    setSelectedGoal(
                        activeGoals[0]);
                    fetchSuggestionsForGoal(
                        activeGoals[0]);
                }
            }

            if (incomeData.status === 'fulfilled') {
                setMonthlyIncome(
                    incomeData.value
                        .currentMonthIncome || 0);
            }

            if (expenseData.status ===
                'fulfilled') {
                setMonthlyExpenses(
                    expenseData.value
                        .currentMonthExpenses || 0);
            }

            if (allSuggestionsData.status ===
                'fulfilled') {
                setAllSuggestions(
                    allSuggestionsData.value);
            }

        } catch (err) {
            setError(
                'Failed to load investment data');
        } finally {
            setLoading(false);
        }
    };

    // ==========================================
    // FETCH SUGGESTIONS FOR GOAL
    // ==========================================

    const fetchSuggestionsForGoal = async (
        goal) => {
        setLoadingSuggestions(true);
        try {
            const data =
                await getMLInvestmentSuggestions(
                    user.userId,
                    goal.goalName,
                    goal.targetAmount,
                    goal.progress || 0,
                    goal.months,
                    monthlyIncome,
                    monthlyExpenses,
                    goal.monthlyContribution
                );
            setSuggestions(data);
        } catch (err) {
            try {
                const fallback =
                    await getAllGoalSuggestions(
                        user.userId);
                const goalData =
                    fallback.goalSuggestions
                        ?.find(s =>
                            s.goalId === goal.id);
                setSuggestions(goalData || null);
            } catch (e) {
                setError(
                    'Failed to load suggestions');
            }
        } finally {
            setLoadingSuggestions(false);
        }
    };

    // ==========================================
    // LOADING
    // ==========================================

    if (loading) {
        return (
            <LoadingSpinner
                message="Loading investment suggestions..."
            />
        );
    }

    // ==========================================
    // RENDER
    // ==========================================

    return (
        <div>

            {/* Header */}
            <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '2rem'
            }}>
                <div>
                    <h2 style={{
                        fontSize:
                            'var(--font-size-2xl)',
                        fontWeight: '700'
                    }}>
                        Investment Suggestions
                    </h2>
                    <p style={{
                        color: 'var(--gray-500)',
                        fontSize:
                            'var(--font-size-sm)',
                        marginTop: '4px'
                    }}>
                        Goal-based investment
                        recommendations
                    </p>
                </div>
                <button
                    className="btn btn-outline"
                    onClick={fetchInitialData}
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

            {/* No Goals */}
            {goals.length === 0 ? (
                <div className="card">
                    <div className="empty-state">
                        <span style={{
                            fontSize: '3rem',
                            display: 'block',
                            marginBottom: '12px',
                            opacity: 0.4
                        }}>
                            🎯
                        </span>
                        <p>No active goals found</p>
                        <p style={{
                            fontSize: '0.85rem',
                            color: 'var(--gray-400)',
                            marginTop: '4px'
                        }}>
                            Create financial goals
                            to get investment
                            suggestions
                        </p>
                    </div>
                </div>
            ) : (
                <div>
                    {/* Overview Cards */}
                    {allSuggestions && (
                        <div className="grid-3"
                            style={{
                                marginBottom:
                                    '2rem'
                            }}>
                            {[
                                {
                                    label:
                                        'Active Goals',
                                    value:
                                        allSuggestions
                                        .totalActiveGoals
                                        || 0,
                                    icon: '🎯',
                                    color:
                                        'var(--primary)'
                                },
                                {
                                    label:
                                        'Available to Invest',
                                    value:
                                        formatCurrency(
                                        allSuggestions
                                        .availableToInvest
                                        || 0),
                                    icon: '💰',
                                    color:
                                        'var(--success)'
                                },
                                {
                                    label:
                                        'Risk Profile',
                                    value:
                                        getRiskLabel(
                                        allSuggestions
                                        .overallRiskProfile),
                                    icon: '⚖️',
                                    color:
                                        getRiskColor(
                                        allSuggestions
                                        .overallRiskProfile)
                                }
                            ].map((stat) => (
                                <div
                                    key={stat.label}
                                    className="card"
                                    style={{
                                        borderLeft:
                                            `4px solid ${stat.color}`
                                    }}
                                >
                                    <div style={{
                                        display:
                                            'flex',
                                        alignItems:
                                            'center',
                                        gap: '12px'
                                    }}>
                                        <span style={{
                                            fontSize:
                                                '2rem'
                                        }}>
                                            {stat.icon}
                                        </span>
                                        <div>
                                            <p style={{
                                                fontSize:
                                                    '0.75rem',
                                                color:
                                                    'var(--gray-500)'
                                            }}>
                                                {stat
                                                    .label}
                                            </p>
                                            <p style={{
                                                fontSize:
                                                    '1.1rem',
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
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    {/* Goal Selector */}
                    <div className="card"
                        style={{
                            marginBottom: '2rem'
                        }}>
                        <h3 style={{
                            fontSize:
                                'var(--font-size-lg)',
                            fontWeight: '600',
                            marginBottom: '1rem'
                        }}>
                            Select a Goal
                        </h3>
                        <div style={{
                            display: 'flex',
                            gap: '10px',
                            flexWrap: 'wrap'
                        }}>
                            {goals.map((goal) => (
                                <button
                                    key={goal.id}
                                    onClick={() => {
                                        setSelectedGoal(
                                            goal);
                                        fetchSuggestionsForGoal(
                                            goal);
                                    }}
                                    style={{
                                        padding:
                                            '8px 16px',
                                        borderRadius:
                                            'var(--radius-full)',
                                        border:
                                            selectedGoal
                                                ?.id ===
                                            goal.id
                                                ? '2px solid var(--primary)'
                                                : '1px solid var(--gray-200)',
                                        backgroundColor:
                                            selectedGoal
                                                ?.id ===
                                            goal.id
                                                ? 'var(--primary-bg)'
                                                : 'white',
                                        color:
                                            selectedGoal
                                                ?.id ===
                                            goal.id
                                                ? 'var(--primary)'
                                                : 'var(--gray-600)',
                                        cursor:
                                            'pointer',
                                        fontWeight:
                                            selectedGoal
                                                ?.id ===
                                            goal.id
                                                ? '600'
                                                : '400',
                                        fontSize:
                                            '0.85rem',
                                        transition:
                                            'var(--transition)'
                                    }}
                                >
                                    {getGoalEmoji(
                                        goal
                                            .goalName)}{' '}
                                    {goal.goalName}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Loading Suggestions */}
                    {loadingSuggestions ? (
                        <LoadingSpinner
                            message="Getting suggestions..."
                        />
                    ) : suggestions &&
                        selectedGoal ? (
                        <div>

                            {/* Goal Summary */}
                            <div className="card"
                                style={{
                                    marginBottom:
                                        '2rem',
                                    background:
                                        'linear-gradient(135deg, #1e1b4b, #4f46e5)',
                                    border: 'none'
                                }}>
                                <div style={{
                                    display: 'grid',
                                    gridTemplateColumns:
                                        'repeat(4, 1fr)',
                                    gap: '1rem'
                                }}>
                                    {[
                                        {
                                            label:
                                                'Goal',
                                            value:
                                                suggestions
                                                    .goalName
                                                || selectedGoal
                                                    .goalName
                                        },
                                        {
                                            label:
                                                'Target',
                                            value:
                                                formatCurrency(
                                                suggestions
                                                    .targetAmount
                                                || selectedGoal
                                                    .targetAmount)
                                        },
                                        {
                                            label:
                                                'Monthly SIP',
                                            value:
                                                formatCurrency(
                                                suggestions
                                                    .monthlyContribution
                                                || selectedGoal
                                                    .monthlyContribution)
                                        },
                                        {
                                            label:
                                                'Timeline',
                                            value:
                                                `${suggestions
                                                    .monthsLeft
                                                || selectedGoal
                                                    .months
                                                } months`
                                        }
                                    ].map((item) => (
                                        <div
                                            key={
                                                item
                                                    .label}
                                            style={{
                                                textAlign:
                                                    'center'
                                            }}
                                        >
                                            <p style={{
                                                color:
                                                    'rgba(255,255,255,0.6)',
                                                fontSize:
                                                    '0.75rem',
                                                marginBottom:
                                                    '4px'
                                            }}>
                                                {item
                                                    .label}
                                            </p>
                                            <p style={{
                                                color:
                                                    'white',
                                                fontWeight:
                                                    '700',
                                                fontSize:
                                                    '0.95rem'
                                            }}>
                                                {item
                                                    .value}
                                            </p>
                                        </div>
                                    ))}
                                </div>

                                {/* Risk Profile */}
                                <div style={{
                                    marginTop:
                                        '1rem',
                                    padding:
                                        '8px 16px',
                                    backgroundColor:
                                        'rgba(255,255,255,0.1)',
                                    borderRadius:
                                        'var(--radius-md)',
                                    display: 'flex',
                                    justifyContent:
                                        'space-between',
                                    alignItems:
                                        'center'
                                }}>
                                    <span style={{
                                        color:
                                            'rgba(255,255,255,0.7)',
                                        fontSize:
                                            '0.85rem'
                                    }}>
                                        Risk Profile
                                    </span>
                                    <span style={{
                                        color: 'white',
                                        fontWeight:
                                            '700',
                                        fontSize:
                                            '0.9rem'
                                    }}>
                                        {getRiskLabel(
                                            suggestions
                                                .riskProfile)}
                                    </span>
                                </div>
                            </div>

                            {/* Investment Options */}
                            <h3 style={{
                                fontSize:
                                    'var(--font-size-lg)',
                                fontWeight: '600',
                                marginBottom: '1rem'
                            }}>
                                Recommended
                                Investments
                            </h3>

                            <div className="grid-2"
                                style={{
                                    marginBottom:
                                        '2rem'
                                }}>
                                {(suggestions
                                    .suggestions
                                    || [])
                                    .map((inv,
                                        index) => (
                                    <InvestmentCard
                                        key={index}
                                        investment={inv}
                                        isTop={
                                            index === 0}
                                        isExpanded={
                                            expandedCard
                                            === index}
                                        onToggle={() =>
                                            setExpandedCard(
                                                expandedCard
                                                === index
                                                    ? null
                                                    : index)}
                                        projection={
                                            suggestions
                                                .projections
                                                ?.[index]}
                                    />
                                ))}
                            </div>

                            {/* General Advice */}
                            {(suggestions.advice
                                || suggestions
                                .summary
                                ?.advice) && (
                                <div className="card"
                                    style={{
                                        marginBottom:
                                            '2rem',
                                        borderLeft:
                                            '4px solid var(--primary)'
                                    }}>
                                    <h4 style={{
                                        fontWeight:
                                            '600',
                                        marginBottom:
                                            '8px',
                                        color:
                                            'var(--primary)'
                                    }}>
                                        💡 Investment
                                        Advice
                                    </h4>
                                    <p style={{
                                        fontSize:
                                            '0.9rem',
                                        color:
                                            'var(--gray-600)'
                                    }}>
                                        {suggestions
                                            .advice
                                        || suggestions
                                            .summary
                                            ?.advice}
                                    </p>
                                    {(suggestions
                                        .taxTip
                                        || suggestions
                                        .summary
                                        ?.taxTip) && (
                                        <p style={{
                                            fontSize:
                                                '0.85rem',
                                            color:
                                                'var(--success)',
                                            marginTop:
                                                '8px',
                                            fontWeight:
                                                '500'
                                        }}>
                                            🏛️{' '}
                                            {suggestions
                                                .taxTip
                                            || suggestions
                                                .summary
                                                ?.taxTip}
                                        </p>
                                    )}
                                </div>
                            )}

                            {/* Portfolio Tips */}
                            {allSuggestions
                                ?.portfolioTips
                                ?.length > 0 && (
                                <div className="card">
                                    <h4 style={{
                                        fontWeight:
                                            '600',
                                        marginBottom:
                                            '1rem',
                                        color:
                                            'var(--gray-800)'
                                    }}>
                                        📋 Portfolio
                                        Tips
                                    </h4>
                                    <div style={{
                                        display:
                                            'flex',
                                        flexDirection:
                                            'column',
                                        gap: '8px'
                                    }}>
                                        {allSuggestions
                                            .portfolioTips
                                            .map(
                                            (tip,
                                                i) => (
                                            <div
                                                key={i}
                                                style={{
                                                    display:
                                                        'flex',
                                                    alignItems:
                                                        'flex-start',
                                                    gap:
                                                        '10px',
                                                    padding:
                                                        '8px 12px',
                                                    backgroundColor:
                                                        'var(--gray-50)',
                                                    borderRadius:
                                                        'var(--radius-md)',
                                                    fontSize:
                                                        '0.85rem',
                                                    color:
                                                        'var(--gray-700)'
                                                }}
                                            >
                                                <span style={{
                                                    color:
                                                        'var(--primary)',
                                                    fontWeight:
                                                        '700',
                                                    flexShrink:
                                                        0
                                                }}>
                                                    {i + 1}.
                                                </span>
                                                {tip}
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    ) : null}
                </div>
            )}
        </div>
    );
};

// ==========================================
// INVESTMENT CARD COMPONENT
// ==========================================

const InvestmentCard = ({
    investment,
    isTop,
    isExpanded,
    onToggle,
    projection
}) => {

    const riskColor = getRiskColor(
        investment.risk);

    return (
        <div
            className="card"
            style={{
                border: isTop
                    ? '2px solid var(--primary)'
                    : '1px solid var(--gray-100)',
                position: 'relative',
                cursor: 'pointer',
                transition: 'var(--transition)'
            }}
            onClick={onToggle}
        >
            {/* Top Pick Badge */}
            {isTop && (
                <div style={{
                    position: 'absolute',
                    top: '-1px',
                    right: '16px',
                    padding: '3px 10px',
                    backgroundColor:
                        'var(--primary)',
                    color: 'white',
                    fontSize: '0.7rem',
                    fontWeight: '700',
                    borderRadius:
                        '0 0 var(--radius-md) var(--radius-md)'
                }}>
                    ⭐ TOP PICK
                </div>
            )}

            {/* Header */}
            <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: '1rem'
            }}>
                <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px'
                }}>
                    <span style={{
                        fontSize: '2rem'
                    }}>
                        {investment.icon || '💰'}
                    </span>
                    <div>
                        <p style={{
                            fontWeight: '600',
                            color:
                                'var(--gray-800)',
                            fontSize: '0.95rem'
                        }}>
                            {investment.name}
                        </p>
                        <span style={{
                            fontSize: '0.7rem',
                            fontWeight: '700',
                            padding: '2px 8px',
                            borderRadius:
                                'var(--radius-full)',
                            backgroundColor:
                                `${riskColor}20`,
                            color: riskColor
                        }}>
                            {investment.risk
                                ?.replace(/_/g, ' ')}
                            {' '}RISK
                        </span>
                    </div>
                </div>
                <div style={{
                    textAlign: 'right'
                }}>
                    <p style={{
                        fontSize: '1.1rem',
                        fontWeight: '700',
                        color: 'var(--success)'
                    }}>
                        {investment.minReturn}%
                        – {investment.maxReturn}%
                    </p>
                    <p style={{
                        fontSize: '0.7rem',
                        color: 'var(--gray-400)'
                    }}>
                        Expected Returns p.a.
                    </p>
                </div>
            </div>

            {/* Stats Row */}
            <div style={{
                display: 'grid',
                gridTemplateColumns:
                    '1fr 1fr 1fr',
                gap: '8px',
                marginBottom: '8px'
            }}>
                {[
                    {
                        label: 'Monthly SIP',
                        value: formatCurrency(
                            investment
                                .recommendedMonthlyAmount)
                    },
                    {
                        label: 'Liquidity',
                        value: investment
                            .liquidity
                            ?.replace(/_/g, ' ')
                    },
                    {
                        label: 'Min Horizon',
                        value:
                            `${investment
                                .minHorizonMonths
                            } mo`
                    }
                ].map((stat) => (
                    <div
                        key={stat.label}
                        style={{
                            textAlign: 'center',
                            padding: '6px',
                            backgroundColor:
                                'var(--gray-50)',
                            borderRadius:
                                'var(--radius-md)'
                        }}
                    >
                        <p style={{
                            fontSize: '0.7rem',
                            color:
                                'var(--gray-400)',
                            marginBottom: '2px'
                        }}>
                            {stat.label}
                        </p>
                        <p style={{
                            fontSize: '0.8rem',
                            fontWeight: '600',
                            color:
                                'var(--gray-700)'
                        }}>
                            {stat.value}
                        </p>
                    </div>
                ))}
            </div>

            {/* Expand/Collapse */}
            <div style={{
                display: 'flex',
                justifyContent: 'center',
                color: 'var(--gray-400)',
                marginTop: '8px'
            }}>
                {isExpanded
                    ? <FiChevronUp size={16} />
                    : <FiChevronDown size={16} />}
            </div>

            {/* Expanded Details */}
            {isExpanded && (
                <div style={{
                    borderTop:
                        '1px solid var(--gray-100)',
                    paddingTop: '1rem',
                    marginTop: '8px'
                }}>
                    {/* Description */}
                    <p style={{
                        fontSize: '0.85rem',
                        color: 'var(--gray-600)',
                        marginBottom: '1rem'
                    }}>
                        {investment.description}
                    </p>

                    {/* Projection */}
                    {projection && (
                        <div style={{
                            padding: '12px',
                            backgroundColor:
                                projection
                                    .goalAchievable
                                    ? 'var(--success-bg)'
                                    : 'var(--warning-bg)',
                            borderRadius:
                                'var(--radius-md)',
                            marginBottom: '1rem'
                        }}>
                            <p style={{
                                fontSize: '0.8rem',
                                fontWeight: '700',
                                color:
                                    projection
                                        .goalAchievable
                                        ? '#065f46'
                                        : '#92400e',
                                marginBottom: '8px'
                            }}>
                                {projection
                                    .goalAchievable
                                    ? '✅ Goal Achievable!'
                                    : '⚠️ Increase Contribution'}
                            </p>
                            <div style={{
                                display: 'grid',
                                gridTemplateColumns:
                                    '1fr 1fr',
                                gap: '8px'
                            }}>
                                {[
                                    {
                                        label:
                                            'Total Invested',
                                        value:
                                            formatCurrency(
                                                projection
                                                    .totalInvested
                                                || projection
                                                    .projection
                                                    ?.totalInvested)
                                    },
                                    {
                                        label:
                                            'Projected Value',
                                        value:
                                            formatCurrency(
                                                projection
                                                    .avgProjected
                                                || projection
                                                    .projection
                                                    ?.avgProjected)
                                    },
                                    {
                                        label:
                                            'Est. Returns',
                                        value:
                                            formatCurrency(
                                                projection
                                                    .estimatedReturns
                                                || projection
                                                    .projection
                                                    ?.estimatedReturns)
                                    },
                                    {
                                        label:
                                            'Shortfall',
                                        value:
                                            formatCurrency(
                                                projection
                                                    .shortfall
                                                || 0)
                                    }
                                ].map((item) => (
                                    <div
                                        key={
                                            item
                                                .label}
                                    >
                                        <p style={{
                                            fontSize:
                                                '0.7rem',
                                            color:
                                                'var(--gray-500)'
                                        }}>
                                            {item
                                                .label}
                                        </p>
                                        <p style={{
                                            fontSize:
                                                '0.85rem',
                                            fontWeight:
                                                '700',
                                            color:
                                                'var(--gray-800)'
                                        }}>
                                            {item
                                                .value}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Suitable For */}
                    <div style={{
                        fontSize: '0.8rem',
                        color: 'var(--gray-500)',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px'
                    }}>
                        <FiInfo size={12} />
                        <span>
                            Suitable for:{' '}
                            {investment.suitableFor}
                        </span>
                    </div>

                    {/* Tax Info */}
                    <div style={{
                        marginTop: '8px',
                        fontSize: '0.8rem',
                        color: investment.taxable
                            ? 'var(--warning)'
                            : 'var(--success)',
                        fontWeight: '500'
                    }}>
                        {investment.taxable
                            ? '⚠️ Returns are taxable'
                            : '✅ Tax-free returns'}
                    </div>
                </div>
            )}
        </div>
    );
};

// ==========================================
// HELPER
// ==========================================

const getGoalEmoji = (goalName) => {
    const emojis = {
        'Emergency Fund': '🛡️',
        'House Down Payment': '🏠',
        'Car Purchase': '🚗',
        'Vacation': '✈️',
        'Education': '📚',
        'Wedding': '💍',
        'Retirement': '🌅',
        'Business': '💼',
        'Investment': '📈',
        'Other': '🎯'
    };
    return emojis[goalName] || '🎯';
};

export default InvestmentSuggestionsPage;