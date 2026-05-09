// ==========================================
// Expense Page
// Intelligent Financial Planning System
// ==========================================

import React, { useState, useEffect } from 'react';
import {
    FiPlus,
    FiTrash2,
    FiFilter,
    FiCreditCard,
    FiCalendar,
    FiTag,
    FiX
} from 'react-icons/fi';
import {
    addExpense,
    getExpensesByUser,
    deleteExpense,
    EXPENSE_CATEGORIES
} from '../services/expenseService';
import { getCurrentUser } from
    '../services/authService';
import { formatCurrency } from
    '../services/analyticsService';
import AlertMessage from
    '../components/AlertMessage';
import LoadingSpinner from
    '../components/LoadingSpinner';
import ExpensePieChart from
    '../charts/ExpensePieChart';

const ExpensePage = () => {

    const user = getCurrentUser();

    // ==========================================
    // STATE
    // ==========================================

    const [expenseList, setExpenseList] =
        useState([]);
    const [filteredList, setFilteredList] =
        useState([]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] =
        useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [showForm, setShowForm] = useState(false);
    const [filterCategory, setFilterCategory] =
        useState('All');
    const [totalExpenses, setTotalExpenses] =
        useState(0);
    const [currentMonthExpenses,
        setCurrentMonthExpenses] = useState(0);
    const [categoryData, setCategoryData] =
        useState([]);

    const [formData, setFormData] = useState({
        amount: '',
        category: 'Food',
        date: new Date().toISOString()
            .split('T')[0],
        description: ''
    });

    // ==========================================
    // FETCH EXPENSES
    // ==========================================

    useEffect(() => {
        if (user?.userId) {
            fetchExpenses();
        }
    }, []);

    useEffect(() => {
        filterExpenses();
    }, [expenseList, filterCategory]);

    const fetchExpenses = async () => {
        setLoading(true);
        try {
            const data = await getExpensesByUser(
                user.userId);
            const list = data.expenseList || [];
            setExpenseList(list);
            setTotalExpenses(
                data.totalExpenses || 0);
            setCurrentMonthExpenses(
                data.currentMonthExpenses || 0);

            // Build chart data
            const catMap =
                data.expensesByCategory || {};
            setCategoryData(
                Object.entries(catMap).map(
                    ([name, value]) => ({
                        name, value
                    })
                )
            );
        } catch (err) {
            setError(
                'Failed to load expense data');
        } finally {
            setLoading(false);
        }
    };

    // ==========================================
    // FILTER EXPENSES
    // ==========================================

    const filterExpenses = () => {
        if (filterCategory === 'All') {
            setFilteredList(expenseList);
        } else {
            setFilteredList(expenseList.filter(
                e => e.category === filterCategory
            ));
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

        if (!formData.amount ||
            parseFloat(formData.amount) <= 0) {
            setError(
                'Please enter a valid amount');
            return;
        }

        setSubmitting(true);
        try {
            await addExpense({
                ...formData,
                userId: user.userId
            });
            setSuccess(
                'Expense added successfully!');
            setFormData({
                amount: '',
                category: 'Food',
                date: new Date().toISOString()
                    .split('T')[0],
                description: ''
            });
            setShowForm(false);
            fetchExpenses();
        } catch (err) {
            setError(err.message);
        } finally {
            setSubmitting(false);
        }
    };

    // ==========================================
    // HANDLE DELETE
    // ==========================================

    const handleDelete = async (expenseId) => {
        if (!window.confirm(
            'Delete this expense?')) return;

        try {
            await deleteExpense(expenseId);
            setSuccess(
                'Expense deleted successfully!');
            fetchExpenses();
        } catch (err) {
            setError(err.message);
        }
    };

    // ==========================================
    // LOADING
    // ==========================================

    if (loading) {
        return (
            <LoadingSpinner
                message="Loading expenses..."
            />
        );
    }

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
                        Expense Tracker
                    </h2>
                    <p style={{
                        color: 'var(--gray-500)',
                        fontSize:
                            'var(--font-size-sm)',
                        marginTop: '4px'
                    }}>
                        Monitor and manage your
                        spending
                    </p>
                </div>
                <button
                    className="btn btn-primary"
                    onClick={() =>
                        setShowForm(!showForm)}
                >
                    <FiPlus size={16} />
                    Add Expense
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
            <div className="grid-3"
                style={{ marginBottom: '2rem' }}>

                <div className="card" style={{
                    borderLeft:
                        '4px solid var(--danger)'
                }}>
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
                                'var(--danger-bg)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                        }}>
                            <FiCreditCard
                                size={20}
                                color="var(--danger)"
                            />
                        </div>
                        <div>
                            <p style={{
                                fontSize: '0.75rem',
                                color:
                                    'var(--gray-500)'
                            }}>
                                Total Expenses
                            </p>
                            <p style={{
                                fontSize: '1.3rem',
                                fontWeight: '700',
                                color: 'var(--danger)'
                            }}>
                                {formatCurrency(
                                    totalExpenses)}
                            </p>
                        </div>
                    </div>
                </div>

                <div className="card" style={{
                    borderLeft:
                        '4px solid var(--warning)'
                }}>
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
                                'var(--warning-bg)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                        }}>
                            <FiCalendar
                                size={20}
                                color="var(--warning)"
                            />
                        </div>
                        <div>
                            <p style={{
                                fontSize: '0.75rem',
                                color:
                                    'var(--gray-500)'
                            }}>
                                This Month
                            </p>
                            <p style={{
                                fontSize: '1.3rem',
                                fontWeight: '700',
                                color:
                                    'var(--warning)'
                            }}>
                                {formatCurrency(
                                    currentMonthExpenses)}
                            </p>
                        </div>
                    </div>
                </div>

                <div className="card" style={{
                    borderLeft:
                        '4px solid var(--info)'
                }}>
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
                                'var(--info-bg)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                        }}>
                            <FiTag
                                size={20}
                                color="var(--info)"
                            />
                        </div>
                        <div>
                            <p style={{
                                fontSize: '0.75rem',
                                color:
                                    'var(--gray-500)'
                            }}>
                                Categories
                            </p>
                            <p style={{
                                fontSize: '1.3rem',
                                fontWeight: '700',
                                color: 'var(--info)'
                            }}>
                                {categoryData.length}
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Add Expense Form */}
            {showForm && (
                <div className="card" style={{
                    marginBottom: '2rem',
                    border:
                        '2px solid var(--primary-light)'
                }}>
                    <div className="card-header">
                        <h3 className="card-title">
                            Add New Expense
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
                        <div className="grid-2"
                            style={{
                                marginBottom: '1rem'
                            }}>

                            {/* Amount */}
                            <div className="form-group">
                                <label
                                    className="form-label"
                                >
                                    Amount (₹)
                                </label>
                                <input
                                    type="number"
                                    name="amount"
                                    className="form-input"
                                    placeholder="1000"
                                    value={
                                        formData
                                            .amount}
                                    onChange={
                                        handleChange}
                                    min="0"
                                    step="0.01"
                                    disabled={
                                        submitting}
                                />
                            </div>

                            {/* Category */}
                            <div className="form-group">
                                <label
                                    className="form-label"
                                >
                                    Category
                                </label>
                                <select
                                    name="category"
                                    className="form-select"
                                    value={
                                        formData
                                            .category}
                                    onChange={
                                        handleChange}
                                    disabled={
                                        submitting}
                                >
                                    {EXPENSE_CATEGORIES
                                        .map((c) => (
                                        <option
                                            key={c}
                                            value={c}
                                        >
                                            {c}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {/* Date */}
                            <div className="form-group">
                                <label
                                    className="form-label"
                                >
                                    Date
                                </label>
                                <input
                                    type="date"
                                    name="date"
                                    className="form-input"
                                    value={
                                        formData.date}
                                    onChange={
                                        handleChange}
                                    disabled={
                                        submitting}
                                />
                            </div>

                            {/* Description */}
                            <div className="form-group">
                                <label
                                    className="form-label"
                                >
                                    Description
                                    (Optional)
                                </label>
                                <input
                                    type="text"
                                    name="description"
                                    className="form-input"
                                    placeholder=
                                        "e.g. Monthly groceries"
                                    value={
                                        formData
                                            .description}
                                    onChange={
                                        handleChange}
                                    disabled={
                                        submitting}
                                />
                            </div>
                        </div>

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
                                className="btn btn-danger"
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
                                        Saving...
                                    </>
                                ) : (
                                    <>
                                        <FiPlus
                                            size={16}
                                        />
                                        Add Expense
                                    </>
                                )}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* Chart + List */}
            <div className="grid-2"
                style={{ marginBottom: '2rem' }}>

                {/* Pie Chart */}
                <div className="card">
                    <div className="card-header">
                        <h3 className="card-title">
                            By Category
                        </h3>
                    </div>
                    <ExpensePieChart
                        data={categoryData}
                        height={280}
                    />
                </div>

                {/* Category Breakdown */}
                <div className="card">
                    <div className="card-header">
                        <h3 className="card-title">
                            Category Breakdown
                        </h3>
                    </div>
                    <div style={{
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '12px'
                    }}>
                        {categoryData
                            .sort((a, b) =>
                                b.value - a.value)
                            .map((cat) => (
                            <div key={cat.name}>
                                <div style={{
                                    display: 'flex',
                                    justifyContent:
                                        'space-between',
                                    marginBottom:
                                        '6px'
                                }}>
                                    <span style={{
                                        fontSize:
                                            '0.85rem',
                                        fontWeight:
                                            '500',
                                        color:
                                            'var(--gray-700)'
                                    }}>
                                        {cat.name}
                                    </span>
                                    <span style={{
                                        fontSize:
                                            '0.85rem',
                                        fontWeight:
                                            '700',
                                        color:
                                            'var(--danger)'
                                    }}>
                                        {formatCurrency(
                                            cat.value)}
                                    </span>
                                </div>
                                <div className="progress-bar">
                                    <div
                                        className="progress-fill progress-danger"
                                        style={{
                                            width: `${
                                                totalExpenses > 0
                                                    ? (cat.value /
                                                        totalExpenses)
                                                    * 100
                                                    : 0
                                            }%`
                                        }}
                                    />
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Filter + Expense List */}
            <div className="card">
                <div className="card-header">
                    <h3 className="card-title">
                        Expense History
                    </h3>
                    <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px'
                    }}>
                        <FiFilter
                            size={14}
                            color="var(--gray-400)"
                        />
                        <select
                            className="form-select"
                            style={{
                                width: 'auto',
                                padding:
                                    '6px 12px',
                                fontSize:
                                    '0.8rem'
                            }}
                            value={filterCategory}
                            onChange={(e) =>
                                setFilterCategory(
                                    e.target.value)}
                        >
                            <option value="All">
                                All Categories
                            </option>
                            {EXPENSE_CATEGORIES
                                .map((c) => (
                                <option
                                    key={c}
                                    value={c}
                                >
                                    {c}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>

                {filteredList.length > 0 ? (
                    <div className="table-container">
                        <table>
                            <thead>
                                <tr>
                                    <th>#</th>
                                    <th>Category</th>
                                    <th>Description</th>
                                    <th>Amount</th>
                                    <th>Date</th>
                                    <th>Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredList.map(
                                    (expense, idx) => (
                                    <tr
                                        key={expense.id}
                                    >
                                        <td style={{
                                            color:
                                                'var(--gray-400)'
                                        }}>
                                            {idx + 1}
                                        </td>
                                        <td>
                                            <div style={{
                                                display:
                                                    'flex',
                                                alignItems:
                                                    'center',
                                                gap:
                                                    '8px'
                                            }}>
                                                <span style={{
                                                    fontSize:
                                                        '1.2rem'
                                                }}>
                                                    {getCategoryEmoji(
                                                        expense
                                                            .category)}
                                                </span>
                                                <span
                                                    className="badge badge-primary"
                                                >
                                                    {expense
                                                        .category}
                                                </span>
                                            </div>
                                        </td>
                                        <td style={{
                                            color:
                                                'var(--gray-500)',
                                            fontSize:
                                                '0.85rem'
                                        }}>
                                            {expense
                                                .description ||
                                                '—'}
                                        </td>
                                        <td>
                                            <span style={{
                                                fontWeight:
                                                    '700',
                                                color:
                                                    'var(--danger)'
                                            }}>
                                                -{formatCurrency(
                                                    expense
                                                        .amount)}
                                            </span>
                                        </td>
                                        <td style={{
                                            color:
                                                'var(--gray-500)',
                                            fontSize:
                                                '0.85rem'
                                        }}>
                                            {expense
                                                .date}
                                        </td>
                                        <td>
                                            <button
                                                onClick={() =>
                                                    handleDelete(
                                                        expense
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
                                                        'var(--radius-md)',
                                                    transition:
                                                        'var(--transition)'
                                                }}
                                            >
                                                <FiTrash2
                                                    size={16}
                                                />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <div className="empty-state">
                        <span style={{
                            fontSize: '3rem',
                            display: 'block',
                            marginBottom: '12px',
                            opacity: 0.4
                        }}>
                            💳
                        </span>
                        <p>No expenses found</p>
                        <button
                            className="btn btn-primary btn-sm"
                            style={{
                                marginTop: '12px'
                            }}
                            onClick={() =>
                                setShowForm(true)}
                        >
                            <FiPlus size={14} />
                            Add First Expense
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

// ==========================================
// HELPER
// ==========================================

const getCategoryEmoji = (category) => {
    const emojis = {
        Food: '🍔',
        Rent: '🏠',
        Transport: '🚗',
        Entertainment: '🎬',
        Shopping: '🛍️',
        Utilities: '💡',
        Healthcare: '🏥',
        Education: '📚',
        Investment: '📈',
        Other: '💰'
    };
    return emojis[category] || '💰';
};

export default ExpensePage;