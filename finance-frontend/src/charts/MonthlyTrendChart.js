// ==========================================
// Monthly Trend Chart Component
// Intelligent Financial Planning System
// ==========================================

import React from 'react';
import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer,
    Area,
    AreaChart
} from 'recharts';
import '../styles/Charts.css';

// ==========================================
// CUSTOM TOOLTIP
// ==========================================

const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
        return (
            <div style={{
                backgroundColor: 'white',
                border: '1px solid var(--gray-200)',
                borderRadius: 'var(--radius-md)',
                padding: '12px 16px',
                boxShadow: 'var(--shadow-md)',
                minWidth: '160px'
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
                            marginTop: '4px'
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
                                borderRadius: '50%',
                                backgroundColor:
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
                            color: entry.color
                        }}>
                            ₹{Number(entry.value)
                                .toLocaleString('en-IN')}
                        </span>
                    </div>
                ))}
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
// MONTHLY TREND CHART COMPONENT
// ==========================================

const MonthlyTrendChart = ({
    data = [],
    showIncome = false,
    height = 300,
    type = 'area'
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
                    📈
                </span>
                <p style={{
                    fontSize: 'var(--font-size-sm)',
                    color: 'var(--gray-400)'
                }}>
                    No trend data available
                </p>
            </div>
        );
    }

    // ==========================================
    // AREA CHART
    // ==========================================

    if (type === 'area') {
        return (
            <ResponsiveContainer
                width="100%"
                height={height}
            >
                <AreaChart
                    data={data}
                    margin={{
                        top: 10,
                        right: 10,
                        left: 10,
                        bottom: 0
                    }}
                >
                    <defs>
                        <linearGradient
                            id="expenseGradient"
                            x1="0" y1="0"
                            x2="0" y2="1"
                        >
                            <stop
                                offset="5%"
                                stopColor="#4f46e5"
                                stopOpacity={0.2}
                            />
                            <stop
                                offset="95%"
                                stopColor="#4f46e5"
                                stopOpacity={0}
                            />
                        </linearGradient>
                        <linearGradient
                            id="incomeGradient"
                            x1="0" y1="0"
                            x2="0" y2="1"
                        >
                            <stop
                                offset="5%"
                                stopColor="#10b981"
                                stopOpacity={0.2}
                            />
                            <stop
                                offset="95%"
                                stopColor="#10b981"
                                stopOpacity={0}
                            />
                        </linearGradient>
                    </defs>

                    <CartesianGrid
                        strokeDasharray="3 3"
                        stroke="var(--gray-100)"
                        vertical={false}
                    />
                    <XAxis
                        dataKey="month"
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
                        width={60}
                    />
                    <Tooltip
                        content={<CustomTooltip />}
                    />
                    <Legend
                        wrapperStyle={{
                            fontSize: '12px',
                            paddingTop: '16px'
                        }}
                    />

                    {/* Expense Area */}
                    <Area
                        type="monotone"
                        dataKey="amount"
                        name="Expenses"
                        stroke="#4f46e5"
                        strokeWidth={2.5}
                        fill="url(#expenseGradient)"
                        dot={{
                            fill: '#4f46e5',
                            r: 4,
                            strokeWidth: 2,
                            stroke: 'white'
                        }}
                        activeDot={{
                            r: 6,
                            stroke: '#4f46e5',
                            strokeWidth: 2
                        }}
                    />

                    {/* Income Area (optional) */}
                    {showIncome &&
                        data[0]?.income && (
                        <Area
                            type="monotone"
                            dataKey="income"
                            name="Income"
                            stroke="#10b981"
                            strokeWidth={2.5}
                            fill="url(#incomeGradient)"
                            dot={{
                                fill: '#10b981',
                                r: 4,
                                strokeWidth: 2,
                                stroke: 'white'
                            }}
                            activeDot={{
                                r: 6,
                                stroke: '#10b981',
                                strokeWidth: 2
                            }}
                        />
                    )}
                </AreaChart>
            </ResponsiveContainer>
        );
    }

    // ==========================================
    // LINE CHART
    // ==========================================

    return (
        <ResponsiveContainer
            width="100%"
            height={height}
        >
            <LineChart
                data={data}
                margin={{
                    top: 10,
                    right: 10,
                    left: 10,
                    bottom: 0
                }}
            >
                <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="var(--gray-100)"
                    vertical={false}
                />
                <XAxis
                    dataKey="month"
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
                    width={60}
                />
                <Tooltip
                    content={<CustomTooltip />}
                />
                <Legend
                    wrapperStyle={{
                        fontSize: '12px',
                        paddingTop: '16px'
                    }}
                />
                <Line
                    type="monotone"
                    dataKey="amount"
                    name="Expenses"
                    stroke="#4f46e5"
                    strokeWidth={2.5}
                    dot={{
                        fill: '#4f46e5',
                        r: 4,
                        strokeWidth: 2,
                        stroke: 'white'
                    }}
                    activeDot={{
                        r: 6,
                        stroke: '#4f46e5',
                        strokeWidth: 2
                    }}
                />
                {showIncome &&
                    data[0]?.income && (
                    <Line
                        type="monotone"
                        dataKey="income"
                        name="Income"
                        stroke="#10b981"
                        strokeWidth={2.5}
                        dot={{
                            fill: '#10b981',
                            r: 4,
                            strokeWidth: 2,
                            stroke: 'white'
                        }}
                        activeDot={{
                            r: 6,
                            stroke: '#10b981',
                            strokeWidth: 2
                        }}
                    />
                )}
            </LineChart>
        </ResponsiveContainer>
    );
};

export default MonthlyTrendChart;