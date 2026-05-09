// ==========================================
// Demat Portfolio Page
// Intelligent Financial Planning System
// FIXES:
//  1. getCurrentUser() moved to useState()
//     so userId is never null on login
//  2. handleLogin reads fresh user as fallback
//  3. useEffect deps updated to [user?.userId]
//  4. loadGoals uses fresh currentUser
//  5. Small delay after login before fetch
//     to avoid race condition / token expiry
// ==========================================

import React, { useState, useEffect } from 'react';
import {
    FiLink,
    FiRefreshCw,
    FiEye,
    FiEyeOff,
    FiX,
    FiAlertCircle
} from 'react-icons/fi';
import api from '../services/api';
import {
    getPortfolioSummary,
    getProfitLoss,
    getOrderBook,
    getTradeBook,
    saveAngelOneToken,
    getStoredAngelOneToken,
    clearAngelOneToken,
    formatPnL,
    getPnLColor,
    getPnLBackground
} from '../services/investmentService';
import { getGoalsByUser }
    from '../services/goalService';
import { getCurrentUser }
    from '../services/authService';
import { formatCurrency }
    from '../services/analyticsService';
import LoadingSpinner
    from '../components/LoadingSpinner';
import AlertMessage
    from '../components/AlertMessage';

const DematPortfolioPage = () => {

    // ==========================================
    // FIX 1 — user in state, not top-level const
    // Previously: const user = getCurrentUser();
    // This evaluated once at render and returned
    // null if auth wasn't ready, causing userId
    // to be null in the login request, so the
    // backend silently skipped the DB save.
    // ==========================================
    const [user, setUser] = useState(
        () => getCurrentUser()
    );

    // ==========================================
    // STATE
    // ==========================================

    const [loading, setLoading] =
        useState(true);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [isConnected, setIsConnected] =
        useState(false);
    const [jwtToken, setJwtToken] =
        useState(null);
    const [showLinkForm, setShowLinkForm] =
        useState(false);
    const [showPassword, setShowPassword] =
        useState(false);
    const [showTOTP, setShowTOTP] =
        useState(false);
    const [activeTab, setActiveTab] =
        useState('holdings');
    const [portfolioData, setPortfolioData] =
        useState(null);
    const [pnlData, setPnlData] =
        useState(null);
    const [orderData, setOrderData] =
        useState(null);
    const [tradeData, setTradeData] =
        useState(null);
    const [goals, setGoals] = useState([]);
    const [totpTimer, setTotpTimer] =
        useState(30);

    const [formData, setFormData] = useState({
        clientId: '',
        password: '',
        apiKey: 'X8PKX0xJ',
        totpSecret: ''
    });

    // ==========================================
    // FIX 2 — Re-read user if auth loads late
    // Handles case where getCurrentUser() was
    // null on first render but becomes available
    // shortly after (e.g. token parsed async).
    // ==========================================
    useEffect(() => {
        const currentUser = getCurrentUser();
        if (currentUser?.userId) {
            setUser(currentUser);
        }
    }, []);

    // ==========================================
    // TOTP TIMER
    // ==========================================

    useEffect(() => {
        const timer = setInterval(() => {
            const seconds = 30 - (
                Math.floor(Date.now() / 1000)
                % 30);
            setTotpTimer(seconds);
        }, 1000);
        return () => clearInterval(timer);
    }, []);

    // ==========================================
    // ON MOUNT — LOAD TOKEN FROM DB OR LOCAL
    // FIX 3 — depend on user?.userId so this
    // re-runs if user loads after first render
    // ==========================================

    useEffect(() => {
        const initializePage = async () => {
            setLoading(true);
            try {
                await loadExistingConnection();
            } finally {
                setLoading(false);
            }
        };

        initializePage();
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [user?.userId]);

    // ==========================================
    // FIX 4 — Separate effect for goals
    // ==========================================

    useEffect(() => {
        if (user?.userId) {
            loadGoals();
        }
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [user?.userId]);

    // ==========================================
    // LOAD EXISTING CONNECTION
    // ==========================================

    const loadExistingConnection = async () => {
        // Step 1 — Check localStorage
        const localToken =
            getStoredAngelOneToken();
        const isValidLocal = localToken
            && localToken !== 'null'
            && localToken !== 'undefined'
            && localToken !== ''
            && localToken.length > 20;

        if (isValidLocal) {
            setJwtToken(localToken);
            setIsConnected(true);
            await fetchAllPortfolioData(
                localToken);
            return;
        }

        // Step 2 — Check DB for saved token
        // FIX: read fresh in case state not ready
        const currentUser =
            user || getCurrentUser();

        if (!currentUser?.userId) {
            setIsConnected(false);
            return;
        }

        try {
            const response = await api.get(
                `/api/angelone/auth/saved-token`
                + `/${currentUser.userId}`
            );

            if (response.data?.hasToken
                    && response.data?.jwtToken) {
                const dbToken =
                    response.data.jwtToken;
                setJwtToken(dbToken);
                saveAngelOneToken(dbToken);
                setIsConnected(true);
                await fetchAllPortfolioData(
                    dbToken);
            } else {
                clearAngelOneToken();
                setIsConnected(false);
            }
        } catch (err) {
            clearAngelOneToken();
            setIsConnected(false);
        }
    };

    // ==========================================
    // LOAD GOALS
    // ==========================================

    const loadGoals = async () => {
        try {
            // FIX: always read fresh user
            const currentUser =
                user || getCurrentUser();
            if (!currentUser?.userId) return;

            const data = await getGoalsByUser(
                currentUser.userId);
            setGoals(
                data.goals?.filter(g =>
                    g.status === 'IN_PROGRESS')
                || []);
        } catch (e) {
            console.log('Goals load failed');
        }
    };

    // ==========================================
    // FETCH ALL PORTFOLIO DATA
    // ==========================================

    const fetchAllPortfolioData = async (
            token) => {
        setLoading(true);
        try {
            const [portfolio, pnl] =
                await Promise.allSettled([
                    getPortfolioSummary(token),
                    getProfitLoss(token)
                ]);

            if (portfolio.status ===
                    'fulfilled') {
                if (portfolio.value
                        ?.requiresLogin) {
                    handleTokenExpired();
                    return;
                }
                setPortfolioData(
                    portfolio.value);
            }

            if (pnl.status === 'fulfilled') {
                if (pnl.value?.requiresLogin) {
                    handleTokenExpired();
                    return;
                }
                setPnlData(pnl.value);
            }

        } catch (err) {
            const msg = err.message || '';
            if (msg.includes('401')
                || msg.includes('Unauthorized')
                || msg.includes('login')
                || msg.includes('requiresLogin')) {
                handleTokenExpired();
            } else {
                setError(
                    'Failed to fetch portfolio '
                    + 'data. Please try refreshing.');
            }
        } finally {
            setLoading(false);
        }
    };

    // ==========================================
    // HANDLE TOKEN EXPIRED
    // ==========================================

    const handleTokenExpired = () => {
        clearAngelOneToken();
        setJwtToken(null);
        setIsConnected(false);
        setPortfolioData(null);
        setPnlData(null);
        setError(
            'Session expired. '
            + 'Please reconnect your account.');
    };

    // ==========================================
    // FETCH ORDER / TRADE DATA
    // ==========================================

    const fetchOrderData = async () => {
        try {
            const [orders, trades] =
                await Promise.allSettled([
                    getOrderBook(jwtToken),
                    getTradeBook(jwtToken)
                ]);
            if (orders.status === 'fulfilled') {
                setOrderData(orders.value);
            }
            if (trades.status === 'fulfilled') {
                setTradeData(trades.value);
            }
        } catch (err) {
            setError('Failed to fetch orders');
        }
    };

    // ==========================================
    // HANDLE FORM CHANGE
    // ==========================================

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
        setError('');
    };

    // ==========================================
    // HANDLE LOGIN — saves to DB
    // FIX 5 — guaranteed non-null userId
    //          + delay to avoid race condition
    // ==========================================

    const handleLogin = async (e) => {
        e.preventDefault();
        setError('');

        if (!formData.clientId
            || !formData.password
            || !formData.totpSecret) {
            setError(
                'Client ID, Password and '
                + 'TOTP Secret are required');
            return;
        }

        // FIX: always read fresh user as fallback
        const currentUser =
            user || getCurrentUser();
        const userId = currentUser?.userId;

        // Guard: show clear error if still null
        if (!userId) {
            setError(
                'Session error: Please log out '
                + 'and log back in, then try again.');
            console.error(
                '❌ userId is null — '
                + 'user not authenticated');
            return;
        }

        console.log(
            '🔐 Connecting demat for userId:',
            userId);

        setLoading(true);
        try {
            const response = await api.post(
                '/api/angelone/auth/login',
                {
                    clientId: formData.clientId,
                    password: formData.password,
                    apiKey: formData.apiKey,
                    totpSecret:
                        formData.totpSecret,
                    userId: userId  // ✅ guaranteed non-null
                }
            );

            console.log(
                '📦 Login response:',
                response.data);

            const result = response.data;

            if (result.success) {
                const token = result.jwtToken;
                setJwtToken(token);
                saveAngelOneToken(token);
                setIsConnected(true);
                setShowLinkForm(false);
                setSuccess(
                    '🎉 Demat account connected!'
                    + ' Loading your portfolio...');

                // FIX: small delay so token is
                // fully propagated before fetch
                await new Promise(r =>
                    setTimeout(r, 300));

                await fetchAllPortfolioData(
                    token);
            } else {
                setError(
                    result.message
                    || 'Login failed');
            }
        } catch (err) {
            console.error(
                '❌ Connect error:',
                err.response?.data || err.message);
            setError(
                err.response?.data?.message
                || err.message
                || 'Connection failed. '
                + 'Check your credentials.');
        } finally {
            setLoading(false);
        }
    };

    // ==========================================
    // HANDLE DISCONNECT — clears DB too
    // ==========================================

    const handleDisconnect = async () => {
        if (!window.confirm(
            'Disconnect demat account?')) {
            return;
        }
        try {
            const currentUser =
                user || getCurrentUser();
            if (currentUser?.userId) {
                await api.post(
                    `/api/angelone/auth/disconnect`
                    + `/${currentUser.userId}`
                );
            }
        } catch (e) {
            console.log(
                'Disconnect API error:', e);
        }
        clearAngelOneToken();
        setJwtToken(null);
        setIsConnected(false);
        setPortfolioData(null);
        setPnlData(null);
        setOrderData(null);
        setTradeData(null);
        setSuccess('Demat account disconnected');
    };

    // ==========================================
    // HANDLE TAB CHANGE
    // ==========================================

    const handleTabChange = async (tab) => {
        setActiveTab(tab);
        if ((tab === 'orders'
            || tab === 'trades')
            && !orderData) {
            await fetchOrderData();
        }
    };

    // ==========================================
    // RENDER — LOADING
    // ==========================================

    if (loading && !isConnected
            && !showLinkForm) {
        return (
            <LoadingSpinner
                message="Checking connection..."
            />
        );
    }

    // ==========================================
    // RENDER — LINK FORM
    // ==========================================

    const renderLinkForm = () => (
        <div className="card" style={{
            maxWidth: '500px',
            margin: '0 auto',
            border:
                '2px solid var(--primary-light)'
        }}>
            <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '1.5rem'
            }}>
                <div>
                    <h3 style={{
                        fontSize:
                            'var(--font-size-lg)',
                        fontWeight: '700'
                    }}>
                        🏦 Link Demat Account
                    </h3>
                    <p style={{
                        fontSize: '0.8rem',
                        color: 'var(--gray-400)',
                        marginTop: '4px'
                    }}>
                        Connect Angel One SmartAPI
                    </p>
                </div>
                <button
                    onClick={() =>
                        setShowLinkForm(false)}
                    style={{
                        background: 'none',
                        border: 'none',
                        cursor: 'pointer',
                        color: 'var(--gray-400)'
                    }}
                >
                    <FiX size={20} />
                </button>
            </div>

            {error && (
                <AlertMessage
                    type="error"
                    message={error}
                    onClose={() => setError('')}
                />
            )}

            {/* Dev-only userId debug badge */}
            {process.env.NODE_ENV ===
                'development' && (
                <div style={{
                    fontSize: '0.7rem',
                    color: 'var(--gray-400)',
                    marginBottom: '8px',
                    padding: '4px 8px',
                    backgroundColor:
                        'var(--gray-50)',
                    borderRadius: '4px'
                }}>
                    Debug — userId:{' '}
                    {user?.userId
                        || '❌ NULL — login issue!'}
                </div>
            )}

            <form onSubmit={handleLogin}>

                {/* Client ID */}
                <div className="form-group">
                    <label
                        className="form-label">
                        Client ID
                    </label>
                    <input
                        type="text"
                        name="clientId"
                        className="form-input"
                        placeholder="A123456"
                        value={formData.clientId}
                        onChange={handleChange}
                        disabled={loading}
                    />
                    <p style={{
                        fontSize: '0.75rem',
                        color: 'var(--gray-400)',
                        marginTop: '4px'
                    }}>
                        Your Angel One login ID
                    </p>
                </div>

                {/* Password */}
                <div className="form-group">
                    <label
                        className="form-label">
                        Password
                    </label>
                    <div style={{
                        position: 'relative'
                    }}>
                        <input
                            type={showPassword
                                ? 'text'
                                : 'password'}
                            name="password"
                            className="form-input"
                            placeholder="Angel One password"
                            value={
                                formData.password}
                            onChange={handleChange}
                            disabled={loading}
                            style={{
                                paddingRight: '40px'
                            }}
                        />
                        <button
                            type="button"
                            onClick={() =>
                                setShowPassword(
                                    !showPassword)}
                            style={{
                                position: 'absolute',
                                right: '10px',
                                top: '50%',
                                transform:
                                    'translateY(-50%)',
                                background: 'none',
                                border: 'none',
                                cursor: 'pointer',
                                color:
                                    'var(--gray-400)'
                            }}
                        >
                            {showPassword
                                ? <FiEyeOff
                                    size={16} />
                                : <FiEye
                                    size={16} />}
                        </button>
                    </div>
                </div>

                {/* API Key */}
                <div className="form-group">
                    <label
                        className="form-label">
                        API Key
                    </label>
                    <input
                        type="text"
                        name="apiKey"
                        className="form-input"
                        placeholder="X8PKX0xJ"
                        value={formData.apiKey}
                        onChange={handleChange}
                        disabled={loading}
                    />
                    <p style={{
                        fontSize: '0.75rem',
                        color: 'var(--gray-400)',
                        marginTop: '4px'
                    }}>
                        From SmartAPI dashboard
                    </p>
                </div>

                {/* TOTP Secret */}
                <div className="form-group">
                    <label
                        className="form-label">
                        TOTP Secret Key
                    </label>
                    <div style={{
                        position: 'relative'
                    }}>
                        <input
                            type={showTOTP
                                ? 'text'
                                : 'password'}
                            name="totpSecret"
                            className="form-input"
                            placeholder="32-char TOTP secret"
                            value={
                                formData.totpSecret}
                            onChange={handleChange}
                            disabled={loading}
                            style={{
                                paddingRight: '40px'
                            }}
                        />
                        <button
                            type="button"
                            onClick={() =>
                                setShowTOTP(
                                    !showTOTP)}
                            style={{
                                position: 'absolute',
                                right: '10px',
                                top: '50%',
                                transform:
                                    'translateY(-50%)',
                                background: 'none',
                                border: 'none',
                                cursor: 'pointer',
                                color:
                                    'var(--gray-400)'
                            }}
                        >
                            {showTOTP
                                ? <FiEyeOff
                                    size={16} />
                                : <FiEye
                                    size={16} />}
                        </button>
                    </div>
                    <p style={{
                        fontSize: '0.75rem',
                        color: 'var(--gray-400)',
                        marginTop: '4px'
                    }}>
                        From Enable TOTP page
                        on SmartAPI
                    </p>
                </div>

                {/* TOTP Timer */}
                <div style={{
                    padding: '10px 14px',
                    backgroundColor:
                        totpTimer <= 10
                            ? 'var(--danger-bg)'
                            : 'var(--info-bg)',
                    borderRadius:
                        'var(--radius-md)',
                    marginBottom: '1rem',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    fontSize: '0.8rem',
                    color: totpTimer <= 10
                        ? 'var(--danger)'
                        : 'var(--info)'
                }}>
                    <FiAlertCircle size={14} />
                    TOTP refreshes in{' '}
                    <strong>{totpTimer}s</strong>
                    {totpTimer <= 10 && (
                        <span>
                            — Submit quickly!
                        </span>
                    )}
                </div>

                {/* Security Notice */}
                <div style={{
                    padding: '10px 14px',
                    backgroundColor:
                        'var(--warning-bg)',
                    borderRadius:
                        'var(--radius-md)',
                    marginBottom: '1rem',
                    fontSize: '0.75rem',
                    color: '#92400e'
                }}>
                    🔒 Credentials are used only
                    for API authentication and
                    stored securely in your
                    account.
                </div>

                {/* Buttons */}
                <div style={{
                    display: 'flex',
                    gap: '12px'
                }}>
                    <button
                        type="button"
                        className="btn btn-secondary"
                        onClick={() =>
                            setShowLinkForm(false)}
                        disabled={loading}
                        style={{ flex: 1 }}
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        className="btn btn-primary"
                        disabled={loading}
                        style={{ flex: 2 }}
                    >
                        {loading ? (
                            <>
                                <div style={{
                                    width: '16px',
                                    height: '16px',
                                    border:
                                        '2px solid '
                                        + 'rgba(255,255,255,0.3)',
                                    borderTopColor:
                                        'white',
                                    borderRadius:
                                        '50%',
                                    animation:
                                        'spin 0.8s '
                                        + 'linear '
                                        + 'infinite'
                                }} />
                                Connecting...
                            </>
                        ) : (
                            <>
                                <FiLink size={16} />
                                Connect Account
                            </>
                        )}
                    </button>
                </div>
            </form>
        </div>
    );

    // ==========================================
    // RENDER — NOT CONNECTED
    // ==========================================

    if (!isConnected && !showLinkForm) {
        return (
            <div >
                <div style={{
                    marginBottom: '2rem'
                }}>
                    <h2 style={{
                        fontSize:
                            'var(--font-size-2xl)',
                        fontWeight: '700'
                    }}>
                        Demat Portfolio
                    </h2>
                    <p style={{
                        color: 'var(--gray-500)',
                        fontSize:
                            'var(--font-size-sm)',
                        marginTop: '4px'
                    }}>
                        Connect your Angel One
                        demat account
                    </p>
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
                        onClose={() =>
                            setError('')}
                    />
                )}

                <div className="card" style={{
                    textAlign: 'center',
                    padding: '3rem'
                }}>
                    <div style={{
                        width: '80px',
                        height: '80px',
                        margin: '0 auto 1.5rem',
                        borderRadius: '50%',
                        backgroundColor:
                            'var(--primary-bg)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '2.5rem'
                    }}>
                        🏦
                    </div>

                    <h3 style={{
                        fontSize:
                            'var(--font-size-xl)',
                        fontWeight: '700',
                        marginBottom: '8px'
                    }}>
                        Link Your Demat Account
                    </h3>

                    <p style={{
                        color: 'var(--gray-500)',
                        maxWidth: '400px',
                        margin: '0 auto 2rem'
                    }}>
                        Connect Angel One to see
                        live portfolio, P&L,
                        orders and track goal
                        progress via investments.
                    </p>

                    {/* Features Grid */}
                    <div style={{
                        display: 'grid',
                        gridTemplateColumns:
                            'repeat(3, 1fr)',
                        gap: '1rem',
                        maxWidth: '600px',
                        margin: '0 auto 2rem'
                    }}>
                        {[
                            {
                                icon: '📊',
                                title:
                                    'Live Holdings',
                                desc:
                                    'Real-time portfolio'
                            },
                            {
                                icon: '💰',
                                title:
                                    'P&L Tracking',
                                desc:
                                    'Profit & loss'
                            },
                            {
                                icon: '📋',
                                title:
                                    'Order History',
                                desc: 'All trades'
                            },
                            {
                                icon: '🎯',
                                title:
                                    'Goal Progress',
                                desc:
                                    'Via portfolio'
                            },
                            {
                                icon: '📈',
                                title:
                                    'Market Data',
                                desc: 'Live quotes'
                            },
                            {
                                icon: '🔒',
                                title: 'Secure',
                                desc:
                                    'Saved to account'
                            }
                        ].map((f) => (
                            <div
                                key={f.title}
                                style={{
                                    padding: '12px',
                                    backgroundColor:
                                        'var(--gray-50)',
                                    borderRadius:
                                        'var(--radius-lg)',
                                    textAlign:
                                        'center'
                                }}
                            >
                                <div style={{
                                    fontSize:
                                        '1.5rem',
                                    marginBottom:
                                        '4px'
                                }}>
                                    {f.icon}
                                </div>
                                <p style={{
                                    fontSize:
                                        '0.8rem',
                                    fontWeight:
                                        '600',
                                    color:
                                        'var(--gray-700)'
                                }}>
                                    {f.title}
                                </p>
                                <p style={{
                                    fontSize:
                                        '0.7rem',
                                    color:
                                        'var(--gray-400)'
                                }}>
                                    {f.desc}
                                </p>
                            </div>
                        ))}
                    </div>

                    <button
                        className="btn btn-primary btn-lg"
                        onClick={() =>
                            setShowLinkForm(true)}
                    >
                        <FiLink size={18} />
                        Connect Angel One Account
                    </button>
                </div>
            </div>
        );
    }

    // ==========================================
    // RENDER — SHOW LINK FORM
    // ==========================================

    if (showLinkForm) {
        return (
            <div>
                <div style={{
                    marginBottom: '2rem'
                }}>
                    <h2 style={{
                        fontSize:
                            'var(--font-size-2xl)',
                        fontWeight: '700'
                    }}>
                        Link Demat Account
                    </h2>
                </div>
                {renderLinkForm()}
            </div>
        );
    }

    // ==========================================
    // RENDER — CONNECTED PORTFOLIO
    // ==========================================

    const holdings =
        portfolioData?.holdings?.holdings
        || [];
    const positions =
        portfolioData?.positions?.positions
        || [];
    const funds = portfolioData?.funds || {};

    return (
        <div>
            {/* Header */}
            <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '2rem'
            }}>
                <div>
                    <h2 style={{
                        fontSize:
                            'var(--font-size-2xl)',
                        fontWeight: '700'
                    }}>
                        Demat Portfolio
                    </h2>
                    <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        marginTop: '4px'
                    }}>
                        <div style={{
                            width: '8px',
                            height: '8px',
                            borderRadius: '50%',
                            backgroundColor:
                                '#10b981',
                            animation:
                                'pulse 2s infinite'
                        }} />
                        <span style={{
                            color:
                                'var(--success)',
                            fontSize: '0.8rem',
                            fontWeight: '600'
                        }}>
                            Live — Angel One
                        </span>
                    </div>
                </div>
                <div style={{
                    display: 'flex',
                    gap: '8px'
                }}>
                    <button
                        className="btn btn-outline"
                        onClick={() =>
                            fetchAllPortfolioData(
                                jwtToken)}
                        disabled={loading}
                    >
                        <FiRefreshCw size={16} />
                        Refresh
                    </button>
                    <button
                        className="btn btn-danger"
                        style={{
                            fontSize: '0.8rem',
                            padding: '8px 14px'
                        }}
                        onClick={handleDisconnect}
                    >
                        Disconnect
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

            {loading ? (
                <LoadingSpinner
                    message="Loading portfolio..."
                />
            ) : (
                <div>
                    {/* Summary Cards */}
                    <div className="grid-4"
                        style={{
                            marginBottom: '2rem'
                        }}>
                        {[
                            {
                                label:
                                    'Total Invested',
                                value:
                                    formatCurrency(
                                    portfolioData
                                        ?.totalInvested
                                    || 0),
                                icon: '💰',
                                color:
                                    'var(--primary)',
                                bg:
                                    'var(--primary-bg)'
                            },
                            {
                                label:
                                    'Current Value',
                                value:
                                    formatCurrency(
                                    portfolioData
                                        ?.currentValue
                                    || 0),
                                icon: '📊',
                                color:
                                    'var(--info)',
                                bg: 'var(--info-bg)'
                            },
                            {
                                label: 'Total P&L',
                                value: formatPnL(
                                    portfolioData
                                        ?.totalPnl
                                    || 0),
                                icon: (portfolioData
                                    ?.totalPnl
                                    || 0) >= 0
                                    ? '📈' : '📉',
                                color: getPnLColor(
                                    portfolioData
                                        ?.totalPnl
                                    || 0),
                                bg: getPnLBackground(
                                    portfolioData
                                        ?.totalPnl
                                    || 0)
                            },
                            {
                                label:
                                    'Available Cash',
                                value:
                                    formatCurrency(
                                    funds
                                        .availableCash
                                    || 0),
                                icon: '🏦',
                                color:
                                    'var(--success)',
                                bg:
                                    'var(--success-bg)'
                            }
                        ].map((stat) => (
                            <div
                                key={stat.label}
                                className="card"
                                style={{
                                    borderLeft:
                                        `4px solid ${stat.color}`
                                }}
                            >
                                <div style={{
                                    display: 'flex',
                                    alignItems:
                                        'center',
                                    gap: '12px'
                                }}>
                                    <div style={{
                                        width: '44px',
                                        height:
                                            '44px',
                                        borderRadius:
                                            'var(--radius-md)',
                                        backgroundColor:
                                            stat.bg,
                                        display:
                                            'flex',
                                        alignItems:
                                            'center',
                                        justifyContent:
                                            'center',
                                        fontSize:
                                            '1.3rem'
                                    }}>
                                        {stat.icon}
                                    </div>
                                    <div>
                                        <p style={{
                                            fontSize:
                                                '0.75rem',
                                            color:
                                                'var(--gray-500)'
                                        }}>
                                            {stat
                                                .label}
                                        </p>
                                        <p style={{
                                            fontSize:
                                                '1.1rem',
                                            fontWeight:
                                                '700',
                                            color:
                                                stat
                                                .color
                                        }}>
                                            {stat
                                                .value}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* P&L Gainers/Losers */}
                    {pnlData && (
                        <div className="grid-2"
                            style={{
                                marginBottom:
                                    '2rem'
                            }}>
                            <div className="card">
                                <h3 style={{
                                    fontSize:
                                        'var(--font-size-lg)',
                                    fontWeight:
                                        '600',
                                    marginBottom:
                                        '1rem',
                                    color:
                                        'var(--success)'
                                }}>
                                    🚀 Top Gainers
                                </h3>
                                {(pnlData
                                    .topGainers
                                    || []).length
                                    > 0 ? (
                                    (pnlData
                                        .topGainers
                                        || [])
                                    .map((s, i) => (
                                        <StockRow
                                            key={i}
                                            stock={s}
                                            isGainer={
                                                true}
                                        />
                                    ))
                                ) : (
                                    <p style={{
                                        color:
                                            'var(--gray-400)',
                                        fontSize:
                                            '0.85rem',
                                        textAlign:
                                            'center',
                                        padding:
                                            '1rem'
                                    }}>
                                        No gainers
                                    </p>
                                )}
                            </div>

                            <div className="card">
                                <h3 style={{
                                    fontSize:
                                        'var(--font-size-lg)',
                                    fontWeight:
                                        '600',
                                    marginBottom:
                                        '1rem',
                                    color:
                                        'var(--danger)'
                                }}>
                                    📉 Top Losers
                                </h3>
                                {(pnlData
                                    .topLosers
                                    || []).length
                                    > 0 ? (
                                    (pnlData
                                        .topLosers
                                        || [])
                                    .map((s, i) => (
                                        <StockRow
                                            key={i}
                                            stock={s}
                                            isGainer={
                                                false}
                                        />
                                    ))
                                ) : (
                                    <p style={{
                                        color:
                                            'var(--gray-400)',
                                        fontSize:
                                            '0.85rem',
                                        textAlign:
                                            'center',
                                        padding:
                                            '1rem'
                                    }}>
                                        No losers
                                    </p>
                                )}
                            </div>
                        </div>
                    )}

                    {/* Tabs */}
                    <div className="card">
                        {/* Tab Buttons */}
                        <div style={{
                            display: 'flex',
                            gap: '4px',
                            marginBottom: '1.5rem',
                            backgroundColor:
                                'var(--gray-100)',
                            padding: '4px',
                            borderRadius:
                                'var(--radius-md)',
                            width: 'fit-content'
                        }}>
                            {[
                                {
                                    key: 'holdings',
                                    label:
                                        '📊 Holdings'
                                },
                                {
                                    key: 'positions',
                                    label:
                                        '⚡ Positions'
                                },
                                {
                                    key: 'orders',
                                    label:
                                        '📋 Orders'
                                },
                                {
                                    key: 'trades',
                                    label:
                                        '🔄 Trades'
                                },
                                {
                                    key: 'goals',
                                    label:
                                        '🎯 Goals'
                                }
                            ].map((tab) => (
                                <button
                                    key={tab.key}
                                    onClick={() =>
                                        handleTabChange(
                                            tab.key)}
                                    style={{
                                        padding:
                                            '8px 16px',
                                        borderRadius:
                                            'var(--radius-sm)',
                                        border:
                                            'none',
                                        cursor:
                                            'pointer',
                                        fontSize:
                                            '0.8rem',
                                        fontWeight:
                                            activeTab
                                            === tab.key
                                            ? '600'
                                            : '400',
                                        backgroundColor:
                                            activeTab
                                            === tab.key
                                            ? 'white'
                                            : 'transparent',
                                        color:
                                            activeTab
                                            === tab.key
                                            ? 'var(--primary)'
                                            : 'var(--gray-500)',
                                        boxShadow:
                                            activeTab
                                            === tab.key
                                            ? 'var(--shadow-sm)'
                                            : 'none',
                                        transition:
                                            'var(--transition)'
                                    }}
                                >
                                    {tab.label}
                                </button>
                            ))}
                        </div>

                        {/* Holdings Tab */}
                        {activeTab ===
                            'holdings' && (
                            <div>
                                <div style={{
                                    display: 'flex',
                                    justifyContent:
                                        'space-between',
                                    marginBottom:
                                        '1rem'
                                }}>
                                    <h3 style={{
                                        fontWeight:
                                            '600'
                                    }}>
                                        Holdings
                                        ({holdings
                                            .length})
                                    </h3>
                                    <span style={{
                                        fontSize:
                                            '0.8rem',
                                        color:
                                            'var(--gray-400)'
                                    }}>
                                        Live prices
                                    </span>
                                </div>
                                {holdings.length
                                    > 0 ? (
                                    <div className="table-container">
                                        <table>
                                            <thead>
                                                <tr>
                                                    <th>Stock</th>
                                                    <th>Qty</th>
                                                    <th>Avg Price</th>
                                                    <th>LTP</th>
                                                    <th>Invested</th>
                                                    <th>Current</th>
                                                    <th>P&L</th>
                                                    <th>P&L %</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                            {holdings
                                                .map(
                                                (h, i) => (
                                                <tr key={i}>
                                                    <td>
                                                        <div style={{
                                                            fontWeight:
                                                                '600',
                                                            color:
                                                                'var(--gray-800)'
                                                        }}>
                                                            {h.symbol}
                                                        </div>
                                                        <div style={{
                                                            fontSize:
                                                                '0.7rem',
                                                            color:
                                                                'var(--gray-400)'
                                                        }}>
                                                            {h.exchange}
                                                        </div>
                                                    </td>
                                                    <td>{h.quantity}</td>
                                                    <td>
                                                        {formatCurrency(
                                                            h.averagePrice)}
                                                    </td>
                                                    <td style={{
                                                        fontWeight: '600'
                                                    }}>
                                                        {formatCurrency(
                                                            h.currentPrice)}
                                                    </td>
                                                    <td>
                                                        {formatCurrency(
                                                            h.investedValue)}
                                                    </td>
                                                    <td>
                                                        {formatCurrency(
                                                            h.currentValue)}
                                                    </td>
                                                    <td style={{
                                                        color:
                                                            getPnLColor(
                                                                h.pnl),
                                                        fontWeight: '600'
                                                    }}>
                                                        {formatPnL(h.pnl)}
                                                    </td>
                                                    <td>
                                                        <span style={{
                                                            padding:
                                                                '3px 8px',
                                                            borderRadius:
                                                                'var(--radius-full)',
                                                            backgroundColor:
                                                                getPnLBackground(
                                                                h.pnlPercentage),
                                                            color:
                                                                getPnLColor(
                                                                h.pnlPercentage),
                                                            fontSize:
                                                                '0.75rem',
                                                            fontWeight: '700'
                                                        }}>
                                                            {h.pnlPercentage
                                                                >= 0
                                                                ? '+' : ''}
                                                            {h.pnlPercentage
                                                                ?.toFixed(2)}%
                                                        </span>
                                                    </td>
                                                </tr>
                                            ))}
                                            </tbody>
                                        </table>
                                    </div>
                                ) : (
                                    <div
                                        className="empty-state">
                                        <p>
                                            No holdings
                                            found
                                        </p>
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Positions Tab */}
                        {activeTab ===
                            'positions' && (
                            <div>
                                <h3 style={{
                                    fontWeight:
                                        '600',
                                    marginBottom:
                                        '1rem'
                                }}>
                                    Intraday
                                    Positions
                                    ({positions
                                        .length})
                                </h3>
                                {positions.length
                                    > 0 ? (
                                    <div className="table-container">
                                        <table>
                                            <thead>
                                                <tr>
                                                    <th>Stock</th>
                                                    <th>Buy Qty</th>
                                                    <th>Sell Qty</th>
                                                    <th>Net Qty</th>
                                                    <th>Avg Price</th>
                                                    <th>LTP</th>
                                                    <th>P&L</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                            {positions
                                                .map(
                                                (p, i) => (
                                                <tr key={i}>
                                                    <td style={{
                                                        fontWeight:
                                                            '600'
                                                    }}>
                                                        {p.symbol}
                                                    </td>
                                                    <td>
                                                        {p.buyQuantity}
                                                    </td>
                                                    <td>
                                                        {p.sellQuantity}
                                                    </td>
                                                    <td>
                                                        {p.netQuantity}
                                                    </td>
                                                    <td>
                                                        {formatCurrency(
                                                            p.avgBuyPrice)}
                                                    </td>
                                                    <td>
                                                        {formatCurrency(
                                                            p.ltp)}
                                                    </td>
                                                    <td style={{
                                                        color:
                                                            getPnLColor(
                                                            p.totalPnl),
                                                        fontWeight: '600'
                                                    }}>
                                                        {formatPnL(
                                                            p.totalPnl)}
                                                    </td>
                                                </tr>
                                            ))}
                                            </tbody>
                                        </table>
                                    </div>
                                ) : (
                                    <div
                                        className="empty-state">
                                        <p>
                                            No open
                                            positions
                                        </p>
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Orders Tab */}
                        {activeTab ===
                            'orders' && (
                            <div>
                                <h3 style={{
                                    fontWeight:
                                        '600',
                                    marginBottom:
                                        '1rem'
                                }}>
                                    Order Book
                                    ({orderData
                                        ?.totalOrders
                                    || 0})
                                </h3>
                                {(orderData
                                    ?.allOrders
                                    || []).length
                                    > 0 ? (
                                    <div className="table-container">
                                        <table>
                                            <thead>
                                                <tr>
                                                    <th>Symbol</th>
                                                    <th>Type</th>
                                                    <th>Qty</th>
                                                    <th>Price</th>
                                                    <th>Status</th>
                                                    <th>Time</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                            {(orderData
                                                ?.allOrders
                                                || [])
                                                .map(
                                                (o, i) => (
                                                <tr key={i}>
                                                    <td style={{
                                                        fontWeight:
                                                            '600'
                                                    }}>
                                                        {o.symbol}
                                                    </td>
                                                    <td>
                                                        <span style={{
                                                            padding:
                                                                '3px 8px',
                                                            borderRadius:
                                                                'var(--radius-full)',
                                                            backgroundColor:
                                                                o.isBuy
                                                                ? 'var(--success-bg)'
                                                                : 'var(--danger-bg)',
                                                            color:
                                                                o.isBuy
                                                                ? 'var(--success)'
                                                                : 'var(--danger)',
                                                            fontSize:
                                                                '0.75rem',
                                                            fontWeight:
                                                                '700'
                                                        }}>
                                                            {o.transactionType}
                                                        </span>
                                                    </td>
                                                    <td>{o.quantity}</td>
                                                    <td>
                                                        {formatCurrency(
                                                            o.price)}
                                                    </td>
                                                    <td>
                                                        <span style={{
                                                            fontSize:
                                                                '0.75rem',
                                                            fontWeight:
                                                                '600',
                                                            color:
                                                                o.status
                                                                ?.toLowerCase()
                                                                === 'complete'
                                                                ? 'var(--success)'
                                                                : o.status
                                                                ?.toLowerCase()
                                                                === 'rejected'
                                                                ? 'var(--danger)'
                                                                : 'var(--warning)'
                                                        }}>
                                                            {o.status
                                                                ?.toUpperCase()}
                                                        </span>
                                                    </td>
                                                    <td style={{
                                                        fontSize:
                                                            '0.8rem',
                                                        color:
                                                            'var(--gray-400)'
                                                    }}>
                                                        {o.orderTime}
                                                    </td>
                                                </tr>
                                            ))}
                                            </tbody>
                                        </table>
                                    </div>
                                ) : (
                                    <div
                                        className="empty-state">
                                        <p>
                                            No orders
                                            today
                                        </p>
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Trades Tab */}
                        {activeTab ===
                            'trades' && (
                            <div>
                                <div style={{
                                    display: 'flex',
                                    justifyContent:
                                        'space-between',
                                    marginBottom:
                                        '1rem'
                                }}>
                                    <h3 style={{
                                        fontWeight:
                                            '600'
                                    }}>
                                        Trade Book
                                        ({tradeData
                                            ?.totalTrades
                                        || 0})
                                    </h3>
                                    {tradeData && (
                                        <span style={{
                                            fontSize:
                                                '0.8rem',
                                            color:
                                                'var(--gray-500)'
                                        }}>
                                            Realized
                                            P&L:{' '}
                                            <strong style={{
                                                color:
                                                    getPnLColor(
                                                    tradeData
                                                    .realizedPnl)
                                            }}>
                                                {formatPnL(
                                                    tradeData
                                                    .realizedPnl
                                                    || 0)}
                                            </strong>
                                        </span>
                                    )}
                                </div>
                                {(tradeData
                                    ?.trades
                                    || []).length
                                    > 0 ? (
                                    <div className="table-container">
                                        <table>
                                            <thead>
                                                <tr>
                                                    <th>Symbol</th>
                                                    <th>Type</th>
                                                    <th>Qty</th>
                                                    <th>Price</th>
                                                    <th>Value</th>
                                                    <th>Time</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                            {(tradeData
                                                ?.trades
                                                || [])
                                                .map(
                                                (t, i) => (
                                                <tr key={i}>
                                                    <td style={{
                                                        fontWeight:
                                                            '600'
                                                    }}>
                                                        {t.symbol}
                                                    </td>
                                                    <td>
                                                        <span style={{
                                                            padding:
                                                                '3px 8px',
                                                            borderRadius:
                                                                'var(--radius-full)',
                                                            backgroundColor:
                                                                t.isBuy
                                                                ? 'var(--success-bg)'
                                                                : 'var(--danger-bg)',
                                                            color:
                                                                t.isBuy
                                                                ? 'var(--success)'
                                                                : 'var(--danger)',
                                                            fontSize:
                                                                '0.75rem',
                                                            fontWeight:
                                                                '700'
                                                        }}>
                                                            {t.transactionType}
                                                        </span>
                                                    </td>
                                                    <td>{t.quantity}</td>
                                                    <td>
                                                        {formatCurrency(
                                                            t.tradePrice)}
                                                    </td>
                                                    <td>
                                                        {formatCurrency(
                                                            t.tradeValue)}
                                                    </td>
                                                    <td style={{
                                                        fontSize:
                                                            '0.8rem',
                                                        color:
                                                            'var(--gray-400)'
                                                    }}>
                                                        {t.tradeTime}
                                                    </td>
                                                </tr>
                                            ))}
                                            </tbody>
                                        </table>
                                    </div>
                                ) : (
                                    <div
                                        className="empty-state">
                                        <p>
                                            No trades
                                            today
                                        </p>
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Goals Tab */}
                        {activeTab ===
                            'goals' && (
                            <div>
                                <h3 style={{
                                    fontWeight:
                                        '600',
                                    marginBottom:
                                        '1rem'
                                }}>
                                    Goal Progress
                                    via Portfolio
                                </h3>
                                {goals.length
                                    > 0 ? (
                                    <div style={{
                                        display:
                                            'flex',
                                        flexDirection:
                                            'column',
                                        gap: '1rem'
                                    }}>
                                        {goals.map(
                                        (goal) => {
                                            const pVal =
                                                portfolioData
                                                    ?.currentValue
                                                || 0;
                                            const tot =
                                                (goal
                                                .progress
                                                || 0)
                                                + pVal;
                                            const pct =
                                                Math
                                                .min(
                                                tot
                                                / goal
                                                .targetAmount
                                                * 100,
                                                100)
                                                .toFixed(
                                                1);
                                            return (
                                                <div
                                                    key={
                                                        goal
                                                        .id}
                                                    style={{
                                                        padding:
                                                            '1rem',
                                                        backgroundColor:
                                                            'var(--gray-50)',
                                                        borderRadius:
                                                            'var(--radius-lg)',
                                                        border:
                                                            '1px solid var(--gray-200)'
                                                    }}
                                                >
                                                    <div style={{
                                                        display:
                                                            'flex',
                                                        justifyContent:
                                                            'space-between',
                                                        marginBottom:
                                                            '8px'
                                                    }}>
                                                        <span style={{
                                                            fontWeight:
                                                                '600',
                                                            color:
                                                                'var(--gray-800)'
                                                        }}>
                                                            {goal
                                                                .goalName}
                                                        </span>
                                                        <span style={{
                                                            fontWeight:
                                                                '700',
                                                            color:
                                                                'var(--primary)'
                                                        }}>
                                                            {pct}%
                                                        </span>
                                                    </div>
                                                    <div style={{
                                                        height:
                                                            '8px',
                                                        backgroundColor:
                                                            'var(--gray-200)',
                                                        borderRadius:
                                                            'var(--radius-full)',
                                                        overflow:
                                                            'hidden',
                                                        marginBottom:
                                                            '8px'
                                                    }}>
                                                        <div style={{
                                                            height:
                                                                '100%',
                                                            width:
                                                                `${pct}%`,
                                                            backgroundColor:
                                                                'var(--primary)',
                                                            borderRadius:
                                                                'var(--radius-full)'
                                                        }} />
                                                    </div>
                                                    <div style={{
                                                        display:
                                                            'grid',
                                                        gridTemplateColumns:
                                                            'repeat(3, 1fr)',
                                                        gap:
                                                            '8px',
                                                        fontSize:
                                                            '0.75rem'
                                                    }}>
                                                        {[
                                                            {
                                                                label:
                                                                    'Target',
                                                                value:
                                                                    formatCurrency(
                                                                    goal
                                                                    .targetAmount)
                                                            },
                                                            {
                                                                label:
                                                                    'Savings',
                                                                value:
                                                                    formatCurrency(
                                                                    goal
                                                                    .progress)
                                                            },
                                                            {
                                                                label:
                                                                    'Portfolio',
                                                                value:
                                                                    formatCurrency(
                                                                    pVal)
                                                            }
                                                        ].map(
                                                        (s) => (
                                                            <div
                                                                key={
                                                                    s.label}
                                                                style={{
                                                                    textAlign:
                                                                        'center'
                                                                }}
                                                            >
                                                                <p style={{
                                                                    color:
                                                                        'var(--gray-400)'
                                                                }}>
                                                                    {s.label}
                                                                </p>
                                                                <p style={{
                                                                    fontWeight:
                                                                        '600',
                                                                    color:
                                                                        'var(--gray-700)'
                                                                }}>
                                                                    {s.value}
                                                                </p>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                ) : (
                                    <div
                                        className="empty-state">
                                        <p>
                                            No active
                                            goals
                                        </p>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

// ==========================================
// STOCK ROW COMPONENT
// ==========================================

const StockRow = ({ stock, isGainer }) => (
    <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '10px 0',
        borderBottom:
            '1px solid var(--gray-100)'
    }}>
        <div>
            <p style={{
                fontWeight: '600',
                fontSize: '0.9rem',
                color: 'var(--gray-800)'
            }}>
                {stock.symbol}
            </p>
            <p style={{
                fontSize: '0.75rem',
                color: 'var(--gray-400)'
            }}>
                {stock.quantity} shares
            </p>
        </div>
        <div style={{ textAlign: 'right' }}>
            <p style={{
                fontWeight: '700',
                color: isGainer
                    ? 'var(--success)'
                    : 'var(--danger)',
                fontSize: '0.9rem'
            }}>
                {stock.pnlPercentage >= 0
                    ? '+' : ''}
                {stock.pnlPercentage
                    ?.toFixed(2)}%
            </p>
            <p style={{
                fontSize: '0.75rem',
                color: isGainer
                    ? 'var(--success)'
                    : 'var(--danger)'
            }}>
                {formatCurrency(stock.pnl)}
            </p>
        </div>
    </div>
);

export default DematPortfolioPage;