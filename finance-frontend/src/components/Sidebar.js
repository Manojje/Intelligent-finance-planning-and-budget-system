// ==========================================
// Sidebar Component
// Intelligent Financial Planning System
// ==========================================

import React, { useState } from 'react';
import { NavLink, useNavigate }
    from 'react-router-dom';
import {
    FiHome,
    FiTrendingUp,
    FiTrendingDown,
    FiTarget,
    FiBarChart2,
    FiCpu,
    FiBook,
    FiPieChart,
    FiLayers,
    FiLogOut,
    FiChevronLeft,
    FiChevronRight,
    FiDollarSign
} from 'react-icons/fi';
import { logout, getCurrentUser }
    from '../services/authService';

// ==========================================
// NAV ITEMS
// ==========================================

const NAV_ITEMS = [
    {
        path: '/dashboard',
        icon: <FiHome size={20} />,
        label: 'Dashboard',
        description: 'Overview'
    },
    {
        path: '/income',
        icon: <FiTrendingUp size={20} />,
        label: 'Income',
        description: 'Track earnings'
    },
    {
        path: '/expenses',
        icon: <FiTrendingDown size={20} />,
        label: 'Expenses',
        description: 'Track spending'
    },
    {
        path: '/goals',
        icon: <FiTarget size={20} />,
        label: 'Goals',
        description: 'Financial goals'
    },
    {
        path: '/analytics',
        icon: <FiBarChart2 size={20} />,
        label: 'Analytics',
        description: 'Insights'
    },
    {
        path: '/ai-insights',
        icon: <FiCpu size={20} />,
        label: 'AI Insights',
        description: 'ML predictions'
    },
    {
        path: '/financial-rules',
        icon: <FiBook size={20} />,
        label: '7 Rules',
        description: 'Financial rules'
    },
    {
        path: '/investments',
        icon: <FiPieChart size={20} />,
        label: 'Investments',
        description: 'Goal suggestions'
    },
    {
        path: '/demat',
        icon: <FiLayers size={20} />,
        label: 'Demat',
        description: 'Portfolio'
    }
];

// ==========================================
// SIDEBAR COMPONENT
// ==========================================

const Sidebar = () => {

    const navigate = useNavigate();
    const user = getCurrentUser();
    const [collapsed, setCollapsed] =
        useState(false);

    // ==========================================
    // HANDLE LOGOUT
    // ==========================================

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    // ==========================================
    // RENDER
    // ==========================================

    return (
        <div style={{
            width: collapsed
                ? '70px' : '260px',
            height: '100vh',
            backgroundColor: '#0D1B40',
            display: 'flex',
            flexDirection: 'column',
            position: 'fixed',
            top: 0,
            left: 0,
            zIndex: 100,
            transition: 'width 0.3s ease',
            overflow: 'hidden',
            boxShadow:
                '4px 0 20px rgba(0,0,0,0.2)'
        }}>

            {/* ============================
                LOGO & BRAND
            ============================ */}

            <div style={{
                padding: collapsed
                    ? '20px 0'
                    : '24px 20px',
                borderBottom:
                    '1px solid rgba(255,255,255,0.08)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: collapsed
                    ? 'center' : 'space-between',
                minHeight: '72px'
            }}>
                {!collapsed && (
                    <div>
                        <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '10px',
                            marginBottom: '2px'
                        }}>
                            <div style={{
                                width: '32px',
                                height: '32px',
                                borderRadius:
                                    '8px',
                                backgroundColor:
                                    '#2563EB',
                                display: 'flex',
                                alignItems:
                                    'center',
                                justifyContent:
                                    'center',
                                fontSize: '1.1rem'
                            }}>
                                💰
                            </div>
                            <div>
                                <p style={{
                                    color: 'white',
                                    fontWeight:
                                        '700',
                                    fontSize:
                                        '0.95rem',
                                    lineHeight:
                                        '1.2'
                                }}>
                                    FinPlan
                                </p>
                                <p style={{
                                    color:
                                        '#f9f9f9',
                                    fontSize:
                                        '0.65rem'
                                }}>
                                    Smart Finance
                                </p>
                            </div>
                        </div>
                    </div>
                )}

                {collapsed && (
                    <div style={{
                        width: '36px',
                        height: '36px',
                        borderRadius: '8px',
                        backgroundColor:
                            '#2563EB',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '1.2rem'
                    }}>
                        💰
                    </div>
                )}

                {/* Collapse Button */}
                <button
                    onClick={() =>
                        setCollapsed(!collapsed)}
                    style={{
                        background:
                            'rgba(255,255,255,0.08)',
                        border: 'none',
                        borderRadius: '6px',
                        width: '28px',
                        height: '28px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer',
                        color:
                            'rgba(255,255,255,0.6)',
                        flexShrink: 0,
                        position: collapsed
                            ? 'absolute'
                            : 'static',
                        right: collapsed
                            ? '-14px' : 'auto',
                        top: collapsed
                            ? '22px' : 'auto'
                    }}
                >
                    {collapsed
                        ? <FiChevronRight
                            size={14} />
                        : <FiChevronLeft
                            size={14} />}
                </button>
            </div>

            {/* ============================
                USER INFO
            ============================ */}

            {!collapsed && (
                <div style={{
                    padding: '16px 20px',
                    borderBottom:
                        '1px solid rgba(255,255,255,0.06)'
                }}>
                    <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '10px'
                    }}>
                        <div style={{
                            width: '36px',
                            height: '36px',
                            borderRadius: '50%',
                            backgroundColor:
                                '#1E3A8A',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent:
                                'center',
                            color: '#38BDF8',
                            fontWeight: '700',
                            fontSize: '0.95rem',
                            flexShrink: 0
                        }}>
                            {user?.name
                                ?.charAt(0)
                                ?.toUpperCase()
                                || 'U'}
                        </div>
                        <div style={{
                            overflow: 'hidden'
                        }}>
                            <p style={{
                                color: 'white',
                                fontWeight: '600',
                                fontSize:
                                    '0.85rem',
                                whiteSpace:
                                    'nowrap',
                                overflow:
                                    'hidden',
                                textOverflow:
                                    'ellipsis'
                            }}>
                                {user?.name
                                    || 'User'}
                            </p>
                            <p style={{
                                color:
                                    '#f2e2e2',
                                fontSize:
                                    '0.7rem',
                                whiteSpace:
                                    'nowrap',
                                overflow:
                                    'hidden',
                                textOverflow:
                                    'ellipsis'
                            }}>
                                {user?.email
                                    || ''}
                            </p>
                        </div>
                    </div>
                </div>
            )}

            {/* ============================
                NAV LINKS
            ============================ */}

            <nav style={{
                flex: 1,
                padding: '12px 0',
                overflowY: 'auto',
                overflowX: 'hidden'
            }}>
                {/* Section: Main */}
                {!collapsed && (
                    <p style={{
                        padding: '8px 20px 4px',
                        fontSize: '0.65rem',
                        fontWeight: '700',
                        color:
                            'rgb(249, 255, 254)',
                        letterSpacing: '1.5px',
                        textTransform:
                            'uppercase'
                    }}>
                        Main
                    </p>
                )}

                {NAV_ITEMS.slice(0, 6).map(
                    (item) => (
                    <NavItem
                        key={item.path}
                        item={item}
                        collapsed={collapsed}
                    />
                ))}

                {/* Section: Advanced */}
                {!collapsed && (
                    <p style={{
                        padding:
                            '16px 20px 4px',
                        fontSize: '0.65rem',
                        fontWeight: '700',
                        color:
                            'rgb(249, 255, 254)',
                        letterSpacing: '1.5px',
                        textTransform:
                            'uppercase'
                    }}>
                        Advanced
                    </p>
                )}

                {NAV_ITEMS.slice(6).map(
                    (item) => (
                    <NavItem
                        key={item.path}
                        item={item}
                        collapsed={collapsed}
                    />
                ))}
            </nav>

            {/* ============================
                LOGOUT
            ============================ */}

            <div style={{
                padding: collapsed
                    ? '16px 0'
                    : '16px',
                borderTop:
                    '1px solid rgba(255,255,255,0.08)'
            }}>
                <button
                    onClick={handleLogout}
                    title="Logout"
                    style={{
                        width: '100%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: collapsed
                            ? 'center' : 'flex-start',
                        gap: '10px',
                        padding: collapsed
                            ? '10px'
                            : '10px 14px',
                        borderRadius: '8px',
                        border: 'none',
                        backgroundColor:
                            'rgba(239,68,68,0.1)',
                        color: '#f87171',
                        cursor: 'pointer',
                        fontSize: '0.85rem',
                        fontWeight: '500',
                        transition: 'all 0.2s'
                    }}
                    onMouseEnter={(e) => {
                        e.currentTarget.style
                            .backgroundColor =
                            'rgba(239,68,68,0.2)';
                    }}
                    onMouseLeave={(e) => {
                        e.currentTarget.style
                            .backgroundColor =
                            'rgba(239,68,68,0.1)';
                    }}
                >
                    <FiLogOut size={18} />
                    {!collapsed && (
                        <span>Logout</span>
                    )}
                </button>
            </div>
        </div>
    );
};

