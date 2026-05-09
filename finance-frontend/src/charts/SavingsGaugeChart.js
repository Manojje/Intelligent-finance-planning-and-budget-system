// ==========================================
// Savings Gauge Chart Component
// Intelligent Financial Planning System
// ==========================================

import React from 'react';
import {
    RadialBarChart,
    RadialBar,
    ResponsiveContainer,
    Tooltip
} from 'recharts';
import '../styles/Charts.css';

// ==========================================
// CUSTOM TOOLTIP
// ==========================================

const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
        return (
            <div style={{
                backgroundColor: 'white',
                border: '1px solid var(--gray-200)',
                borderRadius: 'var(--radius-md)',
                padding: '10px 14px',
                boxShadow: 'var(--shadow-md)'
            }}>
                <p style={{
                    fontWeight: '600',
                    color: 'var(--gray-800)',
                    fontSize: '0.85rem'
                }}>
                    {payload[0].name}
                </p>
                <p style={{
                    color: payload[0].fill,
                    fontWeight: '700',
                    fontSize: '1rem'
                }}>
                    {payload[0].value}%
                </p>
            </div>
        );
    }
    return null;
};

// ==========================================
// GET GAUGE COLOR
// ==========================================

const getGaugeColor = (percentage) => {
    if (percentage >= 25) return '#10b981';
    if (percentage >= 15) return '#4f46e5';
    if (percentage >= 10) return '#f59e0b';
    if (percentage >= 5)  return '#f97316';
    return '#ef4444';
};

// ==========================================
// GET GAUGE STATUS
// ==========================================

const getGaugeStatus = (percentage) => {
    if (percentage >= 25) return 'Excellent';
    if (percentage >= 15) return 'Good';
    if (percentage >= 10) return 'Average';
    if (percentage >= 5)  return 'Below Average';
    return 'Poor';
};

// ==========================================
// SAVINGS GAUGE CHART COMPONENT
// ==========================================

const SavingsGaugeChart = ({
    savingsRate = 0,
    monthlySavings = 0,
    monthlyIncome = 0,
    height = 240
}) => {

    const percentage = Math.min(
        Math.max(savingsRate, 0), 100);
    const color = getGaugeColor(percentage);
    const status = getGaugeStatus(percentage);

    // Chart data
    const chartData = [
        {
            name: 'Savings Rate',
            value: parseFloat(percentage.toFixed(1)),
            fill: color
        }
    ];

    // ==========================================
    // RENDER
    // ==========================================

    return (
        <div style={{
            position: 'relative',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center'
        }}>

            {/* Radial Chart */}
            <ResponsiveContainer
                width="100%"
                height={height}
            >
                <RadialBarChart
                    cx="50%"
                    cy="55%"
                    innerRadius="60%"
                    outerRadius="90%"
                    startAngle={180}
                    endAngle={-180}
                    data={chartData}
                    barSize={18}
                >
                    {/* Background Track */}
                    <RadialBar
                        background={{
                            fill: 'var(--gray-100)'
                        }}
                        dataKey="value"
                        cornerRadius={10}
                        max={100}
                    />
                    <Tooltip
                        content={<CustomTooltip />}
                    />
                </RadialBarChart>
            </ResponsiveContainer>

            {/* Center Content */}
            <div style={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -60%)',
                textAlign: 'center',
                pointerEvents: 'none'
            }}>
                <p style={{
                    fontSize: '2rem',
                    fontWeight: '800',
                    color: color,
                    lineHeight: '1'
                }}>
                    {percentage.toFixed(1)}%
                </p>
                <p style={{
                    fontSize: '0.75rem',
                    color: 'var(--gray-500)',
                    marginTop: '4px',
                    fontWeight: '500'
                }}>
                    Savings Rate
                </p>
                <div style={{
                    marginTop: '6px',
                    padding: '3px 10px',
                    borderRadius: 'var(--radius-full)',
                    backgroundColor: `${color}20`,
                    display: 'inline-block'
                }}>
                    <span style={{
                        fontSize: '0.7rem',
                        fontWeight: '700',
                        color: color
                    }}>
                        {status}
                    </span>
                </div>
            </div>

            {/* Bottom Stats */}
            <div style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '12px',
                width: '100%',
                marginTop: '8px',
                padding: '12px',
                backgroundColor: 'var(--gray-50)',
                borderRadius: 'var(--radius-lg)'
            }}>
                {/* Monthly Savings */}
                <div style={{
                    textAlign: 'center'
                }}>
                    <p style={{
                        fontSize: '0.7rem',
                        color: 'var(--gray-400)',
                        marginBottom: '4px'
                    }}>
                        Monthly Savings
                    </p>
                    <p style={{
                        fontSize: '0.9rem',
                        fontWeight: '700',
                        color: 'var(--success)'
                    }}>
                        ₹{Number(monthlySavings)
                            .toLocaleString('en-IN')}
                    </p>
                </div>

                {/* Monthly Income */}
                <div style={{
                    textAlign: 'center',
                    borderLeft:
                        '1px solid var(--gray-200)'
                }}>
                    <p style={{
                        fontSize: '0.7rem',
                        color: 'var(--gray-400)',
                        marginBottom: '4px'
                    }}>
                        Monthly Income
                    </p>
                    <p style={{
                        fontSize: '0.9rem',
                        fontWeight: '700',
                        color: 'var(--primary)'
                    }}>
                        ₹{Number(monthlyIncome)
                            .toLocaleString('en-IN')}
                    </p>
                </div>
            </div>

            {/* Target Indicator */}
            <div style={{
                width: '100%',
                marginTop: '12px'
            }}>
                <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    marginBottom: '6px'
                }}>
                    <span style={{
                        fontSize: '0.7rem',
                        color: 'var(--gray-500)'
                    }}>
                        Current: {percentage.toFixed(1)}%
                    </span>
                    <span style={{
                        fontSize: '0.7rem',
                        color: 'var(--gray-500)'
                    }}>
                        Target: 20%
                    </span>
                </div>

                {/* Progress Bar */}
                <div style={{
                    width: '100%',
                    height: '6px',
                    backgroundColor:
                        'var(--gray-200)',
                    borderRadius:
                        'var(--radius-full)',
                    overflow: 'hidden'
                }}>
                    <div style={{
                        height: '100%',
                        width: `${Math.min(
                            (percentage / 20) * 100,
                            100
                        )}%`,
                        backgroundColor: color,
                        borderRadius:
                            'var(--radius-full)',
                        transition: 'width 0.5s ease'
                    }} />
                </div>

                <p style={{
                    fontSize: '0.7rem',
                    color: 'var(--gray-400)',
                    marginTop: '4px',
                    textAlign: 'center'
                }}>
                    {percentage >= 20
                        ? '✅ Target achieved!'
                        : `${(20 - percentage)
                            .toFixed(1)}% more to reach 20% target`
                    }
                </p>
            </div>
        </div>
    );
};

export default SavingsGaugeChart;