// ==========================================
// Stat Card Component
// Intelligent Financial Planning System
// ==========================================

import React from 'react';

const StatCard = ({
    title,
    value,
    subtitle,
    icon,
    color = '#4f46e5',
    bgColor = '#eef2ff',
    trend,
    trendValue,
    onClick
}) => {

    // ==========================================
    // TREND INDICATOR
    // ==========================================

    const renderTrend = () => {
        if (!trend) return null;

        const isPositive = trend === 'up';
        const trendColor = isPositive
            ? 'var(--success)'
            : 'var(--danger)';
        const trendArrow = isPositive ? '↑' : '↓';

        return (
            <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
                marginTop: '8px'
            }}>
                <span style={{
                    color: trendColor,
                    fontSize: 'var(--font-size-sm)',
                    fontWeight: '600'
                }}>
                    {trendArrow} {trendValue}
                </span>
                <span style={{
                    color: 'var(--gray-400)',
                    fontSize: 'var(--font-size-xs)'
                }}>
                    vs last month
                </span>
            </div>
        );
    };

    // ==========================================
    // RENDER
    // ==========================================

    return (
        <div
            className="card"
            onClick={onClick}
            style={{
                cursor: onClick
                    ? 'pointer'
                    : 'default',
                transition: 'var(--transition)',
                position: 'relative',
                overflow: 'hidden'
            }}
        >
            {/* Background Decoration */}
            <div style={{
                position: 'absolute',
                top: '-20px',
                right: '-20px',
                width: '100px',
                height: '100px',
                borderRadius: '50%',
                backgroundColor: bgColor,
                opacity: 0.5
            }} />

            {/* Card Content */}
            <div style={{
                display: 'flex',
                alignItems: 'flex-start',
                justifyContent: 'space-between',
                position: 'relative'
            }}>

                {/* Left: Title + Value */}
                <div style={{ flex: 1 }}>
                    <p style={{
                        fontSize: 'var(--font-size-sm)',
                        color: 'var(--gray-500)',
                        fontWeight: '500',
                        marginBottom: '8px'
                    }}>
                        {title}
                    </p>

                    <h3 style={{
                        fontSize: 'var(--font-size-2xl)',
                        fontWeight: '700',
                        color: 'var(--gray-900)',
                        lineHeight: '1.2'
                    }}>
                        {value}
                    </h3>

                    {subtitle && (
                        <p style={{
                            fontSize:
                                'var(--font-size-xs)',
                            color: 'var(--gray-400)',
                            marginTop: '4px'
                        }}>
                            {subtitle}
                        </p>
                    )}

                    {renderTrend()}
                </div>

                {/* Right: Icon */}
                {icon && (
                    <div style={{
                        width: '52px',
                        height: '52px',
                        borderRadius:
                            'var(--radius-lg)',
                        backgroundColor: bgColor,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                        marginLeft: '16px'
                    }}>
                        <span style={{
                            fontSize: '1.5rem',
                            color: color
                        }}>
                            {icon}
                        </span>
                    </div>
                )}
            </div>

            {/* Bottom Accent Line */}
            <div style={{
                position: 'absolute',
                bottom: 0,
                left: 0,
                right: 0,
                height: '3px',
                backgroundColor: color,
                borderRadius:
                    '0 0 var(--radius-xl) var(--radius-xl)',
                opacity: 0.7
            }} />
        </div>
    );
};

export default StatCard;