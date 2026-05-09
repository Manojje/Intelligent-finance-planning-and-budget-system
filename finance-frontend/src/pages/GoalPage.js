// ==========================================
// Goal Page
// Intelligent Financial Planning System
// ==========================================

import React, { useState, useEffect } from 'react';
import {
    FiPlus,
    FiTarget,
    FiTrash2,
    FiEdit2,
    FiX,
    FiCheck,
    FiClock
} from 'react-icons/fi';
import {
    createGoal,
    getGoalsByUser,
    deleteGoal,
    updateGoalProgress,
    calculateGoalMetrics,
    GOAL_TYPES
} from '../services/goalService';
import { getCurrentUser } from
    '../services/authService';
import { formatCurrency } from
    '../services/analyticsService';
import AlertMessage from
    '../components/AlertMessage';
import LoadingSpinner from
    '../components/LoadingSpinner';

const GoalPage = () => {

    const user = getCurrentUser();

    // ==========================================
    // STATE
    // ==========================================

    const [goals, setGoals] = useState([]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] =
        useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [showForm, setShowForm] = useState(false);
    const [editingGoal, setEditingGoal] =
        useState(null);
    const [progressInput, setProgressInput] =
        useState({});

    const [formData, setFormData] = useState({
        goalName: '',
        targetAmount: '',
        months: '',
        progress: '0'
    });

    // ==========================================
    // FETCH GOALS
    // ==========================================

    useEffect(() => {
        if (user?.userId) {
            fetchGoals();
        }
    }, []);

    const fetchGoals = async () => {
        setLoading(true);
        try {
            const data = await getGoalsByUser(
                user.userId);
            setGoals(data.goals || []);
        } catch (err) {
            setError('Failed to load goals');
        } finally {
            setLoading(false);
        }
    };

    // ==========================================
    // HANDLE INPUT CHANGE
    // ==========================================

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    // ==========================================
    // HANDLE SUBMIT
    // ==========================================

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (!formData.goalName.trim()) {
            setError('Goal name is required');
            return;
        }
        if (!formData.targetAmount ||
            parseFloat(formData.targetAmount) <= 0) {
            setError(
                'Please enter a valid target amount');
            return;
        }
        if (!formData.months ||
            parseInt(formData.months) <= 0) {
            setError(
                'Please enter valid duration');
            return;
        }

        setSubmitting(true);
        try {
            await createGoal({
                ...formData,
                userId: user.userId
            });
            setSuccess(
                'Goal created successfully!');
            setFormData({
                goalName: '',
                targetAmount: '',
                months: '',
                progress: '0'
            });
            setShowForm(false);
            fetchGoals();
        } catch (err) {
            setError(err.message);
        } finally {
            setSubmitting(false);
        }
    };

    // ==========================================
    // HANDLE DELETE
    // ==========================================

    const handleDelete = async (goalId) => {
        if (!window.confirm(
            'Delete this goal?')) return;
        try {
            await deleteGoal(goalId);
            setSuccess(
                'Goal deleted successfully!');
            fetchGoals();
        } catch (err) {
            setError(err.message);
        }
    };

    // ==========================================
    // HANDLE UPDATE PROGRESS
    // ==========================================

    const handleUpdateProgress = async (
        goalId) => {
        const newProgress =
            parseFloat(progressInput[goalId]);
        if (isNaN(newProgress) ||
            newProgress < 0) {
            setError(
                'Please enter a valid progress amount');
            return;
        }
        try {
            await updateGoalProgress(
                goalId, newProgress);
            setSuccess(
                'Progress updated successfully!');
            setEditingGoal(null);
            fetchGoals();
        } catch (err) {
            setError(err.message);
        }
    };

    // ==========================================
    // GET STATUS STYLE
    // ==========================================

    const getStatusStyle = (status) => {
        switch (status) {
            case 'COMPLETED':
                return {
                    bg: 'var(--success-bg)',
                    color: '#065f46',
                    icon: <FiCheck size={12} />
                };
            case 'CANCELLED':
                return {
                    bg: 'var(--danger-bg)',
                    color: '#991b1b',
                    icon: <FiX size={12} />
                };
            default:
                return {
                    bg: 'var(--info-bg)',
                    color: '#1e40af',
                    icon: <FiClock size={12} />
                };
        }
    };

    // ==========================================
    // LOADING
    // ==========================================

    if (loading) {
        return (
            <LoadingSpinner
                message="Loading goals..."
            />
        );
    }

    // ==========================================
    // STATS
    // ==========================================

    const activeGoals = goals.filter(
        g => g.status === 'IN_PROGRESS');
    const completedGoals = goals.filter(
        g => g.status === 'COMPLETED');
    const totalTarget = goals.reduce(
        (sum, g) => sum + g.targetAmount, 0);
    const totalProgress = goals.reduce(
        (sum, g) => sum + g.progress, 0);

    // ==========================================
    // RENDER
    // ==========================================

    return (
        <div>

            {/* Page Header */}
            <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: '2rem'
            }}>
                <div>
                    <h2 style={{
                        fontSize:
                            'var(--font-size-2xl)',
                        fontWeight: '700'
                    }}>
                        Financial Goals
                    </h2>
                    <p style={{
                        color: 'var(--gray-500)',
                        fontSize:
                            'var(--font-size-sm)',
                        marginTop: '4px'
                    }}>
                        Plan and track your
                        financial goals
                    </p>
                </div>
                <button
                    className="btn btn-primary"
                    onClick={() =>
                        setShowForm(!showForm)}
                >
                    <FiPlus size={16} />
                    New Goal
                </button>
            </div>

            {/* Alerts */}
            {error && (
                <AlertMessage
                    type="error"
                    message={error}
                    onClose={() => setError('')}
                    autoClose
                />
            )}
            {success && (
                <AlertMessage
                    type="success"
                    message={success}
                    onClose={() => setSuccess('')}
                    autoClose
                />
            )}

            {/* Summary Cards */}
            <div className="grid-4"
                style={{ marginBottom: '2rem' }}>

                {[
                    {
                        label: 'Total Goals',
                        value: goals.length,
                        color: 'var(--primary)',
                        bg: 'var(--primary-bg)',
                        icon: '🎯'
                    },
                    {
                        label: 'Active',
                        value: activeGoals.length,
                        color: 'var(--info)',
                        bg: 'var(--info-bg)',
                        icon: '⏳'
                    },
                    {
                        label: 'Completed',
                        value: completedGoals.length,
                        color: 'var(--success)',
                        bg: 'var(--success-bg)',
                        icon: '✅'
                    },
                    {
                        label: 'Total Saved',
                        value: formatCurrency(
                            totalProgress),
                        color: 'var(--warning)',
                        bg: 'var(--warning-bg)',
                        icon: '💰'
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
                            alignItems: 'center',
                            gap: '12px'
                        }}>
                            <div style={{
                                width: '44px',
                                height: '44px',
                                borderRadius:
                                    'var(--radius-md)',
                                backgroundColor:
                                    stat.bg,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent:
                                    'center',
                                fontSize: '1.3rem'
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
                                    {stat.label}
                                </p>
                                <p style={{
                                    fontSize:
                                        '1.3rem',
                                    fontWeight: '700',
                                    color: stat.color
                                }}>
                                    {stat.value}
                                </p>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Create Goal Form */}
            {showForm && (
                <div className="card" style={{
                    marginBottom: '2rem',
                    border:
                        '2px solid var(--primary-light)'
                }}>
                    <div className="card-header">
                        <h3 className="card-title">
                            Create New Goal
                        </h3>
                        <button
                            onClick={() =>
                                setShowForm(false)}
                            style={{
                                background: 'none',
                                border: 'none',
                                cursor: 'pointer',
                                color:
                                    'var(--gray-400)'
                            }}
                        >
                            <FiX size={20} />
                        </button>
                    </div>

                    <form onSubmit={handleSubmit}>
                        <div className="grid-2">

                            {/* Goal Name */}
                            <div className="form-group">
                                <label
                                    className="form-label"
                                >
                                    Goal Name
                                </label>
                                <select
                                    name="goalName"
                                    className="form-select"
                                    value={
                                        formData
                                            .goalName}
                                    onChange={
                                        handleChange}
                                    disabled={
                                        submitting}
                                >
                                    <option value="">
                                        Select goal type
                                    </option>
                                    {GOAL_TYPES.map(
                                        (g) => (
                                        <option
                                            key={g}
                                            value={g}
                                        >
                                            {g}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {/* Target Amount */}
                            <div className="form-group">
                                <label
                                    className="form-label"
                                >
                                    Target Amount (₹)
                                </label>
                                <input
                                    type="number"
                                    name="targetAmount"
                                    className="form-input"
                                    placeholder=
                                        "100000"
                                    value={
                                        formData
                                            .targetAmount}
                                    onChange={
                                        handleChange}
                                    min="0"
                                    disabled={
                                        submitting}
                                />
                            </div>

                            {/* Months */}
                            <div className="form-group">
                                <label
                                    className="form-label"
                                >
                                    Duration (Months)
                                </label>
                                <input
                                    type="number"
                                    name="months"
                                    className="form-input"
                                    placeholder="12"
                                    value={
                                        formData
                                            .months}
                                    onChange={
                                        handleChange}
                                    min="1"
                                    disabled={
                                        submitting}
                                />
                            </div>

                            {/* Initial Progress */}
                            <div className="form-group">
                                <label
                                    className="form-label"
                                >
                                    Current Savings
                                    (₹)
                                </label>
                                <input
                                    type="number"
                                    name="progress"
                                    className="form-input"
                                    placeholder="0"
                                    value={
                                        formData
                                            .progress}
                                    onChange={
                                        handleChange}
                                    min="0"
                                    disabled={
                                        submitting}
                                />
                            </div>
                        </div>

                        {/* Monthly contribution preview */}
                        {formData.targetAmount &&
                            formData.months && (
                            <div style={{
                                padding:
                                    '12px 16px',
                                backgroundColor:
                                    'var(--primary-bg)',
                                borderRadius:
                                    'var(--radius-md)',
                                marginBottom: '1rem',
                                fontSize:
                                    '0.85rem',
                                color:
                                    'var(--primary)'
                            }}>
                                💡 Monthly
                                contribution needed:{' '}
                                <strong>
                                    {formatCurrency(
                                        parseFloat(
                                            formData
                                                .targetAmount
                                        ) /
                                        parseInt(
                                            formData
                                                .months
                                        )
                                    )}
                                </strong>
                                /month for{' '}
                                {formData.months}{' '}
                                months
                            </div>
                        )}

                        <div style={{
                            display: 'flex',
                            gap: '12px',
                            justifyContent:
                                'flex-end'
                        }}>
                            <button
                                type="button"
                                className="btn btn-secondary"
                                onClick={() =>
                                    setShowForm(false)}
                                disabled={submitting}
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                className="btn btn-primary"
                                disabled={submitting}
                            >
                                {submitting ? (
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
                                                'spin 0.8s linear infinite'
                                        }} />
                                        Creating...
                                    </>
                                ) : (
                                    <>
                                        <FiTarget
                                            size={16}
                                        />
                                        Create Goal
                                    </>
                                )}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* Goals Grid */}
            {goals.length > 0 ? (
                <div className="grid-2">
                    {goals.map((goal) => {
                        const metrics =
                            calculateGoalMetrics(
                                goal);
                        const statusStyle =
                            getStatusStyle(
                                goal.status);

                        return (
                            <div
                                key={goal.id}
                                className="card"
                                style={{
                                    border:
                                        goal.status ===
                                        'COMPLETED'
                                            ? '2px solid var(--success)'
                                            : '1px solid var(--gray-100)'
                                }}
                            >
                                {/* Goal Header */}
                                <div style={{
                                    display: 'flex',
                                    justifyContent:
                                        'space-between',
                                    alignItems:
                                        'flex-start',
                                    marginBottom:
                                        '1rem'
                                }}>
                                    <div style={{
                                        display:
                                            'flex',
                                        alignItems:
                                            'center',
                                        gap: '10px'
                                    }}>
                                        <div style={{
                                            width:
                                                '42px',
                                            height:
                                                '42px',
                                            borderRadius:
                                                'var(--radius-md)',
                                            backgroundColor:
                                                'var(--primary-bg)',
                                            display:
                                                'flex',
                                            alignItems:
                                                'center',
                                            justifyContent:
                                                'center',
                                            fontSize:
                                                '1.3rem'
                                        }}>
                                            {getGoalEmoji(
                                                goal
                                                    .goalName)}
                                        </div>
                                        <div>
                                            <h4 style={{
                                                fontSize:
                                                    '1rem',
                                                fontWeight:
                                                    '600',
                                                color:
                                                    'var(--gray-800)'
                                            }}>
                                                {goal
                                                    .goalName}
                                            </h4>
                                            <span style={{
                                                display:
                                                    'inline-flex',
                                                alignItems:
                                                    'center',
                                                gap:
                                                    '4px',
                                                padding:
                                                    '2px 8px',
                                                borderRadius:
                                                    'var(--radius-full)',
                                                backgroundColor:
                                                    statusStyle
                                                        .bg,
                                                color:
                                                    statusStyle
                                                        .color,
                                                fontSize:
                                                    '0.7rem',
                                                fontWeight:
                                                    '600'
                                            }}>
                                                {statusStyle
                                                    .icon}
                                                {goal
                                                    .status
                                                    .replace(
                                                        '_',
                                                        ' '
                                                    )}
                                            </span>
                                        </div>
                                    </div>

                                    {/* Actions */}
                                    <div style={{
                                        display:
                                            'flex',
                                        gap: '4px'
                                    }}>
                                        <button
                                            onClick={() => {
                                                setEditingGoal(
                                                    goal
                                                        .id);
                                                setProgressInput(
                                                    {
                                                        ...progressInput,
                                                        [goal.id]:
                                                            goal
                                                                .progress
                                                    }
                                                );
                                            }}
                                            style={{
                                                background:
                                                    'none',
                                                border:
                                                    'none',
                                                cursor:
                                                    'pointer',
                                                color:
                                                    'var(--primary)',
                                                padding:
                                                    '6px',
                                                borderRadius:
                                                    'var(--radius-md)'
                                            }}
                                            title=
                                                "Update Progress"
                                        >
                                            <FiEdit2
                                                size={
                                                    15}
                                            />
                                        </button>
                                        <button
                                            onClick={() =>
                                                handleDelete(
                                                    goal
                                                        .id)}
                                            style={{
                                                background:
                                                    'none',
                                                border:
                                                    'none',
                                                cursor:
                                                    'pointer',
                                                color:
                                                    'var(--danger)',
                                                padding:
                                                    '6px',
                                                borderRadius:
                                                    'var(--radius-md)'
                                            }}
                                            title=
                                                "Delete Goal"
                                        >
                                            <FiTrash2
                                                size={
                                                    15}
                                            />
                                        </button>
                                    </div>
                                </div>

                                {/* Progress */}
                                <div style={{
                                    marginBottom:
                                        '1rem'
                                }}>
                                    <div style={{
                                        display:
                                            'flex',
                                        justifyContent:
                                            'space-between',
                                        marginBottom:
                                            '6px'
                                    }}>
                                        <span style={{
                                            fontSize:
                                                '0.8rem',
                                            color:
                                                'var(--gray-500)'
                                        }}>
                                            Progress
                                        </span>
                                        <span style={{
                                            fontSize:
                                                '0.85rem',
                                            fontWeight:
                                                '700',
                                            color:
                                                metrics
                                                    .isCompleted
                                                    ? 'var(--success)'
                                                    : 'var(--primary)'
                                        }}>
                                            {metrics
                                                .progressPercent}%
                                        </span>
                                    </div>
                                    <div className="progress-bar"
                                        style={{
                                            height:
                                                '10px'
                                        }}>
                                        <div
                                            className="progress-fill"
                                            style={{
                                                width: `${metrics.progressPercent}%`,
                                                backgroundColor:
                                                    metrics
                                                        .isCompleted
                                                        ? 'var(--success)'
                                                        : 'var(--primary)'
                                            }}
                                        />
                                    </div>
                                </div>

                                {/* Stats Grid */}
                                <div style={{
                                    display: 'grid',
                                    gridTemplateColumns:
                                        '1fr 1fr',
                                    gap: '12px',
                                    marginBottom:
                                        '1rem'
                                }}>
                                    {[
                                        {
                                            label:
                                                'Saved',
                                            value:
                                                formatCurrency(
                                                    goal
                                                        .progress),
                                            color:
                                                'var(--success)'
                                        },
                                        {
                                            label:
                                                'Target',
                                            value:
                                                formatCurrency(
                                                    goal
                                                        .targetAmount),
                                            color:
                                                'var(--primary)'
                                        },
                                        {
                                            label:
                                                'Monthly',
                                            value:
                                                formatCurrency(
                                                    goal
                                                        .monthlyContribution),
                                            color:
                                                'var(--warning)'
                                        },
                                        {
                                            label:
                                                'Remaining',
                                            value:
                                                formatCurrency(
                                                    metrics
                                                        .remaining),
                                            color:
                                                'var(--danger)'
                                        }
                                    ].map((stat) => (
                                        <div
                                            key={
                                                stat
                                                    .label}
                                            style={{
                                                padding:
                                                    '8px',
                                                backgroundColor:
                                                    'var(--gray-50)',
                                                borderRadius:
                                                    'var(--radius-md)'
                                            }}
                                        >
                                            <p style={{
                                                fontSize:
                                                    '0.7rem',
                                                color:
                                                    'var(--gray-400)',
                                                marginBottom:
                                                    '2px'
                                            }}>
                                                {stat
                                                    .label}
                                            </p>
                                            <p style={{
                                                fontSize:
                                                    '0.9rem',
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
                                    ))}
                                </div>

                                {/* Update Progress Input */}
                                {editingGoal ===
                                    goal.id && (
                                    <div style={{
                                        display:
                                            'flex',
                                        gap: '8px',
                                        marginTop:
                                            '8px'
                                    }}>
                                        <input
                                            type=
                                                "number"
                                            className="form-input"
                                            placeholder=
                                                "Enter current savings"
                                            value={
                                                progressInput[
                                                    goal
                                                        .id
                                                ] || ''
                                            }
                                            onChange={
                                                (e) =>
                                                setProgressInput(
                                                    {
                                                        ...progressInput,
                                                        [goal.id]:
                                                            e
                                                                .target
                                                                .value
                                                    }
                                                )
                                            }
                                            min="0"
                                            max={
                                                goal
                                                    .targetAmount}
                                        />
                                        <button
                                            className="btn btn-success btn-sm"
                                            onClick={() =>
                                                handleUpdateProgress(
                                                    goal
                                                        .id)}
                                        >
                                            <FiCheck
                                                size={
                                                    14}
                                            />
                                        </button>
                                        <button
                                            className="btn btn-secondary btn-sm"
                                            onClick={() =>
                                                setEditingGoal(
                                                    null)}
                                        >
                                            <FiX
                                                size={
                                                    14}
                                            />
                                        </button>
                                    </div>
                                )}

                                {/* Duration */}
                                <div style={{
                                    display: 'flex',
                                    alignItems:
                                        'center',
                                    gap: '6px',
                                    marginTop: '8px',
                                    fontSize:
                                        '0.75rem',
                                    color:
                                        'var(--gray-400)'
                                }}>
                                    <FiClock
                                        size={12}
                                    />
                                    {goal.months}{' '}
                                    month plan ·{' '}
                                    {metrics
                                        .monthsRemaining}{' '}
                                    months remaining
                                </div>
                            </div>
                        );
                    })}
                </div>
            ) : (
                <div className="card">
                    <div className="empty-state">
                        <span style={{
                            fontSize: '3rem',
                            display: 'block',
                            marginBottom: '12px',
                            opacity: 0.4
                        }}>
                            🎯
                        </span>
                        <p>No financial goals yet</p>
                        <p style={{
                            fontSize: '0.85rem',
                            color: 'var(--gray-400)',
                            marginTop: '4px'
                        }}>
                            Set a goal to start
                            tracking your savings
                        </p>
                        <button
                            className="btn btn-primary btn-sm"
                            style={{
                                marginTop: '16px'
                            }}
                            onClick={() =>
                                setShowForm(true)}
                        >
                            <FiPlus size={14} />
                            Create First Goal
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

// ==========================================
// HELPER
// ==========================================

const getGoalEmoji = (goalName) => {
    const emojis = {
        'Emergency Fund': '🛡️',
        'House Down Payment': '🏠',
        'Car Purchase': '🚗',
        'Vacation': '✈️',
        'Education': '📚',
        'Wedding': '💍',
        'Retirement': '🌅',
        'Business': '💼',
        'Investment': '📈',
        'Other': '🎯'
    };
    return emojis[goalName] || '🎯';
};

export default GoalPage;