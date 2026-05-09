// ==========================================
// Settings Page — Real Working Version
// Saves to DB + applies immediately
// ==========================================

import React, { useState } from 'react';
import {
    FiGlobe, FiBell, FiSliders,
    FiTrash2, FiAlertTriangle,
    FiCheck, FiRotateCcw, FiSave
} from 'react-icons/fi';
import { useNavigate } from 'react-router-dom';
import {
    useSettings,
    CURRENCY_MAP
} from '../context/SettingsContext';
import { getCurrentUser, logout }
    from '../services/authService';
import api from '../services/api';
import AlertMessage from '../components/AlertMessage';

// ==========================================
// TOGGLE SWITCH
// ==========================================

const Toggle = ({ value, onChange, label }) => (
    <button
        type="button"
        role="switch"
        aria-checked={value}
        aria-label={label}
        onClick={() => onChange(!value)}
        style={{
            width: '44px', height: '24px',
            borderRadius: 'var(--radius-full)',
            border: 'none',
            cursor: 'pointer',
            background: value
                ? 'var(--primary)'
                : 'var(--gray-300)',
            position: 'relative',
            transition: 'background 0.2s ease',
            flexShrink: 0, padding: 0,
        }}
    >
        <span style={{
            position: 'absolute',
            top: '3px',
            left: value ? '23px' : '3px',
            width: '18px', height: '18px',
            borderRadius: '50%',
            background: 'white',
            boxShadow: 'var(--shadow-sm)',
            transition:
                'left 0.2s cubic-bezier'
                + '(0.34,1.56,0.64,1)',
        }} />
    </button>
);

// ==========================================
// SECTION WRAPPER
// ==========================================

const Section = ({
    icon, title, subtitle,
    color = 'var(--primary)',
    bg = 'var(--primary-bg)',
    children
}) => (
    <div className="card"
        style={{ marginBottom: '1.5rem' }}>
        <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            marginBottom: '1.25rem',
            paddingBottom: '1rem',
            borderBottom:
                '1px solid var(--gray-100)',
        }}>
            <div style={{
                width: '38px', height: '38px',
                borderRadius: '10px',
                background: bg, color,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
            }}>
                {icon}
            </div>
            <div>
                <h3 style={{
                    fontSize:
                        'var(--font-size-lg)',
                    fontWeight: '700',
                    color: 'var(--gray-900)',
                    fontFamily:
                        'var(--font-display)',
                    letterSpacing: '-0.01em',
                }}>
                    {title}
                </h3>
                {subtitle && (
                    <p style={{
                        fontSize:
                            'var(--font-size-xs)',
                        color: 'var(--gray-400)',
                        marginTop: '1px',
                        fontWeight: '500',
                    }}>
                        {subtitle}
                    </p>
                )}
            </div>
        </div>
        {children}
    </div>
);

// ==========================================
// SETTING ROW
// ==========================================

const Row = ({
    label, description,
    children, last
}) => (
    <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '16px', padding: '13px 0',
        borderBottom: last
            ? 'none'
            : '1px solid var(--gray-50)',
    }}>
        <div style={{ flex: 1, minWidth: 0 }}>
            <p style={{
                fontSize: '0.875rem',
                fontWeight: '600',
                color: 'var(--gray-800)',
            }}>
                {label}
            </p>
            {description && (
                <p style={{
                    fontSize: '0.75rem',
                    color: 'var(--gray-400)',
                    marginTop: '2px',
                    fontWeight: '500',
                }}>
                    {description}
                </p>
            )}
        </div>
        <div style={{ flexShrink: 0 }}>
            {children}
        </div>
    </div>
);

// ==========================================
// SELECT STYLE
// ==========================================

