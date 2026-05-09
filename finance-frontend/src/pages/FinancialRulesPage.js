// ==========================================
// Financial Rules Page
// Intelligent Financial Planning System
// ==========================================

import React, { useState, useEffect } from 'react';
import { FiRefreshCw, FiInfo } from 'react-icons/fi';
import {
    getAllRulesFromML,
    getRuleStatusColor,
    getRuleStatusIcon,
    formatRupees,
    RULE_DESCRIPTIONS
} from '../services/financialRulesService';
import {
    getIncomeByUser
} from '../services/incomeService';
import {
    getExpensesByUser
} from '../services/expenseService';
import { getCurrentUser } from
    '../services/authService';
import LoadingSpinner from
    '../components/LoadingSpinner';
import AlertMessage from
    '../components/AlertMessage';

const FinancialRulesPage = () => {

    const user = getCurrentUser();

    // ==========================================
    // STATE
    // ==========================================

    const [loading, setLoading] =
        useState(true);
    const [error, setError] = useState('');
    const [rulesData, setRulesData] =
        useState(null);
    const [carPrice, setCarPrice] =
        useState(500000);
    const [interestRate, setInterestRate] =
        useState(10);
    const [showCarForm, setShowCarForm] =
        useState(false);
    const [activeRule, setActiveRule] =
        useState(null);

    // ==========================================
    // FETCH DATA
    // ==========================================

    useEffect(() => {
        if (user?.userId) {
            fetchRulesData();
        }
    }, []);

    const fetchRulesData = async () => {
        setLoading(true);
        setError('');
        try {
            const [incomeData, expenseData] =
                await Promise.all([
                    getIncomeByUser(user.userId),
                    getExpensesByUser(user.userId)
                ]);

            const monthlyIncome =
                incomeData.currentMonthIncome
                || 0;
            const monthlyExpenses =
                expenseData.currentMonthExpenses
                || 0;
            const totalIncome =
                incomeData.totalIncome || 0;
            const totalExpenses =
                expenseData.totalExpenses || 0;
            const totalSavings = Math.max(
                totalIncome - totalExpenses, 0);
            const catExpenses =
                expenseData.expensesByCategory
                || {};
            const monthlyRent =
                catExpenses['Rent'] || 0;
            const entertainment =
                catExpenses['Entertainment'] || 0;
            const shopping =
                catExpenses['Shopping'] || 0;

            const data = await getAllRulesFromML(
                user.userId,
                monthlyIncome,
                monthlyExpenses,
                totalSavings,
                monthlyRent,
                entertainment,
                shopping,
                carPrice,
                interestRate
            );

            setRulesData(data);
        } catch (err) {
            setError(
                'Failed to load financial rules');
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
                message="Analysing your financial rules..."
            />
        );
    }

    const rules = rulesData?.rules || {};
    const summary = rulesData?.summary || {};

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
                        7 Financial Rules
                    </h2>
                    <p style={{
                        color: 'var(--gray-500)',
                        fontSize:
                            'var(--font-size-sm)',
                        marginTop: '4px'
                    }}>
                        Track how well you follow
                        key financial principles
                    </p>
                </div>
                <button
                    className="btn btn-outline"
                    onClick={fetchRulesData}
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

            {/* Overall Score */}
            {summary && (
                <div className="card" style={{
                    marginBottom: '2rem',
                    background:
                        'linear-gradient(135deg, '
                        + '#1e1b4b, #4f46e5)',
                    border: 'none'
                }}>
                    <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent:
                            'space-between'
                    }}>
                        <div>
                            <p style={{
                                color:
                                    'rgba(255,255,255,0.7)',
                                fontSize: '0.9rem',
                                marginBottom: '8px'
                            }}>
                                Overall Financial
                                Rules Score
                            </p>
                            <h2 style={{
                                color: 'white',
                                fontSize: '2.5rem',
                                fontWeight: '800',
                                lineHeight: '1'
                            }}>
                                {summary
                                    .overallScore
                                    || 0}%
                            </h2>
                            <span style={{
                                display:
                                    'inline-block',
                                marginTop: '8px',
                                padding:
                                    '4px 12px',
                                borderRadius:
                                    'var(--radius-full)',
                                backgroundColor:
                                    'rgba(255,255,255,0.2)',
                                color: 'white',
                                fontSize:
                                    '0.8rem',
                                fontWeight: '600'
                            }}>
                                {summary
                                    .overallStatus
                                    || 'N/A'}
                            </span>
                        </div>

                        <div style={{
                            display: 'flex',
                            gap: '2rem'
                        }}>
                            <div style={{
                                textAlign:
                                    'center'
                            }}>
                                <p style={{
                                    fontSize:
                                        '2rem',
                                    fontWeight:
                                        '700',
                                    color: '#10b981'
                                }}>
                                    {summary
                                        .rulesFollowed
                                        || 0}
                                </p>
                                <p style={{
                                    color:
                                        'rgba(255,255,255,0.6)',
                                    fontSize:
                                        '0.8rem'
                                }}>
                                    Rules Followed
                                </p>
                            </div>
                            <div style={{
                                textAlign:
                                    'center'
                            }}>
                                <p style={{
                                    fontSize:
                                        '2rem',
                                    fontWeight:
                                        '700',
                                    color: '#ef4444'
                                }}>
                                    {summary
                                        .rulesViolated
                                        || 0}
                                </p>
                                <p style={{
                                    color:
                                        'rgba(255,255,255,0.6)',
                                    fontSize:
                                        '0.8rem'
                                }}>
                                    Rules Violated
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Progress bar */}
                    <div style={{
                        marginTop: '1.5rem',
                        height: '8px',
                        backgroundColor:
                            'rgba(255,255,255,0.2)',
                        borderRadius:
                            'var(--radius-full)',
                        overflow: 'hidden'
                    }}>
                        <div style={{
                            height: '100%',
                            width: `${summary
                                .overallScore
                                || 0}%`,
                            backgroundColor:
                                '#10b981',
                            borderRadius:
                                'var(--radius-full)',
                            transition:
                                'width 0.5s ease'
                        }} />
                    </div>
                </div>
            )}

            {/* Rules Grid */}
            <div className="grid-2">

                {/* Rule 1 — 50/30/20 */}
                <RuleCard
                    ruleKey="rule1"
                    rule={rules.rule1_50_30_20}
                    desc={RULE_DESCRIPTIONS.rule1}
                    isActive={
                        activeRule === 'rule1'}
                    onToggle={() =>
                        setActiveRule(
                            activeRule === 'rule1'
                                ? null : 'rule1')}
                    renderDetails={() => (
                        <div>
                            {[
                                {
                                    label:
                                        'Needs (50%)',
                                    value:
                                        formatRupees(
                                            rules
                                            .rule1_50_30_20
                                            ?.needsLimit),
                                    color:
                                        'var(--primary)'
                                },
                                {
                                    label:
                                        'Wants (30%)',
                                    value:
                                        formatRupees(
                                            rules
                                            .rule1_50_30_20
                                            ?.wantsLimit),
                                    color:
                                        'var(--success)'
                                },
                                {
                                    label:
                                        'Savings (20%)',
                                    value:
                                        formatRupees(
                                            rules
                                            .rule1_50_30_20
                                            ?.savingsLimit),
                                    color:
                                        'var(--warning)'
                                },
                                {
                                    label:
                                        'Actual Expenses',
                                    value:
                                        formatRupees(
                                            rules
                                            .rule1_50_30_20
                                            ?.actualExpenses),
                                    color:
                                        'var(--danger)'
                                }
                            ].map((item) => (
                                <DetailRow
                                    key={item.label}
                                    label={
                                        item.label}
                                    value={
                                        item.value}
                                    color={
                                        item.color}
                                />
                            ))}
                        </div>
                    )}
                />

                {/* Rule 2 — 4% Rule */}
                <RuleCard
                    ruleKey="rule2"
                    rule={rules.rule2_4_percent}
                    desc={RULE_DESCRIPTIONS.rule2}
                    isActive={
                        activeRule === 'rule2'}
                    onToggle={() =>
                        setActiveRule(
                            activeRule === 'rule2'
                                ? null : 'rule2')}
                    renderDetails={() => (
                        <div>
                            {[
                                {
                                    label:
                                        'Total Savings',
                                    value:
                                        formatRupees(
                                            rules
                                            .rule2_4_percent
                                            ?.totalSavings),
                                    color:
                                        'var(--primary)'
                                },
                                {
                                    label:
                                        'Annual Withdrawal',
                                    value:
                                        formatRupees(
                                            rules
                                            .rule2_4_percent
                                            ?.annualWithdrawal),
                                    color:
                                        'var(--success)'
                                },
                                {
                                    label:
                                        'Monthly Withdrawal',
                                    value:
                                        formatRupees(
                                            rules
                                            .rule2_4_percent
                                            ?.monthlyWithdrawal),
                                    color:
                                        'var(--warning)'
                                },
                                {
                                    label:
                                        'Required Corpus',
                                    value:
                                        formatRupees(
                                            rules
                                            .rule2_4_percent
                                            ?.requiredCorpus),
                                    color:
                                        'var(--info)'
                                },
                                {
                                    label:
                                        'Shortfall',
                                    value:
                                        formatRupees(
                                            rules
                                            .rule2_4_percent
                                            ?.shortfall),
                                    color:
                                        'var(--danger)'
                                }
                            ].map((item) => (
                                <DetailRow
                                    key={item.label}
                                    label={
                                        item.label}
                                    value={
                                        item.value}
                                    color={
                                        item.color}
                                />
                            ))}
                        </div>
                    )}
                />

                {/* Rule 3 — Emergency Fund */}
                <RuleCard
                    ruleKey="rule3"
                    rule={
                        rules.rule3_emergency_fund}
                    desc={RULE_DESCRIPTIONS.rule3}
                    isActive={
                        activeRule === 'rule3'}
                    onToggle={() =>
                        setActiveRule(
                            activeRule === 'rule3'
                                ? null : 'rule3')}
                    renderDetails={() => (
                        <div>
                            {[
                                {
                                    label:
                                        'Current Savings',
                                    value:
                                        formatRupees(
                                            rules
                                            .rule3_emergency_fund
                                            ?.currentSavings),
                                    color:
                                        'var(--primary)'
                                },
                                {
                                    label:
                                        'Min Required (3x)',
                                    value:
                                        formatRupees(
                                            rules
                                            .rule3_emergency_fund
                                            ?.minimumRequired),
                                    color:
                                        'var(--warning)'
                                },
                                {
                                    label:
                                        'Max Required (6x)',
                                    value:
                                        formatRupees(
                                            rules
                                            .rule3_emergency_fund
                                            ?.maximumRequired),
                                    color:
                                        'var(--success)'
                                },
                                {
                                    label:
                                        'Coverage Months',
                                    value:
                                        `${rules
                                        .rule3_emergency_fund
                                        ?.coverageMonths
                                        ?.toFixed(1)
                                        || 0} months`,
                                    color:
                                        'var(--info)'
                                }
                            ].map((item) => (
                                <DetailRow
                                    key={item.label}
                                    label={
                                        item.label}
                                    value={
                                        item.value}
                                    color={
                                        item.color}
                                />
                            ))}

                            {/* Progress bar */}
                            <div style={{
                                marginTop: '12px'
                            }}>
                                <div style={{
                                    display: 'flex',
                                    justifyContent:
                                        'space-between',
                                    fontSize:
                                        '0.75rem',
                                    color:
                                        'var(--gray-500)',
                                    marginBottom:
                                        '4px'
                                }}>
                                    <span>
                                        0 months
                                    </span>
                                    <span>
                                        6 months
                                    </span>
                                </div>
                                <div style={{
                                    height: '8px',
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
                                            Math.min(
                                            (rules
                                            .rule3_emergency_fund
                                            ?.coverageMonths
                                            || 0) / 6
                                            * 100,
                                            100)}%`,
                                        backgroundColor:
                                            getRuleStatusColor(
                                            rules
                                            .rule3_emergency_fund
                                            ?.status),
                                        borderRadius:
                                            'var(--radius-full)'
                                    }} />
                                </div>
                            </div>
                        </div>
                    )}
                />

                {/* Rule 4 — Rent Rule */}
                <RuleCard
                    ruleKey="rule4"
                    rule={rules.rule4_rent}
                    desc={RULE_DESCRIPTIONS.rule4}
                    isActive={
                        activeRule === 'rule4'}
                    onToggle={() =>
                        setActiveRule(
                            activeRule === 'rule4'
                                ? null : 'rule4')}
                    renderDetails={() => (
                        <div>
                            {[
                                {
                                    label:
                                        'Current Rent',
                                    value:
                                        formatRupees(
                                            rules
                                            .rule4_rent
                                            ?.currentRent),
                                    color:
                                        'var(--primary)'
                                },
                                {
                                    label:
                                        'Max Allowed',
                                    value:
                                        formatRupees(
                                            rules
                                            .rule4_rent
                                            ?.maxAllowedRent),
                                    color:
                                        'var(--success)'
                                },
                                {
                                    label:
                                        'Rent %',
                                    value:
                                        `${rules
                                        .rule4_rent
                                        ?.rentPercentage
                                        ?.toFixed(1)
                                        || 0}%`,
                                    color:
                                        rules
                                        .rule4_rent
                                        ?.isCompliant
                                            ? 'var(--success)'
                                            : 'var(--danger)'
                                }
                            ].map((item) => (
                                <DetailRow
                                    key={item.label}
                                    label={
                                        item.label}
                                    value={
                                        item.value}
                                    color={
                                        item.color}
                                />
                            ))}
                        </div>
                    )}
                />

                {/* Rule 5 — 2x Investing */}
                <RuleCard
                    ruleKey="rule5"
                    rule={
                        rules.rule5_2x_investing}
                    desc={RULE_DESCRIPTIONS.rule5}
                    isActive={
                        activeRule === 'rule5'}
                    onToggle={() =>
                        setActiveRule(
                            activeRule === 'rule5'
                                ? null : 'rule5')}
                    renderDetails={() => (
                        <div>
                            {[
                                {
                                    label:
                                        'Entertainment',
                                    value:
                                        formatRupees(
                                            rules
                                            .rule5_2x_investing
                                            ?.entertainmentSpend),
                                    color:
                                        'var(--primary)'
                                },
                                {
                                    label:
                                        'Shopping',
                                    value:
                                        formatRupees(
                                            rules
                                            .rule5_2x_investing
                                            ?.shoppingSpend),
                                    color:
                                        'var(--warning)'
                                },
                                {
                                    label:
                                        'Total Luxury',
                                    value:
                                        formatRupees(
                                            rules
                                            .rule5_2x_investing
                                            ?.totalLuxurySpend),
                                    color:
                                        'var(--danger)'
                                },
                                {
                                    label:
                                        'Invest Same',
                                    value:
                                        formatRupees(
                                            rules
                                            .rule5_2x_investing
                                            ?.recommendedInvestment),
                                    color:
                                        'var(--success)'
                                }
                            ].map((item) => (
                                <DetailRow
                                    key={item.label}
                                    label={
                                        item.label}
                                    value={
                                        item.value}
                                    color={
                                        item.color}
                                />
                            ))}
                        </div>
                    )}
                />

                {/* Rule 6 — Car Loan */}
                <RuleCard
                    ruleKey="rule6"
                    rule={rules.rule6_car_loan}
                    desc={RULE_DESCRIPTIONS.rule6}
                    isActive={
                        activeRule === 'rule6'}
                    onToggle={() =>
                        setActiveRule(
                            activeRule === 'rule6'
                                ? null : 'rule6')}
                    renderDetails={() => (
                        <div>
                            {/* Car Price Input */}
                            <div style={{
                                marginBottom:
                                    '12px'
                            }}>
                                <label style={{
                                    fontSize:
                                        '0.8rem',
                                    color:
                                        'var(--gray-500)',
                                    marginBottom:
                                        '6px',
                                    display: 'block'
                                }}>
                                    Enter Car Price
                                </label>
                                <div style={{
                                    display: 'flex',
                                    gap: '8px'
                                }}>
                                    <input
                                        type="number"
                                        className="form-input"
                                        value={
                                            carPrice}
                                        onChange={(e) =>
                                            setCarPrice(
                                                parseFloat(
                                                    e
                                                    .target
                                                    .value))}
                                        style={{
                                            flex: 1
                                        }}
                                    />
                                    <button
                                        className="btn btn-primary btn-sm"
                                        onClick={
                                            fetchRulesData}
                                    >
                                        Check
                                    </button>
                                </div>
                            </div>

                            {[
                                {
                                    label:
                                        'Car Price',
                                    value:
                                        formatRupees(
                                            rules
                                            .rule6_car_loan
                                            ?.carPrice),
                                    color:
                                        'var(--primary)'
                                },
                                {
                                    label:
                                        'Min Down (20%)',
                                    value:
                                        formatRupees(
                                            rules
                                            .rule6_car_loan
                                            ?.minimumDownPayment),
                                    color:
                                        'var(--warning)'
                                },
                                {
                                    label:
                                        'Monthly EMI',
                                    value:
                                        formatRupees(
                                            rules
                                            .rule6_car_loan
                                            ?.estimatedEMI),
                                    color:
                                        'var(--danger)'
                                },
                                {
                                    label:
                                        'Max Affordable',
                                    value:
                                        formatRupees(
                                            rules
                                            .rule6_car_loan
                                            ?.maxAffordableCarPrice),
                                    color:
                                        'var(--success)'
                                }
                            ].map((item) => (
                                <DetailRow
                                    key={item.label}
                                    label={
                                        item.label}
                                    value={
                                        item.value}
                                    color={
                                        item.color}
                                />
                            ))}
                        </div>
                    )}
                />

                {/* Rule 7 — Rule of 72 */}
                <RuleCard
                    ruleKey="rule7"
                    rule={rules.rule7_rule_of_72}
                    desc={RULE_DESCRIPTIONS.rule7}
                    isActive={
                        activeRule === 'rule7'}
                    onToggle={() =>
                        setActiveRule(
                            activeRule === 'rule7'
                                ? null : 'rule7')}
                    renderDetails={() => (
                        <div>
                            {/* Rate Input */}
                            <div style={{
                                marginBottom:
                                    '12px'
                            }}>
                                <label style={{
                                    fontSize:
                                        '0.8rem',
                                    color:
                                        'var(--gray-500)',
                                    marginBottom:
                                        '6px',
                                    display: 'block'
                                }}>
                                    Interest Rate %
                                </label>
                                <div style={{
                                    display: 'flex',
                                    gap: '8px'
                                }}>
                                    <input
                                        type="number"
                                        className="form-input"
                                        value={
                                            interestRate}
                                        onChange={(e) =>
                                            setInterestRate(
                                                parseFloat(
                                                    e
                                                    .target
                                                    .value))}
                                        min="1"
                                        max="30"
                                        style={{
                                            flex: 1
                                        }}
                                    />
                                    <button
                                        className="btn btn-primary btn-sm"
                                        onClick={
                                            fetchRulesData}
                                    >
                                        Calculate
                                    </button>
                                </div>
                            </div>

                            {[
                                {
                                    label:
                                        'Interest Rate',
                                    value:
                                        `${rules
                                        .rule7_rule_of_72
                                        ?.interestRate
                                        || 10}%`,
                                    color:
                                        'var(--primary)'
                                },
                                {
                                    label:
                                        'Years to Double',
                                    value:
                                        `${rules
                                        .rule7_rule_of_72
                                        ?.yearsToDouble
                                        ?.toFixed(1)
                                        || 7.2} years`,
                                    color:
                                        'var(--success)'
                                },
                                {
                                    label:
                                        'Current Savings',
                                    value:
                                        formatRupees(
                                            rules
                                            .rule7_rule_of_72
                                            ?.currentSavings),
                                    color:
                                        'var(--warning)'
                                },
                                {
                                    label:
                                        'Doubled Amount',
                                    value:
                                        formatRupees(
                                            rules
                                            .rule7_rule_of_72
                                            ?.projectedDoubledAmount),
                                    color:
                                        'var(--teal)'
                                        || '#14b8a6'
                                }
                            ].map((item) => (
                                <DetailRow
                                    key={item.label}
                                    label={
                                        item.label}
                                    value={
                                        item.value}
                                    color={
                                        item.color}
                                />
                            ))}

                            {/* Rate Comparison */}
                            {rules.rule7_rule_of_72
                                ?.rateComparison && (
                                <div style={{
                                    marginTop: '12px',
                                    padding: '10px',
                                    backgroundColor:
                                        'var(--gray-50)',
                                    borderRadius:
                                        'var(--radius-md)'
                                }}>
                                    <p style={{
                                        fontSize:
                                            '0.75rem',
                                        fontWeight:
                                            '600',
                                        color:
                                            'var(--gray-600)',
                                        marginBottom:
                                            '6px'
                                    }}>
                                        Rate Comparison
                                    </p>
                                    {Object.entries(
                                        rules
                                        .rule7_rule_of_72
                                        .rateComparison
                                    ).map(
                                        ([rate, yrs]) => (
                                        <div
                                            key={rate}
                                            style={{
                                                display:
                                                    'flex',
                                                justifyContent:
                                                    'space-between',
                                                fontSize:
                                                    '0.75rem',
                                                marginBottom:
                                                    '3px'
                                            }}
                                        >
                                            <span style={{
                                                color:
                                                    'var(--gray-500)'
                                            }}>
                                                {rate}
                                            </span>
                                            <span style={{
                                                fontWeight:
                                                    '600',
                                                color:
                                                    'var(--primary)'
                                            }}>
                                                {yrs} yrs
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}
                />
            </div>
        </div>
    );
};

// ==========================================
// RULE CARD COMPONENT
// ==========================================

const RuleCard = ({
    ruleKey,
    rule,
    desc,
    isActive,
    onToggle,
    renderDetails
}) => {

    const status = rule?.status
        || rule?.isCompliant !== undefined
            ? (rule?.isCompliant
                ? 'COMPLIANT' : 'OVER_LIMIT')
            : 'N/A';

    const statusColor =
        getRuleStatusColor(status);
    const statusIcon =
        getRuleStatusIcon(status);

    return (
        <div className="card" style={{
            border: isActive
                ? `2px solid ${desc.color}`
                : '1px solid var(--gray-100)',
            transition: 'var(--transition)'
        }}>
            {/* Card Header */}
            <div
                style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    justifyContent:
                        'space-between',
                    cursor: 'pointer',
                    marginBottom:
                        isActive ? '1rem' : '0'
                }}
                onClick={onToggle}
            >
                <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px'
                }}>
                    {/* Icon */}
                    <div style={{
                        width: '46px',
                        height: '46px',
                        borderRadius:
                            'var(--radius-lg)',
                        backgroundColor:
                            `${desc.color}20`,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '1.4rem',
                        flexShrink: 0
                    }}>
                        {desc.icon}
                    </div>

                    <div>
                        <p style={{
                            fontWeight: '600',
                            color:
                                'var(--gray-800)',
                            fontSize: '0.95rem',
                            marginBottom: '4px'
                        }}>
                            {desc.name}
                        </p>
                        <p style={{
                            fontSize: '0.75rem',
                            color:
                                'var(--gray-400)'
                        }}>
                            {desc.description}
                        </p>
                    </div>
                </div>

                {/* Status Badge */}
                <div style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'flex-end',
                    gap: '4px'
                }}>
                    <span style={{
                        fontSize: '1.2rem'
                    }}>
                        {statusIcon}
                    </span>
                    <span style={{
                        fontSize: '0.7rem',
                        fontWeight: '700',
                        color: statusColor,
                        textAlign: 'right',
                        maxWidth: '80px'
                    }}>
                        {status?.replace(/_/g, ' ')}
                    </span>
                </div>
            </div>

            {/* Expanded Details */}
            {isActive && renderDetails && (
                <div style={{
                    borderTop:
                        '1px solid var(--gray-100)',
                    paddingTop: '1rem'
                }}>
                    {renderDetails()}

                    {/* Tip */}
                    <div style={{
                        marginTop: '12px',
                        padding: '8px 12px',
                        backgroundColor:
                            `${desc.color}10`,
                        borderRadius:
                            'var(--radius-md)',
                        borderLeft:
                            `3px solid ${desc.color}`,
                        fontSize: '0.8rem',
                        color: desc.color
                    }}>
                        💡 {desc.tip}
                    </div>
                </div>
            )}

            {/* Click hint */}
            {!isActive && (
                <p style={{
                    fontSize: '0.7rem',
                    color: 'var(--gray-400)',
                    marginTop: '8px',
                    textAlign: 'right'
                }}>
                    Click to expand ↓
                </p>
            )}
        </div>
    );
};

// ==========================================
// DETAIL ROW COMPONENT
// ==========================================

const DetailRow = ({ label, value, color }) => (
    <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '6px 0',
        borderBottom:
            '1px solid var(--gray-100)'
    }}>
        <span style={{
            fontSize: '0.8rem',
            color: 'var(--gray-500)'
        }}>
            {label}
        </span>
        <span style={{
            fontSize: '0.85rem',
            fontWeight: '600',
            color: color
                || 'var(--gray-800)'
        }}>
            {value}
        </span>
    </div>
);

export default FinancialRulesPage;