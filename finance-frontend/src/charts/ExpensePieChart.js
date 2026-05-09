// ==========================================
// Expense Pie Chart Component
// Intelligent Financial Planning System
// ==========================================

import React from 'react';
import {
    PieChart,
    Pie,
    Cell,
    Tooltip,
    Legend,
    ResponsiveContainer
} from 'recharts';
import '../styles/Charts.css';

// ==========================================
// CHART COLORS
// ==========================================

const COLORS = [
    '#4f46e5',
    '#10b981',
    '#f59e0b',
    '#ef4444',
    '#3b82f6',
    '#8b5cf6',
    '#ec4899',
    '#14b8a6',
    '#f97316',
    '#6b7280'
];

// ==========================================
// CUSTOM TOOLTIP
// ==========================================

const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
        const data = payload[0];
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
                    marginBottom: '4px',
                    fontSize: '0.85rem'
                }}>
                    {data.name}
                </p>
                <p style={{
                    color: data.payload.fill,
                    fontWeight: '700',
                    fontSize: '1rem'
                }}>
                    ₹{data.value.toLocaleString(
                        'en-IN')}
                </p>
                <p style={{
                    color: 'var(--gray-400)',
                    fontSize: '0.75rem',
                    marginTop: '2px'
                }}>
                    {data.payload.percent
                        ? `${(
                            data.payload.percent * 100
                        ).toFixed(1)}%`
                        : ''}
                </p>
            </div>
        );
    }
    return null;
};

// ==========================================
// CUSTOM LEGEND
// ==========================================

const CustomLegend = ({ payload }) => {
    return (
        <div style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '8px',
            justifyContent: 'center',
            marginTop: '16px'
        }}>
            {payload.map((entry, index) => (
                <div
                    key={index}
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                        fontSize: '0.75rem',
                        color: 'var(--gray-600)'
                    }}
                >
                    <div style={{
                        width: '10px',
                        height: '10px',
                        borderRadius: '50%',
                        backgroundColor: entry.color,
                        flexShrink: 0
                    }} />
                    <span>{entry.value}</span>
                </div>
            ))}
        </div>
    );
};

// ==========================================
// EXPENSE PIE CHART COMPONENT
// ==========================================

const ExpensePieChart = ({
    data = [],
    title = 'Expense Distribution',
    height = 320
}) => {

    // ==========================================
    // EMPTY STATE
    // ==========================================

    if (!data || data.length === 0) {
        return (
            <div style={{
                height: `${height}px`,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--gray-400)'
            }}>
                <span style={{
                    fontSize: '3rem',
                    marginBottom: '12px',
                    opacity: 0.4
                }}>
                    🥧
                </span>
                <p style={{
                    fontSize: 'var(--font-size-sm)',
                    color: 'var(--gray-400)'
                }}>
                    No expense data available
                </p>
            </div>
        );
    }

    // ==========================================
    // RENDER
    // ==========================================

    return (
        <div>
            <ResponsiveContainer
                width="100%"
                height={height}
            >
                <PieChart>
                    <Pie
                        data={data}
                        cx="50%"
                        cy="45%"
                        innerRadius={70}
                        outerRadius={110}
                        paddingAngle={3}
                        dataKey="value"
                    >
                        {data.map((entry, index) => (
                            <Cell
                                key={`cell-${index}`}
                                fill={
                                    COLORS[
                                        index %
                                        COLORS.length
                                    ]
                                }
                                stroke="white"
                                strokeWidth={2}
                            />
                        ))}
                    </Pie>
                    <Tooltip
                        content={<CustomTooltip />}
                    />
                    <Legend
                        content={<CustomLegend />}
                    />
                </PieChart>
            </ResponsiveContainer>

            {/* Center Label */}
            <div style={{
                textAlign: 'center',
                marginTop: '-8px'
            }}>
                <p style={{
                    fontSize: 'var(--font-size-xs)',
                    color: 'var(--gray-400)',
                    fontWeight: '500'
                }}>
                    Total:{' '}
                    <span style={{
                        color: 'var(--primary)',
                        fontWeight: '700'
                    }}>
                        ₹{data
                            .reduce((sum, item) =>
                                sum + item.value, 0)
                            .toLocaleString('en-IN')}
                    </span>
                </p>
            </div>
        </div>
    );
};

export default ExpensePieChart;