// ==========================================
// NAV ITEM COMPONENT
// ==========================================

const NavItem = ({ item, collapsed }) => {
    return (
        <NavLink
            to={item.path}
            title={
                collapsed ? item.label : ''}
            style={({ isActive }) => ({
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: collapsed
                    ? '10px 0'
                    : '10px 16px',
                margin: collapsed
                    ? '2px 8px'
                    : '2px 10px',
                borderRadius: '8px',
                textDecoration: 'none',
                justifyContent: collapsed
                    ? 'center'
                    : 'flex-start',
                backgroundColor: isActive
                    ? 'rgba(37,99,235,0.25)'
                    : 'transparent',
                color: isActive
    ? '#0edde8'
    : '#e7eaf4',
                borderLeft: isActive
                    ? '3px solid #2563EB'
                    : '3px solid transparent',
                transition: 'all 0.2s ease',
                fontSize: '0.85rem',
                fontWeight: isActive
                    ? '600' : '400'
            })}
            onMouseEnter={(e) => {
                if (!e.currentTarget
                    .classList
                    .contains('active')) {
                    e.currentTarget.style
                        .backgroundColor =
                        'rgba(255,255,255,0.06)';
                    e.currentTarget.style
                        .color = 'white';
                }
            }}
            onMouseLeave={(e) => {
                if (!e.currentTarget
                    .classList
                    .contains('active')) {
                    e.currentTarget.style
                        .backgroundColor =
                        'transparent';
                    e.currentTarget.style
                        .color =
                        'rgb(255, 255, 255)';
                }
            }}
        >
            {/* Icon */}
            <span style={{ flexShrink: 0 }}>
                {item.icon}
            </span>

            {/* Label */}
            {!collapsed && (
                <div>
                    <p style={{
    lineHeight: '1.2',
    whiteSpace: 'nowrap',
    color: '#cae1dc'
}}>
                        {item.label}
                    </p>
                    <p style={{
                        fontSize: '0.65rem',
                        color: '#cbd5f5',
                        lineHeight: '1'
                    }}>
                        {item.description}
                    </p>
                </div>
            )}
        </NavLink>
    );
};

export default Sidebar;
