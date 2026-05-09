// ==========================================
// Login Page — Obsidian & Brass Theme
// Intelligent Financial Planning System
// Uses fp-auth__ scoped classes from auth.css
// ==========================================

import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { login } from '../services/authService';
import AlertMessage from '../components/AlertMessage';
import '../styles/Auth.css';

const LoginPage = () => {

    const navigate = useNavigate();

    // ── State ──────────────────────────────
    const [formData, setFormData] = useState({
        email: '',
        password: ''
    });
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError]   = useState('');

    // ── Handlers ───────────────────────────
    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
        setError('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        if (!formData.email || !formData.password) {
            setError('Please fill in all fields');
            return;
        }
        setLoading(true);
        try {
            await login(formData);
            navigate('/dashboard');
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    // ── Feature list data ──────────────────
    const features = [
        { icon: '◈', text: 'Smart Budget Planning' },
        { icon: '◉', text: 'AI Expense Predictions' },
        { icon: '◆', text: 'Goal Progress Tracking' },
        { icon: '◎', text: 'Financial Recommendations' },
    ];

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
                        Fin<em>Plan</em>
                    </h1>
                    <p className="fp-auth__brand-sub">
                        Intelligent Financial Planning and Budget
                        System powered by AI &amp; Machine Learning
                    </p>

                    {/* Feature list */}
                    <div className="fp-auth__feature-list">
                        {features.map((f, i) => (
                            <div key={i} className="fp-auth__feature-item">
                                <span className="fp-auth__feature-icon">{f.icon}</span>
                                <span className="fp-auth__feature-text">{f.text}</span>
                            </div>
                        ))}
                    </div>

                </div>

                {/* ════════════════════════════
                    RIGHT PANEL — LOGIN FORM
                ════════════════════════════ */}
                <div className="fp-auth__right">
                    <div className="fp-auth__form-wrap">

                        {/* Header */}
                        <div className="fp-auth__header">
                            <div className="fp-auth__eyebrow">Welcome Back</div>
                            <h2 className="fp-auth__title">
                                Sign <em>in</em>
                            </h2>
                            <p className="fp-auth__subtitle">
                                Access your personal financial dashboard
                            </p>
                        </div>

                        {/* Error alert */}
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

                        {/* Form */}
                        <form className="fp-auth__form" onSubmit={handleSubmit} noValidate>

                            {/* Email */}
                            <div className="fp-auth__group">
                                <label className="fp-auth__label" htmlFor="login-email">
                                    Email Address
                                </label>
                                <div className="fp-auth__input-wrap">
                                    <span className="fp-auth__input-icon">✉</span>
                                    <input
                                        id="login-email"
                                        type="email"
                                        name="email"
                                        className="fp-auth__input"
                                        placeholder="Enter your E-Mail"
                                        value={formData.email}
                                        onChange={handleChange}
                                        disabled={loading}
                                        autoFocus
                                        autoComplete="email"
                                    />
                                </div>
                            </div>

                            {/* Password */}
                            <div className="fp-auth__group">
                                <label className="fp-auth__label" htmlFor="login-password">
                                    Password
                                </label>
                                <div className="fp-auth__input-wrap">
                                    <span className="fp-auth__input-icon">🔒</span>
                                    <input
                                        id="login-password"
                                        type={showPassword ? 'text' : 'password'}
                                        name="password"
                                        className="fp-auth__input"
                                        placeholder="Enter your password"
                                        value={formData.password}
                                        onChange={handleChange}
                                        disabled={loading}
                                        autoComplete="current-password"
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
                                        Signing in...
                                    </>
                                ) : (
                                    'Sign In →'
                                )}
                            </button>

                        </form>

                        {/* Footer link */}
                        <p className="fp-auth__footer">
                            Don&apos;t have an account?{' '}
                            <Link to="/register">Create account</Link>
                        </p>

                        {/* Demo credentials */}
                        <div className="fp-auth__demo">
                            <div className="fp-auth__demo-title">
                                ⚡ Demo Credentials
                            </div>
                            <div className="fp-auth__demo-row">
                                Email: <code>email@gmail.com</code>
                            </div>
                            <div className="fp-auth__demo-row">
                                Password: <code>email123</code>
                            </div>
                        </div>

                    </div>
                </div>

            </div>
        </div>
        </div>
    );
};

export default LoginPage;