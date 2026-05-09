// ==========================================
// Register Page — Obsidian & Brass Theme
// Intelligent Financial Planning System
// Uses fp-auth__ scoped classes from auth.css
// ==========================================

import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { register } from '../services/authService';
import AlertMessage from '../components/AlertMessage';
import '../styles/Auth.css';

const RegisterPage = () => {

    const navigate = useNavigate();

    // ── State ──────────────────────────────
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        monthlyIncome: '',
        password: '',
        confirmPassword: '',
    });
    const [showPassword, setShowPassword]        = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error,   setError]   = useState('');
    const [success, setSuccess] = useState('');

    // ── Password strength ──────────────────
    const getStrength = (pw) => {
        if (!pw) return null;
        if (pw.length < 6) return 'weak';
        if (pw.length < 10 || !/[0-9]/.test(pw)) return 'medium';
        return 'strong';
    };
    const strength = getStrength(formData.password);
    const strengthLabel = { weak: 'Weak', medium: 'Medium', strong: 'Strong' };

    // ── Handlers ───────────────────────────
    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
        setError('');
    };

    const validateForm = () => {
        if (!formData.name.trim()) {
            setError('Full name is required'); return false;
        }
        if (!formData.email.trim() || !/\S+@\S+\.\S+/.test(formData.email)) {
            setError('Valid email address is required'); return false;
        }
        if (!formData.monthlyIncome || parseFloat(formData.monthlyIncome) <= 0) {
            setError('Please enter a valid monthly income'); return false;
        }
        if (formData.password.length < 6) {
            setError('Password must be at least 6 characters'); return false;
        }
        if (formData.password !== formData.confirmPassword) {
            setError('Passwords do not match'); return false;
        }
        return true;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        if (!validateForm()) return;
        setLoading(true);
        try {
            await register(formData);
            setSuccess('Account created! Redirecting to login…');
            setTimeout(() => navigate('/login'), 2000);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    // ── Steps data (left panel) ────────────
    const steps = [
        { n: '01', title: 'Create your account',  desc: 'Takes less than a minute' },
        { n: '02', title: 'Log income & expenses', desc: 'Dashboard activates instantly' },
        { n: '03', title: 'Set financial goals',   desc: 'Name it, date it, fund it' },
        { n: '04', title: 'Get AI insights',       desc: 'ML predictions and nudges' },
    ];

    // ── Passwords match indicator ──────────
    const passwordsMatch =
        formData.confirmPassword &&
        formData.password === formData.confirmPassword;
    const passwordsMismatch =
        formData.confirmPassword &&
        formData.password !== formData.confirmPassword;

    // ── Render ─────────────────────────────
    return (
        <div className='login'>
        <div className="fp-auth__page">
            <div className="fp-auth__container">

                {/* ════════════════════════════
                    LEFT PANEL
                ════════════════════════════ */}
                <div className="fp-auth__left">

                    {/* Decorative corners */}
                    <div className="fp-auth__corner-tl" />
                    <div className="fp-auth__corner-br" />

                    {/* Floating orbs */}
                    <div className="fp-auth__orb fp-auth__orb--1" />
                    <div className="fp-auth__orb fp-auth__orb--2" />
                    <div className="fp-auth__orb fp-auth__orb--3" />

                    {/* Brand */}
                    <div className="fp-auth__logo-mark">F</div>
                    <h1 className="fp-auth__brand-name">
                        Join <em>FinPlan</em>
                    </h1>
                    <p className="fp-auth__brand-sub">
                        Start your journey to financial freedom
                        with AI-powered insights and smart budgeting.
                    </p>

                    {/* Steps */}
                    <div className="fp-auth__steps-list">
                        {steps.map((s, i) => (
                            <div key={i} className="fp-auth__step-item">
                                <div className="fp-auth__step-num">{s.n}</div>
                                <div className="fp-auth__step-body">
                                    <span className="fp-auth__step-title">{s.title}</span>
                                    <span className="fp-auth__step-desc">{s.desc}</span>
                                </div>
                            </div>
                        ))}
                    </div>

                </div>

                {/* ════════════════════════════
                    RIGHT PANEL — REGISTER FORM
                ════════════════════════════ */}
                <div className="fp-auth__right">
                    <div className="fp-auth__form-wrap">

                        {/* Header */}
                        <div className="fp-auth__header">
                            <div className="fp-auth__eyebrow">Get Started</div>
                            <h2 className="fp-auth__title">
                                Create <em>account</em>
                            </h2>
                            <p className="fp-auth__subtitle">
                                Fill in your details to begin
                            </p>
                        </div>

                        {/* Alerts */}
                        {error && (
                            <div className="fp-auth__alert fp-auth__alert--error">
                                <span>⚠</span>
                                <span>{error}</span>
                                <button
                                    onClick={() => setError('')}
                                    style={{ marginLeft: 'auto', background: 'none', border: 'none', color: 'inherit', cursor: 'pointer', fontSize: '1rem', lineHeight: 1 }}
                                    aria-label="Dismiss"
                                >×</button>
                            </div>
                        )}
                        {success && (
                            <div className="fp-auth__alert fp-auth__alert--success">
                                <span>✓</span>
                                <span>{success}</span>
                            </div>
                        )}

                        {/* Form */}
                        <form className="fp-auth__form" onSubmit={handleSubmit} noValidate>

                            {/* Personal details section */}
                            <div className="fp-auth__section-title">Personal Details</div>

                            {/* Full Name */}
                            <div className="fp-auth__group">
                                <label className="fp-auth__label" htmlFor="reg-name">
                                    Full Name
                                </label>
                                <div className="fp-auth__input-wrap">
                                    <span className="fp-auth__input-icon">👤</span>
                                    <input
                                        id="reg-name"
                                        type="text"
                                        name="name"
                                        className="fp-auth__input"
                                        placeholder="Your Name"
                                        value={formData.name}
                                        onChange={handleChange}
                                        disabled={loading}
                                        autoFocus
                                        autoComplete="name"
                                    />
                                </div>
                            </div>

                            {/* Email */}
                            <div className="fp-auth__group">
                                <label className="fp-auth__label" htmlFor="reg-email">
                                    Email Address
                                </label>
                                <div className="fp-auth__input-wrap">
                                    <span className="fp-auth__input-icon">✉</span>
                                    <input
                                        id="reg-email"
                                        type="email"
                                        name="email"
                                        className="fp-auth__input"
                                        placeholder="Enter your E-Mail"
                                        value={formData.email}
                                        onChange={handleChange}
                                        disabled={loading}
                                        autoComplete="email"
                                    />
                                </div>
                            </div>

                            {/* Monthly Income */}
                            <div className="fp-auth__group">
                                <label className="fp-auth__label" htmlFor="reg-income">
                                    Monthly Income (₹)
                                </label>
                                <div className="fp-auth__input-wrap">
                                    <span className="fp-auth__input-icon">₹</span>
                                    <input
                                        id="reg-income"
                                        type="number"
                                        name="monthlyIncome"
                                        className="fp-auth__input"
                                        placeholder="50000"
                                        value={formData.monthlyIncome}
                                        onChange={handleChange}
                                        disabled={loading}
                                        min="0"
                                    />
                                </div>
                                <p className="fp-auth__hint">
                                    Used to calculate your 50/30/20 budget and savings rate
                                </p>
                            </div>

                            {/* Security section */}
                            <div className="fp-auth__section-title">Security</div>

                            {/* Password */}
                            <div className="fp-auth__group">
                                <label className="fp-auth__label" htmlFor="reg-password">
                                    Password
                                </label>
                                <div className="fp-auth__input-wrap">
                                    <span className="fp-auth__input-icon">🔒</span>
                                    <input
                                        id="reg-password"
                                        type={showPassword ? 'text' : 'password'}
                                        name="password"
                                        className="fp-auth__input"
                                        placeholder="Min. 6 characters"
                                        value={formData.password}
                                        onChange={handleChange}
                                        disabled={loading}
                                        autoComplete="new-password"
                                    />
                                    <button
                                        type="button"
                                        className="fp-auth__input-toggle"
                                        onClick={() => setShowPassword(p => !p)}
                                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                                    >
                                        {showPassword ? '🙈' : '👁'}
                                    </button>
                                </div>

                                {/* Strength meter */}
                                {formData.password && (
                                    <div className="fp-auth__strength">
                                        <div className="fp-auth__strength-bar">
                                            <div className={`fp-auth__strength-fill fp-auth__strength-fill--${strength}`} />
                                        </div>
                                        <span className={`fp-auth__strength-label fp-auth__strength-label--${strength}`}>
                                            {strengthLabel[strength]} password
                                        </span>
                                    </div>
                                )}
                            </div>

                            {/* Confirm Password */}
                            <div className="fp-auth__group">
                                <label className="fp-auth__label" htmlFor="reg-confirm">
                                    Confirm Password
                                </label>
                                <div className="fp-auth__input-wrap">
                                    <span className="fp-auth__input-icon">🔐</span>
                                    <input
                                        id="reg-confirm"
                                        type={showConfirmPassword ? 'text' : 'password'}
                                        name="confirmPassword"
                                        className="fp-auth__input"
                                        placeholder="Re-enter password"
                                        value={formData.confirmPassword}
                                        onChange={handleChange}
                                        disabled={loading}
                                        autoComplete="new-password"
                                    />
                                    <button
                                        type="button"
                                        className="fp-auth__input-toggle"
                                        onClick={() => setShowConfirmPassword(p => !p)}
                                        aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                                    >
                                        {showConfirmPassword ? '🙈' : '👁'}
                                    </button>
                                </div>

                                {/* Match indicator */}
                                {passwordsMatch && (
                                    <p className="fp-auth__hint" style={{ color: 'var(--fp-success)' }}>
                                        ✓ Passwords match
                                    </p>
                                )}
                                {passwordsMismatch && (
                                    <p className="fp-auth__error">
                                        ✗ Passwords do not match
                                    </p>
                                )}
                            </div>

                            {/* Submit */}
                            <button
                                type="submit"
                                className="fp-auth__btn"
                                disabled={loading}
                                style={{ marginTop: '0.5rem' }}
                            >
                                {loading ? (
                                    <>
                                        <span className="fp-auth__btn-spinner" />
                                        Creating Account...
                                    </>
                                ) : (
                                    'Create Account →'
                                )}
                            </button>

                        </form>

                        {/* Footer link */}
                        <p className="fp-auth__footer">
                            Already have an account?{' '}
                            <Link to="/login">Sign in</Link>
                        </p>

                    </div>
                </div>

            </div>
        </div>
        </div>
    );
};

export default RegisterPage;