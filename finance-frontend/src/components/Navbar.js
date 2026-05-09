// ==========================================
// Navbar Component
// With real notifications from DB
// ==========================================

import React, {
    useState, useEffect,
    useRef, useCallback
} from 'react';
import { useLocation, useNavigate } from
    'react-router-dom';
import {
    FiBell, FiUser, FiSettings,
    FiLogOut, FiChevronDown,
    FiCheck, FiTrash2, FiX
} from 'react-icons/fi';
import { logout, getCurrentUser } from
    '../services/authService';
import {
    getNotifications,
    markNotificationRead,
    markAllNotificationsRead,
    deleteNotification,
    getNotificationStyle,
    formatRelativeTime
} from '../services/notificationService';

// ==========================================
// PAGE TITLES
// ==========================================

const pageTitles = {
    '/dashboard':    { title: 'Dashboard',       subtitle: 'Your financial overview' },
    '/income':       { title: 'Income',          subtitle: 'Track your income sources' },
    '/expenses':     { title: 'Expenses',        subtitle: 'Monitor your spending' },
    '/goals':        { title: 'Financial Goals', subtitle: 'Plan and track your goals' },
    '/analytics':    { title: 'Analytics',       subtitle: 'Deep financial insights' },
    '/ai-insights':  { title: 'AI Insights',     subtitle: 'ML-powered recommendations' },
    '/profile':      { title: 'Profile',         subtitle: 'Manage your account' },
    '/settings':     { title: 'Settings',        subtitle: 'App preferences' },
    '/rules':        { title: '7 Rules',         subtitle: 'Financial rules' },
    '/investments':  { title: 'Investments',     subtitle: 'Goal suggestions' },
    '/demat':        { title: 'Demat Portfolio', subtitle: 'Live portfolio' },
};

// ==========================================
// NAVBAR
// ==========================================