const selectStyle = {
    padding: '6px 32px 6px 10px',
    border: '1.5px solid var(--gray-200)',
    borderRadius: 'var(--radius-lg)',
    fontSize: 'var(--font-size-sm)',
    fontFamily: 'var(--font-family)',
    color: 'var(--gray-700)',
    background: 'var(--white)',
    cursor: 'pointer', outline: 'none',
    fontWeight: '500', appearance: 'none',
    backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%2394a3b8' stroke-width='2'%3E%3Cpolyline points='6 9 12 15 18 9'%3E%3C/polyline%3E%3C/svg%3E")`,
    backgroundRepeat: 'no-repeat',
    backgroundPosition: 'right 10px center',
    minWidth: '160px',
};

// ==========================================
// SETTINGS PAGE
// ==========================================

const SettingsPage = () => {
    const navigate    = useNavigate();
    const currentUser = getCurrentUser();
    const {
        settings,
        saving,
        updateSetting,
        resetSettings,
    } = useSettings();

    const [success,         setSuccess]         = useState('');
    const [error,           setError]           = useState('');
    const [deleteConfirm,   setDeleteConfirm]   = useState('');
    const [deleteLoading,   setDeleteLoading]   = useState(false);
    const [deleteError,     setDeleteError]     = useState('');
    const [showDeleteModal, setShowDeleteModal] = useState(false);

    // ── Handle single setting change ──
    // Applies immediately + saves to DB
    const handle = (key) => (value) => {
        updateSetting(key, value);
    };

    // ── Handle reset ──
    const handleReset = async () => {
        await resetSettings();
        setSuccess('Settings reset to defaults!');
        setTimeout(() => setSuccess(''), 3000);
    };

    // ── Delete account ──
    const handleDeleteAccount = async () => {
        if (deleteConfirm !== 'DELETE') {
            setDeleteError(
                'Please type DELETE to confirm.');
            return;
        }
        setDeleteLoading(true);
        try {
            await api.delete(
                `/api/users/${currentUser?.userId}`
            );
            logout();
            navigate('/login');
        } catch (err) {
            setDeleteError(
                err.response?.data?.message
                || 'Failed to delete account.');
            setDeleteLoading(false);
        }
    };

    // ==========================================
    // RENDER
    // ==========================================

    return (
        <div style={{ maxWidth: '720px' }}>

            {/* ── Header ── */}
            <div style={{
                display: 'flex',
                alignItems: 'flex-start',
                justifyContent:
                    'space-between',
                marginBottom: '2rem',
            }}>
                <div>
                    <h2 style={{
                        fontSize:
                            'var(--font-size-2xl)',
                        fontWeight: '800',
                        color: 'var(--gray-900)',
                        fontFamily:
                            'var(--font-display)',
                        letterSpacing: '-0.03em',
                    }}>
                        Settings
                    </h2>
                    <p style={{
                        color: 'var(--gray-500)',
                        fontSize:
                            'var(--font-size-sm)',
                        marginTop: '4px',
                    }}>
                        Changes apply immediately
                        and are saved to your
                        account
                    </p>
                </div>

                {/* Reset + Save status */}
                <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                }}>
                    {saving && (
                        <span style={{
                            fontSize: '0.75rem',
                            color: 'var(--gray-400)',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '4px',
                        }}>
                            <div style={{
                                width: '12px',
                                height: '12px',
                                border:
                                    '2px solid '
                                    + 'var(--gray-300)',
                                borderTopColor:
                                    'var(--primary)',
                                borderRadius: '50%',
                                animation:
                                    'spin 0.7s '
                                    + 'linear '
                                    + 'infinite',
                            }} />
                            Saving...
                        </span>
                    )}
                    <button
                        onClick={handleReset}
                        className="btn btn-secondary btn-sm"
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '5px',
                        }}
                    >
                        <FiRotateCcw size={13} />
                        Reset Defaults
                    </button>
                </div>
            </div>

            {success && (
                <AlertMessage
                    type="success"
                    message={success}
                    onClose={() =>
                        setSuccess('')}
                />
            )}
            {error && (
                <AlertMessage
                    type="error"
                    message={error}
                    onClose={() => setError('')}
                />
            )}

            {/* ── App Preferences ── */}
            <Section
                icon={<FiSliders size={18} />}
                title="App Preferences"
                subtitle="Changes apply instantly across the app"
            >
                <Row
                    label="Compact Mode"
                    description="Reduce spacing for a denser layout"
                >
                    <Toggle
                        value={settings.compactMode}
                        onChange={handle('compactMode')}
                        label="Compact Mode"
                    />
                </Row>
                <Row
                    label="Animations"
                    description="Enable smooth transitions and animations"
                >
                    <Toggle
                        value={settings.showAnimations}
                        onChange={handle('showAnimations')}
                        label="Animations"
                    />
                </Row>
                <Row
                    label="Auto-Refresh Portfolio"
                    description="Refresh Angel One data every 5 minutes"
                >
                    <Toggle
                        value={settings.autoRefresh}
                        onChange={handle('autoRefresh')}
                        label="Auto Refresh"
                    />
                </Row>
                <Row
                    label="Welcome Message"
                    description="Show greeting on dashboard"
                    last
                >
                    <Toggle
                        value={settings.showWelcome}
                        onChange={handle('showWelcome')}
                        label="Welcome Message"
                    />
                </Row>
            </Section>

            {/* ── Currency & Language ── */}
            <Section
                icon={<FiGlobe size={18} />}
                title="Currency & Language"
                subtitle="Affects how amounts and dates are displayed everywhere"
            >
                <Row
                    label="Currency"
                    description={`Currently: ${
                        CURRENCY_MAP[settings.currency]
                            ?.symbol
                    } ${settings.currency}`}
                >
                    <select
                        value={settings.currency}
                        onChange={e =>
                            handle('currency')(
                                e.target.value)}
                        style={selectStyle}
                    >
                        {Object.entries(CURRENCY_MAP)
                            .map(([code, info]) => (
                            <option
                                key={code}
                                value={code}
                            >
                                {info.symbol} {code}
                                {' — '}{info.name}
                            </option>
                        ))}
                    </select>
                </Row>
                <Row
                    label="Language"
                    description="Display language for the interface"
                >
                    <select
                        value={settings.language}
                        onChange={e =>
                            handle('language')(
                                e.target.value)}
                        style={selectStyle}
                    >
                        <option value="en">
                            English
                        </option>
                        <option value="hi">
                            हिन्दी (Hindi)
                        </option>
                        <option value="ta">
                            தமிழ் (Tamil)
                        </option>
                        <option value="te">
                            తెలుగు (Telugu)
                        </option>
                    </select>
                </Row>
                <Row
                    label="Date Format"
                    description={`Preview: ${
                        settings.dateFormat ===
                            'MM/DD/YYYY'
                            ? '03/19/2026'
                        : settings.dateFormat ===
                            'YYYY-MM-DD'
                            ? '2026-03-19'
                            : '19/03/2026'
                    }`}
                    last
                >
                    <select
                        value={settings.dateFormat}
                        onChange={e =>
                            handle('dateFormat')(
                                e.target.value)}
                        style={selectStyle}
                    >
                        <option value="DD/MM/YYYY">
                            DD/MM/YYYY
                        </option>
                        <option value="MM/DD/YYYY">
                            MM/DD/YYYY
                        </option>
                        <option value="YYYY-MM-DD">
                            YYYY-MM-DD
                        </option>
                    </select>
                </Row>
            </Section>

            {/* ── Notification Preferences ── */}
            <Section
                icon={<FiBell size={18} />}
                title="Notification Preferences"
                subtitle="Control which alerts appear in the app"
            >
                <Row
                    label="Budget Alerts"
                    description="Alert when spending reaches threshold"
                >
                    <Toggle
                        value={
                            settings.budgetAlerts}
                        onChange={handle(
                            'budgetAlerts')}
                        label="Budget Alerts"
                    />
                </Row>

                {/* Budget threshold slider
                    — only visible when enabled */}
                {settings.budgetAlerts && (
                    <Row
                        label="Budget Alert Threshold"
                        description={`Alert when ${
                            settings
                                .budgetAlertThreshold
                        }% of budget is spent`}
                    >
                        <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '10px',
                        }}>
                            <input
                                type="range"
                                min="50" max="95"
                                step="5"
                                value={
                                    settings
                                    .budgetAlertThreshold}
                                onChange={e =>
                                    handle(
                                    'budgetAlertThreshold'
                                    )(parseInt(
                                        e.target.value
                                    ))}
                                style={{
                                    width: '120px',
                                    accentColor:
                                        'var(--primary)',
                                    cursor: 'pointer',
                                }}
                            />
                            <span style={{
                                fontSize: '0.85rem',
                                fontWeight: '800',
                                color:
                                    'var(--primary)',
                                minWidth: '36px',
                            }}>
                                {settings
                                    .budgetAlertThreshold
                                }%
                            </span>
                        </div>
                    </Row>
                )}

                <Row
                    label="Goal Milestones"
                    description="Notify on 25%, 50%, 75%, 100% progress"
                >
                    <Toggle
                        value={
                            settings.goalMilestones}
                        onChange={handle(
                            'goalMilestones')}
                        label="Goal Milestones"
                    />
                </Row>
                <Row
                    label="Portfolio Alerts"
                    description="Angel One session and demat updates"
                    last
                >
                    <Toggle
                        value={
                            settings.portfolioAlerts}
                        onChange={handle(
                            'portfolioAlerts')}
                        label="Portfolio Alerts"
                    />
                </Row>
            </Section>

            {/* ── Danger Zone ── */}
            <div className="card" style={{
                border: '1.5px solid #fca5a5',
                background: '#fff8f8',
                marginBottom: '2rem',
            }}>
                <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    marginBottom: '1.25rem',
                    paddingBottom: '1rem',
                    borderBottom:
                        '1px solid #fca5a5',
                }}>
                    <div style={{
                        width: '38px',
                        height: '38px',
                        borderRadius: '10px',
                        background:
                            'var(--danger-bg)',
                        color: 'var(--danger)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                    }}>
                        <FiAlertTriangle size={18} />
                    </div>
                    <div>
                        <h3 style={{
                            fontSize:
                                'var(--font-size-lg)',
                            fontWeight: '700',
                            color: '#991b1b',
                            fontFamily:
                                'var(--font-display)',
                        }}>
                            Danger Zone
                        </h3>
                        <p style={{
                            fontSize:
                                'var(--font-size-xs)',
                            color: '#b91c1c',
                            marginTop: '1px',
                        }}>
                            Irreversible actions
                        </p>
                    </div>
                </div>

                <div style={{
                    display: 'flex',
                    justifyContent:
                        'space-between',
                    alignItems: 'center',
                    gap: '16px',
                }}>
                    <div>
                        <p style={{
                            fontSize: '0.875rem',
                            fontWeight: '700',
                            color: '#991b1b',
                        }}>
                            Delete Account
                        </p>
                        <p style={{
                            fontSize: '0.75rem',
                            color: '#b91c1c',
                            marginTop: '3px',
                        }}>
                            Permanently delete your
                            account and all financial
                            data.
                        </p>
                    </div>
                    <button
                        className="btn btn-danger btn-sm"
                        onClick={() =>
                            setShowDeleteModal(true)}
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '6px',
                            flexShrink: 0,
                        }}
                    >
                        <FiTrash2 size={14} />
                        Delete Account
                    </button>
                </div>
            </div>

            {/* ── Delete Modal ── */}
            {showDeleteModal && (
                <>
                    <div
                        onClick={() => {
                            setShowDeleteModal(
                                false);
                            setDeleteConfirm('');
                            setDeleteError('');
                        }}
                        style={{
                            position: 'fixed',
                            inset: 0,
                            background:
                                'rgba(0,0,0,0.5)',
                            backdropFilter:
                                'blur(4px)',
                            zIndex: 2000,
                        }}
                    />
                    <div style={{
                        position: 'fixed',
                        top: '50%', left: '50%',
                        transform:
                            'translate(-50%, -50%)',
                        width: '420px',
                        maxWidth: '90vw',
                        background: 'white',
                        borderRadius:
                            'var(--radius-2xl)',
                        boxShadow:
                            'var(--shadow-xl)',
                        zIndex: 2001,
                        padding: '1.75rem',
                    }}>
                        <div style={{
                            width: '52px',
                            height: '52px',
                            borderRadius: '14px',
                            background:
                                'var(--danger-bg)',
                            color: 'var(--danger)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent:
                                'center',
                            marginBottom: '1rem',
                        }}>
                            <FiTrash2 size={24} />
                        </div>

                        <h3 style={{
                            fontSize:
                                'var(--font-size-xl)',
                            fontWeight: '800',
                            color:
                                'var(--gray-900)',
                            marginBottom: '8px',
                            fontFamily:
                                'var(--font-display)',
                        }}>
                            Delete your account?
                        </h3>

                        <p style={{
                            fontSize:
                                'var(--font-size-sm)',
                            color: 'var(--gray-500)',
                            marginBottom: '1.25rem',
                            lineHeight: '1.6',
                        }}>
                            This will permanently
                            delete{' '}
                            <strong style={{
                                color:
                                    'var(--gray-800)',
                            }}>
                                {currentUser?.name}
                            </strong>
                            's account including
                            all goals, transactions,
                            and data.
                        </p>

                        {deleteError && (
                            <AlertMessage
                                type="error"
                                message={deleteError}
                                onClose={() =>
                                    setDeleteError(
                                        '')}
                            />
                        )}

                        <div className="form-group">
                            <label
                                className="form-label"
                                style={{
                                    color:
                                        'var(--danger)',
                                }}
                            >
                                Type{' '}
                                <strong>
                                    DELETE
                                </strong>
                                {' '}to confirm
                            </label>
                            <input
                                type="text"
                                value={deleteConfirm}
                                onChange={e => {
                                    setDeleteConfirm(
                                        e.target
                                            .value);
                                    setDeleteError(
                                        '');
                                }}
                                placeholder="DELETE"
                                style={{
                                    width: '100%',
                                    padding:
                                        '0.625rem 1rem',
                                    border:
                                        `1.5px solid ${
                                        deleteConfirm
                                        === 'DELETE'
                                            ? 'var(--danger)'
                                            : 'var(--gray-200)'
                                    }`,
                                    borderRadius:
                                        'var(--radius-lg)',
                                    fontSize:
                                        'var(--font-size-sm)',
                                    fontFamily:
                                        'var(--font-family)',
                                    outline: 'none',
                                    letterSpacing:
                                        '0.05em',
                                    fontWeight: '600',
                                }}
                            />
                        </div>

                        <div style={{
                            display: 'flex',
                            gap: '10px',
                            marginTop: '1rem',
                        }}>
                            <button
                                className="btn btn-secondary"
                                onClick={() => {
                                    setShowDeleteModal(
                                        false);
                                    setDeleteConfirm(
                                        '');
                                    setDeleteError(
                                        '');
                                }}
                                style={{ flex: 1 }}
                            >
                                Cancel
                            </button>
                            <button
                                className="btn btn-danger"
                                onClick={
                                    handleDeleteAccount}
                                disabled={
                                    deleteLoading
                                    || deleteConfirm
                                    !== 'DELETE'}
                                style={{
                                    flex: 1,
                                    display: 'flex',
                                    alignItems:
                                        'center',
                                    justifyContent:
                                        'center',
                                    gap: '8px',
                                }}
                            >
                                {deleteLoading ? (
                                    <>
                                        <div style={{
                                            width:
                                                '16px',
                                            height:
                                                '16px',
                                            border:
                                                '2px solid rgba(255,255,255,0.3)',
                                            borderTopColor:
                                                'white',
                                            borderRadius:
                                                '50%',
                                            animation:
                                                'spin 0.7s linear infinite',
                                        }} />
                                        Deleting...
                                    </>
                                ) : (
                                    <>
                                        <FiTrash2
                                            size={14}
                                        />
                                        Delete Forever
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
};

export default SettingsPage;