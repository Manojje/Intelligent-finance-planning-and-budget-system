// ==========================================
// Profile Page — connected to backend
// ==========================================

import React, { useState } from 'react';
import {
    FiUser, FiMail, FiLock, FiDollarSign,
    FiCamera, FiSave, FiEye, FiEyeOff,
    FiCheck, FiEdit3
} from 'react-icons/fi';
import { getCurrentUser } from '../services/authService';
import api from '../services/api';
import AlertMessage from '../components/AlertMessage';

// ==========================================
// SECTION WRAPPER
// ==========================================

const Section = ({ icon, title, subtitle, children }) => (
    <div className="card" style={{ marginBottom: '1.5rem' }}>
        <div style={{
            display: 'flex', alignItems: 'center',
            gap: '12px', marginBottom: '1.5rem',
            paddingBottom: '1rem',
            borderBottom: '1px solid var(--gray-100)',
        }}>
            <div style={{
                width: '38px', height: '38px',
                borderRadius: '10px',
                background: 'var(--primary-bg)',
                display: 'flex', alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--primary)',
            }}>
                {icon}
            </div>
            <div>
                <h3 style={{
                    fontSize: 'var(--font-size-lg)',
                    fontWeight: '700',
                    color: 'var(--gray-900)',
                    fontFamily: 'var(--font-display)',
                    letterSpacing: '-0.01em',
                }}>
                    {title}
                </h3>
                {subtitle && (
                    <p style={{
                        fontSize: 'var(--font-size-xs)',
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
// PROFILE PAGE
// ==========================================

const ProfilePage = () => {
    const currentUser = getCurrentUser();

    const avatarColors = [
        '#4f46e5','#7c3aed','#0891b2',
        '#059669','#d97706'
    ];
    const avatarColor = avatarColors[
        (currentUser?.name?.charCodeAt(0) || 0)
        % avatarColors.length
    ];

    // ── Basic info state ──
    const [basicForm, setBasicForm] = useState({
        name:          currentUser?.name          || '',
        email:         currentUser?.email         || '',
        monthlyIncome: currentUser?.monthlyIncome || '',
    });
    const [basicLoading, setBasicLoading] =
        useState(false);
    const [basicSuccess, setBasicSuccess] =
        useState('');
    const [basicError, setBasicError] =
        useState('');

    // ── Password state ──
    const [pwForm, setPwForm] = useState({
        currentPassword: '',
        newPassword:     '',
        confirmPassword: '',
    });
    const [pwLoading, setPwLoading] =
        useState(false);
    const [pwSuccess, setPwSuccess] =
        useState('');
    const [pwError, setPwError] = useState('');
    const [showPw, setShowPw] = useState({
        current: false,
        new:     false,
        confirm: false,
    });

    // ── Password strength ──
    const getStrength = (pw) => {
        if (!pw) return null;
        let score = 0;
        if (pw.length >= 8)          score++;
        if (/[A-Z]/.test(pw))        score++;
        if (/[0-9]/.test(pw))        score++;
        if (/[^A-Za-z0-9]/.test(pw)) score++;
        if (score <= 1) return {
            label: 'Weak',
            color: 'var(--danger)',
            width: '25%'
        };
        if (score === 2) return {
            label: 'Fair',
            color: 'var(--warning)',
            width: '50%'
        };
        if (score === 3) return {
            label: 'Good',
            color: 'var(--info)',
            width: '75%'
        };
        return {
            label: 'Strong',
            color: 'var(--success)',
            width: '100%'
        };
    };
    const strength = getStrength(pwForm.newPassword);

    // ==========================================
    // SAVE PROFILE → PUT /api/users/{userId}
    // ==========================================

    const handleBasicSave = async (e) => {
        e.preventDefault();
        setBasicError('');
        setBasicSuccess('');

        if (!basicForm.name.trim()
                || !basicForm.email.trim()) {
            setBasicError(
                'Name and email are required.');
            return;
        }

        setBasicLoading(true);
        try {
            const res = await api.put(
                `/api/users/${currentUser.userId}`,
                {
                    name: basicForm.name.trim(),
                    email: basicForm.email.trim(),
                    monthlyIncome:
                        parseFloat(
                            basicForm.monthlyIncome)
                        || 0,
                }
            );

            // ✅ Update localStorage so navbar
            // reflects new name immediately
            const stored = localStorage
                .getItem('user');
            const parsed = stored
                ? JSON.parse(stored) : {};
            localStorage.setItem('user',
                JSON.stringify({
                    ...parsed,
                    name:  res.data.name,
                    email: res.data.email,
                    monthlyIncome:
                        res.data.monthlyIncome,
                })
            );

            setBasicSuccess(
                '✅ Profile updated successfully!');
        } catch (err) {
            setBasicError(
                err.response?.data?.message
                || 'Failed to update profile.');
        } finally {
            setBasicLoading(false);
        }
    };

    // ==========================================
    // CHANGE PASSWORD →
    //   PUT /api/users/{userId}/password
    // ==========================================

    const handlePasswordSave = async (e) => {
        e.preventDefault();
        setPwError('');
        setPwSuccess('');

        if (!pwForm.currentPassword
                || !pwForm.newPassword
                || !pwForm.confirmPassword) {
            setPwError(
                'All password fields are required.');
            return;
        }
        if (pwForm.newPassword
                !== pwForm.confirmPassword) {
            setPwError(
                'New passwords do not match.');
            return;
        }
        if (pwForm.newPassword.length < 6) {
            setPwError(
                'New password must be at least '
                + '6 characters.');
            return;
        }

        setPwLoading(true);
        try {
            await api.put(
                `/api/users/${currentUser.userId}`
                + `/password`,
                {
                    currentPassword:
                        pwForm.currentPassword,
                    newPassword:
                        pwForm.newPassword,
                }
            );
            setPwSuccess(
                '✅ Password changed successfully!');
            setPwForm({
                currentPassword: '',
                newPassword:     '',
                confirmPassword: '',
            });
        } catch (err) {
            setPwError(
                err.response?.data?.message
                || 'Incorrect current password.');
        } finally {
            setPwLoading(false);
        }
    };

    const inputStyle = {
        width: '100%',
        padding: '0.625rem 1rem',
        border: '1.5px solid var(--gray-200)',
        borderRadius: 'var(--radius-lg)',
        fontSize: 'var(--font-size-sm)',
        fontFamily: 'var(--font-family)',
        color: 'var(--gray-800)',
        background: 'var(--white)',
        outline: 'none',
        transition: 'var(--transition)',
    };

    // ==========================================
    // RENDER
    // ==========================================

    return (
        <div style={{ maxWidth: '720px' }}>

            {/* ── Page Header ── */}
            <div style={{ marginBottom: '2rem' }}>
                <h2 style={{
                    fontSize: 'var(--font-size-2xl)',
                    fontWeight: '800',
                    color: 'var(--gray-900)',
                    fontFamily: 'var(--font-display)',
                    letterSpacing: '-0.03em',
                }}>
                    My Profile
                </h2>
                <p style={{
                    color: 'var(--gray-500)',
                    fontSize: 'var(--font-size-sm)',
                    marginTop: '4px',
                }}>
                    Manage your personal information
                    and account security
                </p>
            </div>

            {/* ── Avatar Card ── */}
            <div className="card"
                style={{ marginBottom: '1.5rem' }}>
                <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '20px',
                }}>
                    <div style={{
                        position: 'relative',
                        flexShrink: 0,
                    }}>
                        <div style={{
                            width: '80px',
                            height: '80px',
                            borderRadius: '22px',
                            background:
                                `linear-gradient(135deg,`
                                + ` ${avatarColor},`
                                + ` ${avatarColor}99)`,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: 'white',
                            fontSize: '2rem',
                            fontWeight: '800',
                            boxShadow:
                                `0 8px 24px`
                                + ` ${avatarColor}40`,
                            fontFamily:
                                'var(--font-display)',
                        }}>
                            {basicForm.name
                                ?.charAt(0)
                                ?.toUpperCase()
                                || 'U'}
                        </div>
                        <div style={{
                            position: 'absolute',
                            bottom: '-4px',
                            right: '-4px',
                            width: '26px',
                            height: '26px',
                            borderRadius: '8px',
                            background:
                                'var(--primary)',
                            border:
                                '2px solid white',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: 'white',
                            boxShadow:
                                'var(--shadow-md)',
                        }}>
                            <FiCamera size={12} />
                        </div>
                    </div>

                    <div>
                        <h3 style={{
                            fontSize:
                                'var(--font-size-xl)',
                            fontWeight: '800',
                            color: 'var(--gray-900)',
                            fontFamily:
                                'var(--font-display)',
                            letterSpacing: '-0.02em',
                        }}>
                            {basicForm.name
                                || 'Your Name'}
                        </h3>
                        <p style={{
                            fontSize:
                                'var(--font-size-sm)',
                            color: 'var(--gray-400)',
                            marginTop: '2px',
                            fontWeight: '500',
                        }}>
                            {basicForm.email
                                || 'your@email.com'}
                        </p>
                        <div style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '5px',
                            marginTop: '8px',
                            padding: '3px 10px',
                            background:
                                'var(--success-bg)',
                            borderRadius:
                                'var(--radius-full)',
                        }}>
                            <FiCheck size={11}
                                color="var(--success)"
                            />
                            <span style={{
                                fontSize: '0.7rem',
                                fontWeight: '700',
                                color: '#065f46',
                            }}>
                                Active Account
                            </span>
                        </div>
                    </div>
                </div>
            </div>

            {/* ── Personal Information ── */}
            <Section
                icon={<FiEdit3 size={18} />}
                title="Personal Information"
                subtitle="Update your name, email and income"
            >
                {basicSuccess && (
                    <AlertMessage
                        type="success"
                        message={basicSuccess}
                        onClose={() =>
                            setBasicSuccess('')}
                    />
                )}
                {basicError && (
                    <AlertMessage
                        type="error"
                        message={basicError}
                        onClose={() =>
                            setBasicError('')}
                    />
                )}

                <form onSubmit={handleBasicSave}>
                    <div style={{
                        display: 'grid',
                        gridTemplateColumns:
                            '1fr 1fr',
                        gap: '1rem',
                        marginBottom: '1rem',
                    }}>
                        {/* Name */}
                        <div className="form-group"
                            style={{
                                marginBottom: 0
                            }}>
                            <label
                                className="form-label">
                                Full Name
                            </label>
                            <div style={{
                                position: 'relative'
                            }}>
                                <FiUser size={15}
                                    style={{
                                        position:
                                            'absolute',
                                        left: '12px',
                                        top: '50%',
                                        transform:
                                            'translateY(-50%)',
                                        color:
                                            'var(--gray-400)',
                                    }}
                                />
                                <input
                                    type="text"
                                    value={
                                        basicForm.name}
                                    onChange={e =>
                                        setBasicForm({
                                            ...basicForm,
                                            name:
                                                e.target
                                                    .value
                                        })}
                                    placeholder=
                                        "Your full name"
                                    style={{
                                        ...inputStyle,
                                        paddingLeft:
                                            '36px',
                                    }}
                                    onFocus={e =>
                                        e.target.style
                                            .borderColor =
                                        'var(--primary)'}
                                    onBlur={e =>
                                        e.target.style
                                            .borderColor =
                                        'var(--gray-200)'}
                                />
                            </div>
                        </div>

                        {/* Email */}
                        <div className="form-group"
                            style={{
                                marginBottom: 0
                            }}>
                            <label
                                className="form-label">
                                Email Address
                            </label>
                            <div style={{
                                position: 'relative'
                            }}>
                                <FiMail size={15}
                                    style={{
                                        position:
                                            'absolute',
                                        left: '12px',
                                        top: '50%',
                                        transform:
                                            'translateY(-50%)',
                                        color:
                                            'var(--gray-400)',
                                    }}
                                />
                                <input
                                    type="email"
                                    value={
                                        basicForm.email}
                                    onChange={e =>
                                        setBasicForm({
                                            ...basicForm,
                                            email:
                                                e.target
                                                    .value
                                        })}
                                    placeholder=
                                        "your@email.com"
                                    style={{
                                        ...inputStyle,
                                        paddingLeft:
                                            '36px',
                                    }}
                                    onFocus={e =>
                                        e.target.style
                                            .borderColor =
                                        'var(--primary)'}
                                    onBlur={e =>
                                        e.target.style
                                            .borderColor =
                                        'var(--gray-200)'}
                                />
                            </div>
                        </div>
                    </div>

                    {/* Monthly Income */}
                    <div className="form-group">
                        <label
                            className="form-label">
                            Monthly Income (₹)
                        </label>
                        <div style={{
                            position: 'relative'
                        }}>
                            <FiDollarSign size={15}
                                style={{
                                    position:
                                        'absolute',
                                    left: '12px',
                                    top: '50%',
                                    transform:
                                        'translateY(-50%)',
                                    color:
                                        'var(--gray-400)',
                                }}
                            />
                            <input
                                type="number"
                                value={
                                    basicForm
                                        .monthlyIncome}
                                onChange={e =>
                                    setBasicForm({
                                        ...basicForm,
                                        monthlyIncome:
                                            e.target
                                                .value
                                    })}
                                placeholder=
                                    "e.g. 50000"
                                min="0"
                                style={{
                                    ...inputStyle,
                                    paddingLeft:
                                        '36px',
                                }}
                                onFocus={e =>
                                    e.target.style
                                        .borderColor =
                                    'var(--primary)'}
                                onBlur={e =>
                                    e.target.style
                                        .borderColor =
                                    'var(--gray-200)'}
                            />
                        </div>
                        <p style={{
                            fontSize: '0.72rem',
                            color: 'var(--gray-400)',
                            marginTop: '4px',
                        }}>
                            Used for savings rate and
                            financial health score
                        </p>
                    </div>

                    <button
                        type="submit"
                        className="btn btn-primary"
                        disabled={basicLoading}
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                        }}
                    >
                        {basicLoading ? (
                            <>
                                <div style={{
                                    width: '16px',
                                    height: '16px',
                                    border:
                                        '2px solid '
                                        + 'rgba(255,255,'
                                        + '255,0.3)',
                                    borderTopColor:
                                        'white',
                                    borderRadius:
                                        '50%',
                                    animation:
                                        'spin 0.7s '
                                        + 'linear '
                                        + 'infinite',
                                }} />
                                Saving...
                            </>
                        ) : (
                            <>
                                <FiSave size={15} />
                                Save Changes
                            </>
                        )}
                    </button>
                </form>
            </Section>

            {/* ── Change Password ── */}
            <Section
                icon={<FiLock size={18} />}
                title="Change Password"
                subtitle="Keep your account secure"
            >
                {pwSuccess && (
                    <AlertMessage
                        type="success"
                        message={pwSuccess}
                        onClose={() =>
                            setPwSuccess('')}
                    />
                )}
                {pwError && (
                    <AlertMessage
                        type="error"
                        message={pwError}
                        onClose={() =>
                            setPwError('')}
                    />
                )}

                <form onSubmit={handlePasswordSave}>
                    {/* Current Password */}
                    <div className="form-group">
                        <label
                            className="form-label">
                            Current Password
                        </label>
                        <div style={{
                            position: 'relative'
                        }}>
                            <input
                                type={
                                    showPw.current
                                        ? 'text'
                                        : 'password'}
                                value={
                                    pwForm
                                        .currentPassword}
                                onChange={e =>
                                    setPwForm({
                                        ...pwForm,
                                        currentPassword:
                                            e.target
                                                .value
                                    })}
                                placeholder=
                                    "Enter current password"
                                style={{
                                    ...inputStyle,
                                    paddingRight:
                                        '40px',
                                }}
                                onFocus={e =>
                                    e.target.style
                                        .borderColor =
                                    'var(--primary)'}
                                onBlur={e =>
                                    e.target.style
                                        .borderColor =
                                    'var(--gray-200)'}
                            />
                            <button
                                type="button"
                                onClick={() =>
                                    setShowPw(p => ({
                                        ...p,
                                        current:
                                            !p.current
                                    }))}
                                style={{
                                    position:
                                        'absolute',
                                    right: '12px',
                                    top: '50%',
                                    transform:
                                        'translateY(-50%)',
                                    background: 'none',
                                    border: 'none',
                                    cursor: 'pointer',
                                    color:
                                        'var(--gray-400)',
                                }}
                            >
                                {showPw.current
                                    ? <FiEyeOff
                                        size={16} />
                                    : <FiEye
                                        size={16} />}
                            </button>
                        </div>
                    </div>

                    <div style={{
                        display: 'grid',
                        gridTemplateColumns:
                            '1fr 1fr',
                        gap: '1rem',
                    }}>
                        {/* New Password */}
                        <div className="form-group"
                            style={{
                                marginBottom: 0
                            }}>
                            <label
                                className="form-label">
                                New Password
                            </label>
                            <div style={{
                                position: 'relative'
                            }}>
                                <input
                                    type={
                                        showPw.new
                                            ? 'text'
                                            : 'password'}
                                    value={
                                        pwForm
                                            .newPassword}
                                    onChange={e =>
                                        setPwForm({
                                            ...pwForm,
                                            newPassword:
                                                e.target
                                                    .value
                                        })}
                                    placeholder=
                                        "New password"
                                    style={{
                                        ...inputStyle,
                                        paddingRight:
                                            '40px',
                                    }}
                                    onFocus={e =>
                                        e.target.style
                                            .borderColor =
                                        'var(--primary)'}
                                    onBlur={e =>
                                        e.target.style
                                            .borderColor =
                                        'var(--gray-200)'}
                                />
                                <button
                                    type="button"
                                    onClick={() =>
                                        setShowPw(
                                            p => ({
                                                ...p,
                                                new:
                                                    !p.new
                                            }))}
                                    style={{
                                        position:
                                            'absolute',
                                        right: '12px',
                                        top: '50%',
                                        transform:
                                            'translateY(-50%)',
                                        background:
                                            'none',
                                        border: 'none',
                                        cursor:
                                            'pointer',
                                        color:
                                            'var(--gray-400)',
                                    }}
                                >
                                    {showPw.new
                                        ? <FiEyeOff
                                            size={16} />
                                        : <FiEye
                                            size={16} />}
                                </button>
                            </div>
                            {strength && (
                                <div style={{
                                    marginTop: '6px'
                                }}>
                                    <div style={{
                                        height: '3px',
                                        background:
                                            'var(--gray-200)',
                                        borderRadius:
                                            'var(--radius-full)',
                                        overflow:
                                            'hidden',
                                    }}>
                                        <div style={{
                                            height:
                                                '100%',
                                            width:
                                                strength
                                                    .width,
                                            background:
                                                strength
                                                    .color,
                                            borderRadius:
                                                'var(--radius-full)',
                                            transition:
                                                'width 0.3s ease',
                                        }} />
                                    </div>
                                    <p style={{
                                        fontSize:
                                            '0.68rem',
                                        color:
                                            strength
                                                .color,
                                        marginTop:
                                            '3px',
                                        fontWeight:
                                            '700',
                                    }}>
                                        {strength
                                            .label}
                                    </p>
                                </div>
                            )}
                        </div>

                        {/* Confirm Password */}
                        <div className="form-group"
                            style={{
                                marginBottom: 0
                            }}>
                            <label
                                className="form-label">
                                Confirm Password
                            </label>
                            <div style={{
                                position: 'relative'
                            }}>
                                <input
                                    type={
                                        showPw.confirm
                                            ? 'text'
                                            : 'password'}
                                    value={
                                        pwForm
                                            .confirmPassword}
                                    onChange={e =>
                                        setPwForm({
                                            ...pwForm,
                                            confirmPassword:
                                                e.target
                                                    .value
                                        })}
                                    placeholder=
                                        "Confirm password"
                                    style={{
                                        ...inputStyle,
                                        paddingRight:
                                            '40px',
                                        borderColor:
                                            pwForm
                                            .confirmPassword
                                            ? pwForm
                                            .confirmPassword
                                            === pwForm
                                            .newPassword
                                                ? 'var(--success)'
                                                : 'var(--danger)'
                                            : 'var(--gray-200)',
                                    }}
                                />
                                <button
                                    type="button"
                                    onClick={() =>
                                        setShowPw(
                                            p => ({
                                                ...p,
                                                confirm:
                                                    !p
                                                    .confirm
                                            }))}
                                    style={{
                                        position:
                                            'absolute',
                                        right: '12px',
                                        top: '50%',
                                        transform:
                                            'translateY(-50%)',
                                        background:
                                            'none',
                                        border: 'none',
                                        cursor:
                                            'pointer',
                                        color:
                                            'var(--gray-400)',
                                    }}
                                >
                                    {showPw.confirm
                                        ? <FiEyeOff
                                            size={16} />
                                        : <FiEye
                                            size={16} />}
                                </button>
                            </div>
                            {pwForm.confirmPassword
                                && pwForm
                                    .confirmPassword
                                === pwForm
                                    .newPassword && (
                                <p style={{
                                    fontSize:
                                        '0.68rem',
                                    color:
                                        'var(--success)',
                                    marginTop: '3px',
                                    fontWeight: '700',
                                    display: 'flex',
                                    alignItems:
                                        'center',
                                    gap: '3px',
                                }}>
                                    <FiCheck
                                        size={11} />
                                    Passwords match
                                </p>
                            )}
                        </div>
                    </div>

                    <button
                        type="submit"
                        className="btn btn-primary"
                        disabled={pwLoading}
                        style={{
                            marginTop: '1rem',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                        }}
                    >
                        {pwLoading ? (
                            <>
                                <div style={{
                                    width: '16px',
                                    height: '16px',
                                    border:
                                        '2px solid '
                                        + 'rgba(255,255,'
                                        + '255,0.3)',
                                    borderTopColor:
                                        'white',
                                    borderRadius:
                                        '50%',
                                    animation:
                                        'spin 0.7s '
                                        + 'linear '
                                        + 'infinite',
                                }} />
                                Updating...
                            </>
                        ) : (
                            <>
                                <FiLock size={15} />
                                Update Password
                            </>
                        )}
                    </button>
                </form>
            </Section>
        </div>
    );
};

export default ProfilePage;