const Navbar = () => {
    const location  = useLocation();
    const navigate  = useNavigate();
    const user      = getCurrentUser();

    const [dropdownOpen,    setDropdownOpen]
        = useState(false);
    const [notifOpen,       setNotifOpen]
        = useState(false);
    const [notifications,   setNotifications]
        = useState([]);
    const [unreadCount,     setUnreadCount]
        = useState(0);
    const [notifLoading,    setNotifLoading]
        = useState(false);

    const notifRef   = useRef(null);
    const profileRef = useRef(null);

    const pageInfo =
        pageTitles[location.pathname]
        || { title: 'FinPlan', subtitle: '' };

    // ── Close dropdowns on outside click ──
    useEffect(() => {
        const handler = (e) => {
            if (notifRef.current
                    && !notifRef.current
                    .contains(e.target))
                setNotifOpen(false);
            if (profileRef.current
                    && !profileRef.current
                    .contains(e.target))
                setDropdownOpen(false);
        };
        document.addEventListener(
            'mousedown', handler);
        return () => document
            .removeEventListener(
                'mousedown', handler);
    }, []);

    // ── Load notifications when bell opens ──
    const loadNotifications =
            useCallback(async () => {
        if (!user?.userId) return;
        setNotifLoading(true);
        try {
            const data = await getNotifications(
                user.userId);
            setNotifications(
                data.notifications || []);
            setUnreadCount(
                data.unreadCount || 0);
        } catch {
            // fail silently
        } finally {
            setNotifLoading(false);
        }
    }, [user?.userId]);

    // ── Poll unread count every 60s ──
    useEffect(() => {
        if (!user?.userId) return;
        loadNotifications();
        const interval = setInterval(
            loadNotifications, 60000);
        return () => clearInterval(interval);
    }, [loadNotifications]);

    // ── Mark one read ──
    const handleMarkRead = async (id) => {
        await markNotificationRead(id);
        setNotifications(prev =>
            prev.map(n =>
                n.id === id
                    ? { ...n, isRead: true }
                    : n));
        setUnreadCount(prev =>
            Math.max(0, prev - 1));
    };

    // ── Mark all read ──
    const handleMarkAllRead = async () => {
        await markAllNotificationsRead(
            user.userId);
        setNotifications(prev =>
            prev.map(n => ({
                ...n, isRead: true
            })));
        setUnreadCount(0);
    };

    // ── Delete notification ──
    const handleDelete = async (e, id) => {
        e.stopPropagation();
        await deleteNotification(id);
        const removed = notifications
            .find(n => n.id === id);
        setNotifications(prev =>
            prev.filter(n => n.id !== id));
        if (removed && !removed.isRead) {
            setUnreadCount(prev =>
                Math.max(0, prev - 1));
        }
    };

    // ── Open bell ──
    const handleBellClick = () => {
        const opening = !notifOpen;
        setNotifOpen(opening);
        setDropdownOpen(false);
        if (opening) loadNotifications();
    };

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const initials = user?.name
        ?.charAt(0)?.toUpperCase() || 'U';

    // ==========================================
    // RENDER
    // ==========================================

    return (
        <div style={{
            position: 'fixed',
            top: 0, right: 0,
            left: '260px',
            height: '64px',
            backgroundColor: 'var(--white)',
            borderBottom:
                '1px solid var(--gray-100)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0 2rem',
            zIndex: 999,
            boxShadow:
                '0 1px 3px rgba(15,23,42,0.06)',
        }}>

            {/* ── Left: Page Title ── */}
            <div>
                <h4 style={{
                    fontSize:
                        'var(--font-size-lg)',
                    fontWeight: '700',
                    color: 'var(--gray-900)',
                    lineHeight: '1.2',
                    fontFamily:
                        'var(--font-display)',
                    letterSpacing: '-0.02em',
                }}>
                    {pageInfo.title}
                </h4>
                {pageInfo.subtitle && (
                    <p style={{
                        fontSize:
                            'var(--font-size-xs)',
                        color: 'var(--gray-400)',
                        marginTop: '1px',
                        fontWeight: '500',
                    }}>
                        {pageInfo.subtitle}
                    </p>
                )}
            </div>

            {/* ── Right: Actions ── */}
            <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
            }}>

                {/* ── Bell Button ── */}
                <div ref={notifRef}
                    style={{ position: 'relative' }}>
                    <button
                        onClick={handleBellClick}
                        style={{
                            position: 'relative',
                            width: '38px',
                            height: '38px',
                            borderRadius:
                                'var(--radius-lg)',
                            border:
                                '1px solid var(--gray-200)',
                            background: notifOpen
                                ? 'var(--primary-bg)'
                                : 'var(--white)',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent:
                                'center',
                            color: notifOpen
                                ? 'var(--primary)'
                                : 'var(--gray-500)',
                            transition:
                                'var(--transition)',
                            boxShadow:
                                'var(--shadow-sm)',
                        }}
                    >
                        <FiBell size={17} />
                        {/* Unread badge */}
                        {unreadCount > 0 && (
                            <span style={{
                                position: 'absolute',
                                top: '-4px',
                                right: '-4px',
                                minWidth: '18px',
                                height: '18px',
                                backgroundColor:
                                    'var(--danger)',
                                borderRadius:
                                    'var(--radius-full)',
                                border:
                                    '2px solid white',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent:
                                    'center',
                                fontSize: '0.6rem',
                                fontWeight: '800',
                                color: 'white',
                                padding: '0 3px',
                            }}>
                                {unreadCount > 99
                                    ? '99+'
                                    : unreadCount}
                            </span>
                        )}
                    </button>

                    {/* ── Notifications Panel ── */}
                    {notifOpen && (
                        <div style={{
                            position: 'absolute',
                            top: 'calc(100% + 10px)',
                            right: 0,
                            width: '360px',
                            backgroundColor:
                                'white',
                            borderRadius:
                                'var(--radius-2xl)',
                            boxShadow:
                                'var(--shadow-xl)',
                            border:
                                '1px solid var(--gray-100)',
                            zIndex: 1000,
                            overflow: 'hidden',
                        }}>
                            {/* Header */}
                            <div style={{
                                display: 'flex',
                                alignItems:
                                    'center',
                                justifyContent:
                                    'space-between',
                                padding:
                                    '14px 16px',
                                borderBottom:
                                    '1px solid var(--gray-100)',
                                background:
                                    'var(--gray-50)',
                            }}>
                                <div style={{
                                    display: 'flex',
                                    alignItems:
                                        'center',
                                    gap: '8px',
                                }}>
                                    <span style={{
                                        fontSize:
                                            '0.9rem',
                                        fontWeight:
                                            '700',
                                        color:
                                            'var(--gray-900)',
                                        fontFamily:
                                            'var(--font-display)',
                                    }}>
                                        Notifications
                                    </span>
                                    {unreadCount > 0
                                        && (
                                        <span style={{
                                            background:
                                                'var(--primary)',
                                            color:
                                                'white',
                                            fontSize:
                                                '0.65rem',
                                            fontWeight:
                                                '700',
                                            padding:
                                                '2px 7px',
                                            borderRadius:
                                                'var(--radius-full)',
                                        }}>
                                            {unreadCount}
                                        </span>
                                    )}
                                </div>
                                {unreadCount > 0
                                    && (
                                    <button
                                        onClick={
                                            handleMarkAllRead}
                                        style={{
                                            background:
                                                'none',
                                            border:
                                                'none',
                                            cursor:
                                                'pointer',
                                            fontSize:
                                                '0.75rem',
                                            color:
                                                'var(--primary)',
                                            fontWeight:
                                                '600',
                                            display:
                                                'flex',
                                            alignItems:
                                                'center',
                                            gap: '4px',
                                        }}
                                    >
                                        <FiCheck
                                            size={12}
                                        />
                                        Mark all read
                                    </button>
                                )}
                            </div>

                            {/* List */}
                            <div style={{
                                maxHeight: '380px',
                                overflowY: 'auto',
                            }}>
                                {notifLoading ? (
                                    <div style={{
                                        padding:
                                            '2rem',
                                        textAlign:
                                            'center',
                                        color:
                                            'var(--gray-400)',
                                    }}>
                                        <div style={{
                                            width:
                                                '24px',
                                            height:
                                                '24px',
                                            border:
                                                '2px solid var(--gray-200)',
                                            borderTopColor:
                                                'var(--primary)',
                                            borderRadius:
                                                '50%',
                                            animation:
                                                'spin 0.7s linear infinite',
                                            margin:
                                                '0 auto',
                                        }} />
                                    </div>
                                ) : notifications
                                        .length === 0
                                    ? (
                                    <div style={{
                                        padding:
                                            '2.5rem 1rem',
                                        textAlign:
                                            'center',
                                        color:
                                            'var(--gray-400)',
                                    }}>
                                        <div style={{
                                            fontSize:
                                                '2rem',
                                            marginBottom:
                                                '8px',
                                            opacity:
                                                0.5,
                                        }}>
                                            🔔
                                        </div>
                                        <p style={{
                                            fontSize:
                                                '0.85rem',
                                            fontWeight:
                                                '500',
                                        }}>
                                            No
                                            notifications
                                            yet
                                        </p>
                                    </div>
                                ) : (
                                    notifications
                                    .map(n => {
                                        const s =
                                            getNotificationStyle(
                                                n.type);
                                        return (
                                            <div
                                                key={
                                                    n.id}
                                                onClick={
                                                    () => !n.isRead
                                                    && handleMarkRead(
                                                        n.id)}
                                                style={{
                                                    display:
                                                        'flex',
                                                    gap:
                                                        '10px',
                                                    padding:
                                                        '12px 14px',
                                                    borderBottom:
                                                        '1px solid var(--gray-50)',
                                                    cursor: n.isRead
                                                        ? 'default'
                                                        : 'pointer',
                                                    background:
                                                        n.isRead
                                                        ? 'white'
                                                        : '#f8faff',
                                                    transition:
                                                        'var(--transition)',
                                                    position:
                                                        'relative',
                                                }}
                                                onMouseEnter={
                                                    e => e
                                                    .currentTarget
                                                    .style
                                                    .background =
                                                    'var(--gray-50)'}
                                                onMouseLeave={
                                                    e => e
                                                    .currentTarget
                                                    .style
                                                    .background =
                                                    n.isRead
                                                        ? 'white'
                                                        : '#f8faff'}
                                            >
                                                {/* Icon */}
                                                <div style={{
                                                    width:
                                                        '36px',
                                                    height:
                                                        '36px',
                                                    borderRadius:
                                                        'var(--radius-lg)',
                                                    background:
                                                        s.bg,
                                                    display:
                                                        'flex',
                                                    alignItems:
                                                        'center',
                                                    justifyContent:
                                                        'center',
                                                    fontSize:
                                                        '1.1rem',
                                                    flexShrink:
                                                        0,
                                                }}>
                                                    {s.emoji}
                                                </div>

                                                {/* Content */}
                                                <div style={{
                                                    flex: 1,
                                                    minWidth:
                                                        0,
                                                }}>
                                                    <div style={{
                                                        display:
                                                            'flex',
                                                        justifyContent:
                                                            'space-between',
                                                        alignItems:
                                                            'flex-start',
                                                        gap: '6px',
                                                    }}>
                                                        <p style={{
                                                            fontSize:
                                                                '0.82rem',
                                                            fontWeight:
                                                                '700',
                                                            color:
                                                                'var(--gray-800)',
                                                            lineHeight:
                                                                '1.3',
                                                        }}>
                                                            {n.title}
                                                        </p>
                                                        <div style={{
                                                            display:
                                                                'flex',
                                                            alignItems:
                                                                'center',
                                                            gap: '4px',
                                                            flexShrink:
                                                                0,
                                                        }}>
                                                            <span style={{
                                                                fontSize:
                                                                    '0.67rem',
                                                                color:
                                                                    'var(--gray-400)',
                                                                fontWeight:
                                                                    '500',
                                                            }}>
                                                                {formatRelativeTime(
                                                                    n.createdAt)}
                                                            </span>
                                                            {/* Delete btn */}
                                                            <button
                                                                onClick={
                                                                    e =>
                                                                    handleDelete(
                                                                        e,
                                                                        n.id)}
                                                                style={{
                                                                    background:
                                                                        'none',
                                                                    border:
                                                                        'none',
                                                                    cursor:
                                                                        'pointer',
                                                                    color:
                                                                        'var(--gray-300)',
                                                                    padding:
                                                                        '2px',
                                                                    display:
                                                                        'flex',
                                                                    borderRadius:
                                                                        '4px',
                                                                }}
                                                                onMouseEnter={
                                                                    e => e
                                                                    .currentTarget
                                                                    .style
                                                                    .color =
                                                                    'var(--danger)'}
                                                                onMouseLeave={
                                                                    e => e
                                                                    .currentTarget
                                                                    .style
                                                                    .color =
                                                                    'var(--gray-300)'}
                                                            >
                                                                <FiX
                                                                    size={12}
                                                                />
                                                            </button>
                                                        </div>
                                                    </div>
                                                    <p style={{
                                                        fontSize:
                                                            '0.77rem',
                                                        color:
                                                            'var(--gray-500)',
                                                        marginTop:
                                                            '2px',
                                                        lineHeight:
                                                            '1.4',
                                                    }}>
                                                        {n.message}
                                                    </p>
                                                </div>

                                                {/* Unread dot */}
                                                {!n.isRead
                                                    && (
                                                    <div style={{
                                                        width:
                                                            '7px',
                                                        height:
                                                            '7px',
                                                        borderRadius:
                                                            '50%',
                                                        background:
                                                            s.dot,
                                                        flexShrink:
                                                            0,
                                                        marginTop:
                                                            '5px',
                                                    }} />
                                                )}
                                            </div>
                                        );
                                    })
                                )}
                            </div>
                        </div>
                    )}
                </div>

                {/* ── Profile Dropdown ── */}
                <div ref={profileRef}
                    style={{ position: 'relative' }}>
                    <button
                        onClick={() => {
                            setDropdownOpen(
                                !dropdownOpen);
                            setNotifOpen(false);
                        }}
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                            padding: '5px 10px 5px 5px',
                            borderRadius:
                                'var(--radius-full)',
                            border:
                                '1px solid var(--gray-200)',
                            background: dropdownOpen
                                ? 'var(--gray-50)'
                                : 'white',
                            cursor: 'pointer',
                            transition:
                                'var(--transition)',
                            boxShadow:
                                'var(--shadow-sm)',
                        }}
                    >
                        <div style={{
                            width: '30px',
                            height: '30px',
                            borderRadius: '50%',
                            background:
                                'linear-gradient'
                                + '(135deg, #4f46e5,'
                                + ' #818cf8)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent:
                                'center',
                            color: 'white',
                            fontSize: '0.78rem',
                            fontWeight: '800',
                            flexShrink: 0,
                        }}>
                            {initials}
                        </div>
                        <span style={{
                            fontSize:
                                'var(--font-size-sm)',
                            fontWeight: '600',
                            color: 'var(--gray-700)',
                            maxWidth: '90px',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                        }}>
                            {user?.name || 'User'}
                        </span>
                        <FiChevronDown
                            size={13}
                            color="var(--gray-400)"
                            style={{
                                transform: dropdownOpen
                                    ? 'rotate(180deg)'
                                    : 'rotate(0deg)',
                                transition:
                                    'var(--transition)',
                            }}
                        />
                    </button>

                    {/* Dropdown Menu */}
                    {dropdownOpen && (
                        <div style={{
                            position: 'absolute',
                            top:
                                'calc(100% + 10px)',
                            right: 0,
                            width: '220px',
                            backgroundColor:
                                'white',
                            borderRadius:
                                'var(--radius-2xl)',
                            boxShadow:
                                'var(--shadow-xl)',
                            border:
                                '1px solid var(--gray-100)',
                            zIndex: 1000,
                            overflow: 'hidden',
                        }}>
                            {/* User info */}
                            <div style={{
                                padding: '14px 16px',
                                borderBottom:
                                    '1px solid var(--gray-100)',
                                background:
                                    'linear-gradient'
                                    + '(135deg, #f8faff'
                                    + ' 0%, #f1f5ff'
                                    + ' 100%)',
                            }}>
                                <div style={{
                                    display: 'flex',
                                    alignItems:
                                        'center',
                                    gap: '10px',
                                }}>
                                    <div style={{
                                        width: '38px',
                                        height:
                                            '38px',
                                        borderRadius:
                                            '12px',
                                        background:
                                            'linear-gradient'
                                            + '(135deg,'
                                            + ' #4f46e5,'
                                            + ' #818cf8)',
                                        display:
                                            'flex',
                                        alignItems:
                                            'center',
                                        justifyContent:
                                            'center',
                                        color: 'white',
                                        fontSize:
                                            '0.9rem',
                                        fontWeight:
                                            '800',
                                        boxShadow:
                                            '0 4px 12px rgba(79,70,229,0.3)',
                                    }}>
                                        {initials}
                                    </div>
                                    <div style={{
                                        minWidth: 0
                                    }}>
                                        <p style={{
                                            fontSize:
                                                '0.85rem',
                                            fontWeight:
                                                '700',
                                            color:
                                                'var(--gray-900)',
                                            overflow:
                                                'hidden',
                                            textOverflow:
                                                'ellipsis',
                                            whiteSpace:
                                                'nowrap',
                                        }}>
                                            {user?.name}
                                        </p>
                                        <p style={{
                                            fontSize:
                                                '0.7rem',
                                            color:
                                                'var(--gray-400)',
                                            marginTop:
                                                '1px',
                                            overflow:
                                                'hidden',
                                            textOverflow:
                                                'ellipsis',
                                            whiteSpace:
                                                'nowrap',
                                            fontWeight:
                                                '500',
                                        }}>
                                            {user?.email}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Menu items */}
                            <div style={{
                                padding: '6px 0',
                            }}>
                                {[
                                    {
                                        icon:
                                            <FiUser
                                                size={15}
                                            />,
                                        label:
                                            'Profile',
                                        path:
                                            '/profile',
                                    },
                                    {
                                        icon:
                                            <FiSettings
                                                size={15}
                                            />,
                                        label:
                                            'Settings',
                                        path:
                                            '/settings',
                                    },
                                ].map(item => (
                                    <button
                                        key={
                                            item.label}
                                        onClick={() => {
                                            navigate(
                                                item
                                                .path);
                                            setDropdownOpen(
                                                false);
                                        }}
                                        style={{
                                            width:
                                                '100%',
                                            display:
                                                'flex',
                                            alignItems:
                                                'center',
                                            gap: '10px',
                                            padding:
                                                '9px 16px',
                                            background:
                                                'none',
                                            border:
                                                'none',
                                            cursor:
                                                'pointer',
                                            fontSize:
                                                '0.845rem',
                                            fontWeight:
                                                '500',
                                            color:
                                                'var(--gray-700)',
                                            textAlign:
                                                'left',
                                            transition:
                                                'var(--transition)',
                                            fontFamily:
                                                'var(--font-family)',
                                        }}
                                        onMouseEnter={e => {
                                            e.currentTarget
                                            .style
                                            .background =
                                            'var(--gray-50)';
                                            e.currentTarget
                                            .style.color =
                                            'var(--primary)';
                                        }}
                                        onMouseLeave={e => {
                                            e.currentTarget
                                            .style
                                            .background =
                                            'transparent';
                                            e.currentTarget
                                            .style.color =
                                            'var(--gray-700)';
                                        }}
                                    >
                                        {item.icon}
                                        {item.label}
                                    </button>
                                ))}
                            </div>

                            {/* Logout */}
                            <div style={{
                                borderTop:
                                    '1px solid var(--gray-100)',
                                padding: '6px 0 6px',
                            }}>
                                <button
                                    onClick={
                                        handleLogout}
                                    style={{
                                        width: '100%',
                                        display:
                                            'flex',
                                        alignItems:
                                            'center',
                                        gap: '10px',
                                        padding:
                                            '9px 16px',
                                        background:
                                            'none',
                                        border:
                                            'none',
                                        cursor:
                                            'pointer',
                                        fontSize:
                                            '0.845rem',
                                        fontWeight:
                                            '600',
                                        color:
                                            'var(--danger)',
                                        textAlign:
                                            'left',
                                        transition:
                                            'var(--transition)',
                                        fontFamily:
                                            'var(--font-family)',
                                    }}
                                    onMouseEnter={e =>
                                        e.currentTarget
                                        .style
                                        .background =
                                        'var(--danger-bg)'}
                                    onMouseLeave={e =>
                                        e.currentTarget
                                        .style
                                        .background =
                                        'transparent'}
                                >
                                    <FiLogOut
                                        size={15}
                                    />
                                    Logout
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Navbar;