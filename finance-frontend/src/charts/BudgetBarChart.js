// ==========================================
// Budget Bar Chart Component
// Intelligent Financial Planning System
// ==========================================

import React from 'react';
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer,
    Cell,
    ReferenceLine
} from 'recharts';
import '../styles/Charts.css';

// ==========================================
// CUSTOM TOOLTIP
// ==========================================

const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
        const budget = payload.find(
            (p) => p.dataKey === 'budget');
        const actual = payload.find(
            (p) => p.dataKey === 'actual');

        const isOverBudget =
            actual?.value > budget?.value;

        return (
            <div style={{
                backgroundColor: 'white',
                border: '1px solid var(--gray-200)',
                borderRadius: 'var(--radius-md)',
                padding: '12px 16px',
                boxShadow: 'var(--shadow-md)',
                minWidth: '180px'
            }}>
                <p style={{
                    fontWeight: '600',
                    color: 'var(--gray-700)',
                    marginBottom: '8px',
                    fontSize: '0.8rem',
                    borderBottom:
                        '1px solid var(--gray-100)',
                    paddingBottom: '6px'
                }}>
                    {label}
                </p>

                {payload.map((entry, index) => (
                    <div
                        key={index}
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent:
                                'space-between',
                            gap: '12px',
                            marginTop: '6px'
                        }}
                    >
                        <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '6px'
                        }}>
                            <div style={{
                                width: '8px',
                                height: '8px',
                                borderRadius: '2px',
                                backgroundColor:
                                    entry.fill ||
                                    entry.color
                            }} />
                            <span style={{
                                fontSize: '0.75rem',
                                color:
                                    'var(--gray-500)'
                            }}>
                                {entry.name}
                            </span>
                        </div>
                        <span style={{
                            fontSize: '0.8rem',
                            fontWeight: '600',
                            color: entry.fill ||
                                entry.color
                        }}>
                            ₹{Number(entry.value)
                                .toLocaleString(
                                    'en-IN')}
                        </span>
                    </div>
                ))}

                {/* Over/Under Budget Status */}
                {budget && actual && (
                    <div style={{
                        marginTop: '8px',
                        paddingTop: '6px',
                        borderTop:
                            '1px solid var(--gray-100)',
                        fontSize: '0.75rem',
                        fontWeight: '600',
                        color: isOverBudget
                            ? 'var(--danger)'
                            : 'var(--success)'
                    }}>
                        {isOverBudget
                            ? `Over by ₹${
                                (actual.value -
                                    budget.value)
                                .toLocaleString(
                                    'en-IN')}`
                            : `Under by ₹${
                                (budget.value -
                                    actual.value)
                                .toLocaleString(
                                    'en-IN')}`
                        }
                    </div>
                )}
            </div>
        );
    }
    return null;
};

// ==========================================
// FORMAT Y AXIS
// ==========================================

const formatYAxis = (value) => {
    if (value >= 100000) {
        return `₹${(value / 100000).toFixed(1)}L`;
    }
    if (value >= 1000) {
        return `₹${(value / 1000).toFixed(0)}K`;
    }
    return `₹${value}`;
};

// ==========================================
// BUDGET BAR CHART COMPONENT
// ==========================================

const BudgetBarChart = ({
    data = [],
    height = 300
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
                    📊
                </span>
                <p style={{
                    fontSize: 'var(--font-size-sm)',
                    color: 'var(--gray-400)'
                }}>
                    No budget data available
                </p>
            </div>
        );
    }

    // ==========================================
    // RENDER
    // ==========================================

    return (
        <ResponsiveContainer
            width="100%"
            height={height}
        >
            <BarChart
                data={data}
                margin={{
                    top: 10,
                    right: 10,
                    left: 10,
                    bottom: 0
                }}
                barCategoryGap="30%"
                barGap={4}
            >
                <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="var(--gray-100)"
                    vertical={false}
                />
                <XAxis
                    dataKey="category"
                    tick={{
                        fontSize: 11,
                        fill: 'var(--gray-400)'
                    }}
                    axisLine={false}
                    tickLine={false}
                />
                <YAxis
                    tickFormatter={formatYAxis}
                    tick={{
                        fontSize: 11,
                        fill: 'var(--gray-400)'
                    }}
                    axisLine={false}
                    tickLine={false}
                    width={65}
                />
                <Tooltip
                    content={<CustomTooltip />}
                    cursor={{
                        fill: 'rgba(0,0,0,0.03)'
                    }}
                />
                <Legend
                    wrapperStyle={{
                        fontSize: '12px',
                        paddingTop: '16px'
                    }}
                />

                {/* Budget Bar */}
                <Bar
                    dataKey="budget"
                    name="Budget"
                    fill="#e0e7ff"
                    radius={[4, 4, 0, 0]}
                    maxBarSize={60}
                >
                    {data.map((entry, index) => (
                        <Cell
                            key={`budget-${index}`}
                            fill={`${
                                entry.color ||
                                '#4f46e5'
                            }30`}
                            stroke={
                                entry.color ||
                                '#4f46e5'
                            }
                            strokeWidth={1}
                        />
                    ))}
                </Bar>

                {/* Actual Bar */}
                <Bar
                    dataKey="actual"
                    name="Actual"
                    radius={[4, 4, 0, 0]}
                    maxBarSize={60}
                >
                    {data.map((entry, index) => (
                        <Cell
                            key={`actual-${index}`}
                            fill={
                                entry.actual >
                                entry.budget
                                    ? '#ef4444'
                                    : entry.color ||
                                      '#4f46e5'
                            }
                        />
                    ))}
                </Bar>

            </BarChart>
        </ResponsiveContainer>
    );
};

export default BudgetBarChart;