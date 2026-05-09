// ==========================================
// Income Page
// Intelligent Financial Planning System
// With Edit & Delete functionality
// ==========================================

import React, { useState, useEffect } from 'react';
import {
    FiPlus, FiDollarSign, FiCalendar,
    FiTrendingUp, FiX, FiEdit2, FiTrash2,
    FiSave, FiCheck
} from 'react-icons/fi';
import {
    addIncome,
    updateIncome,
    deleteIncome,
    getIncomeByUser
} from '../services/incomeService';
import { getCurrentUser } from '../services/authService';
import { formatCurrency } from '../services/analyticsService';
import AlertMessage from '../components/AlertMessage';
import LoadingSpinner from '../components/LoadingSpinner';


// ==========================================
// INCOME SOURCES
// ==========================================

const INCOME_SOURCES = [
    'Salary', 'Freelance', 'Business',
    'Investment', 'Rental', 'Bonus',
    'Commission', 'Part-time', 'Other'
];

const getSourceEmoji = (source) => {
    const emojis = {
        Salary: '💼', Freelance: '💻',
        Business: '🏢', Investment: '📈',
        Rental: '🏠', Bonus: '🎁',
        Commission: '💹', 'Part-time': '⏰',
        Other: '💰'
    };
    return emojis[source] || '💰';
};

// ==========================================
// INCOME PAGE
// ==========================================

const IncomePage = () => {

    const user = getCurrentUser();

    // ── State ──
    const [incomeList,           setIncomeList]           = useState([]);
    const [loading,              setLoading]              = useState(true);
    const [submitting,           setSubmitting]           = useState(false);
    const [error,                setError]                = useState('');
    const [success,              setSuccess]              = useState('');
    const [showForm,             setShowForm]             = useState(false);
    const [totalIncome,          setTotalIncome]          = useState(0);
    const [currentMonthIncome,   setCurrentMonthIncome]   = useState(0);

    // Edit state
    const [editingId,   setEditingId]   = useState(null);
    const [editForm,    setEditForm]    = useState({});
    const [editLoading, setEditLoading] = useState(false);

    // Delete state
    const [deleteId,      setDeleteId]      = useState(null);
    const [deleteLoading, setDeleteLoading] = useState(false);
    const [showDeleteModal, setShowDeleteModal] = useState(false);

    const [formData, setFormData] = useState({
        amount: '',
        source: 'Salary',
        date: new Date().toISOString().split('T')[0]
    });

    // ==========================================
    // FETCH
    // ==========================================

    useEffect(() => {
        if (user?.userId) fetchIncome();
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const fetchIncome = async () => {
        setLoading(true);
        try {
            const data = await getIncomeByUser(user.userId);
            setIncomeList(data.incomeList || []);
            setTotalIncome(data.totalIncome || 0);
            setCurrentMonthIncome(data.currentMonthIncome || 0);
        } catch (err) {
            setError('Failed to load income data');
        } finally {
            setLoading(false);
        }
    };

    // ==========================================
    // ADD INCOME
    // ==========================================

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        if (!formData.amount || parseFloat(formData.amount) <= 0) {
            setError('Please enter a valid amount');
            return;
        }
        setSubmitting(true);
        try {
            await addIncome({ ...formData, userId: user.userId });
            setSuccess('Income added successfully!');
            setFormData({
                amount: '',
                source: 'Salary',
                date: new Date().toISOString().split('T')[0]
            });
            setShowForm(false);
            fetchIncome();
        } catch (err) {
            setError(err.message);
        } finally {
            setSubmitting(false);
        }
    };

    // ==========================================
    // EDIT INCOME
    // ==========================================

    const startEdit = (income) => {
        setEditingId(income.id);
        setEditForm({
            amount: income.amount,
            source: income.source,
            date:   income.date,
        });
    };

    const cancelEdit = () => {
        setEditingId(null);
        setEditForm({});
    };

    const handleEditSave = async (id) => {
        if (!editForm.amount
                || parseFloat(editForm.amount) <= 0) {
            setError('Please enter a valid amount');
            return;
        }
        setEditLoading(true);
        try {
            await updateIncome(id, {
                userId: user.userId,
                amount: parseFloat(editForm.amount),
                source: editForm.source,
                date:   editForm.date,
            });
            setSuccess('Income updated successfully!');
            setEditingId(null);
            fetchIncome();
        } catch (err) {
            setError(
                err.response?.data?.message
                || 'Failed to update income');
        } finally {
            setEditLoading(false);
        }
    };

    // ==========================================
    // DELETE INCOME
    // ==========================================

    const confirmDelete = (id) => {
        setDeleteId(id);
        setShowDeleteModal(true);
    };

    const handleDelete = async () => {
        if (!deleteId) return;
        setDeleteLoading(true);
        try {
            await deleteIncome(deleteId);
            setSuccess('Income deleted successfully!');
            setShowDeleteModal(false);
            setDeleteId(null);
            fetchIncome();
        } catch (err) {
            setError(
                err.response?.data?.message
                || 'Failed to delete income');
            setShowDeleteModal(false);
        } finally {
            setDeleteLoading(false);
        }
    };

    // ==========================================
    // LOADING
    // ==========================================

    if (loading) {
        return <LoadingSpinner message="Loading income data..." />;
    }

    // ==========================================
    // SHARED INPUT STYLE
    // ==========================================

    const inlineInputStyle = {
        padding: '5px 8px',
        border: '1.5px solid var(--primary)',
        borderRadius: 'var(--radius-md)',
        fontSize: 'var(--font-size-sm)',
        fontFamily: 'var(--font-family)',
        color: 'var(--gray-800)',
        background: 'var(--white)',
        outline: 'none',
        width: '100%',
    };

    // ==========================================
    // RENDER
    // ==========================================

    return (
        <div>

            {/* ── Page Header ── */}
            <div style={{
                display: 'flex', alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: '2rem',
            }}>
                <div>
                    <h2 style={{
                        fontSize: 'var(--font-size-2xl)',
                        fontWeight: '700',
                    }}>
                        Income Tracker
                    </h2>
                    <p style={{
                        color: 'var(--gray-500)',
                        fontSize: 'var(--font-size-sm)',
                        marginTop: '4px',
                    }}>
                        Track all your income sources
                    </p>
                </div>
                <button
                    className="btn btn-primary"
                    onClick={() => setShowForm(!showForm)}
                >
                    <FiPlus size={16} /> Add Income
                </button>
            </div>

            {/* ── Alerts ── */}
            {error && (
                <AlertMessage type="error" message={error}
                    onClose={() => setError('')} autoClose />
            )}
            {success && (
                <AlertMessage type="success" message={success}
                    onClose={() => setSuccess('')} autoClose />
            )}

            {/* ── Summary Cards ── */}
            <div className="grid-3" style={{ marginBottom: '2rem' }}>
                {[
                    {
                        label: 'Total Income',
                        value: formatCurrency(totalIncome),
                        icon: <FiDollarSign size={20} color="var(--success)" />,
                        iconBg: 'var(--success-bg)',
                        color: 'var(--success)',
                        border: 'var(--success)',
                    },
                    {
                        label: 'This Month',
                        value: formatCurrency(currentMonthIncome),
                        icon: <FiCalendar size={20} color="var(--primary)" />,
                        iconBg: 'var(--primary-bg)',
                        color: 'var(--primary)',
                        border: 'var(--primary)',
                    },
                    {
                        label: 'Total Records',
                        value: incomeList.length,
                        icon: <FiTrendingUp size={20} color="var(--warning)" />,
                        iconBg: 'var(--warning-bg)',
                        color: 'var(--warning)',
                        border: 'var(--warning)',
                    },
                ].map(s => (
                    <div key={s.label} className="card" style={{
                        borderLeft: `4px solid ${s.border}`,
                    }}>
                        <div style={{
                            display: 'flex', alignItems: 'center', gap: '12px',
                        }}>
                            <div style={{
                                width: '44px', height: '44px',
                                borderRadius: 'var(--radius-md)',
                                backgroundColor: s.iconBg,
                                display: 'flex', alignItems: 'center',
                                justifyContent: 'center',
                            }}>
                                {s.icon}
                            </div>
                            <div>
                                <p style={{ fontSize: '0.75rem', color: 'var(--gray-500)' }}>
                                    {s.label}
                                </p>
                                <p style={{
                                    fontSize: '1.3rem', fontWeight: '700',
                                    color: s.color,
                                }}>
                                    {s.value}
                                </p>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* ── Add Income Form ── */}
            {showForm && (
                <div className="card" style={{
                    marginBottom: '2rem',
                    border: '2px solid var(--primary-light)',
                }}>
                    <div className="card-header">
                        <h3 className="card-title">Add New Income</h3>
                        <button onClick={() => setShowForm(false)} style={{
                            background: 'none', border: 'none', cursor: 'pointer',
                            color: 'var(--gray-400)',
                        }}>
                            <FiX size={20} />
                        </button>
                    </div>
                    <form onSubmit={handleSubmit}>
                        <div className="grid-3">
                            <div className="form-group">
                                <label className="form-label">Amount (₹)</label>
                                <input
                                    type="number" name="amount"
                                    className="form-input" placeholder="50000"
                                    value={formData.amount}
                                    onChange={e => setFormData({
                                        ...formData, amount: e.target.value
                                    })}
                                    min="0" step="0.01" disabled={submitting}
                                />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Income Source</label>
                                <select name="source" className="form-select"
                                    value={formData.source}
                                    onChange={e => setFormData({
                                        ...formData, source: e.target.value
                                    })}
                                    disabled={submitting}
                                >
                                    {INCOME_SOURCES.map(s => (
                                        <option key={s} value={s}>{s}</option>
                                    ))}
                                </select>
                            </div>
                            <div className="form-group">
                                <label className="form-label">Date</label>
                                <input
                                    type="date" name="date" className="form-input"
                                    value={formData.date}
                                    onChange={e => setFormData({
                                        ...formData, date: e.target.value
                                    })}
                                    disabled={submitting}
                                />
                            </div>
                        </div>
                        <div style={{
                            display: 'flex', gap: '12px', justifyContent: 'flex-end',
                        }}>
                            <button type="button" className="btn btn-secondary"
                                onClick={() => setShowForm(false)} disabled={submitting}>
                                Cancel
                            </button>
                            <button type="submit" className="btn btn-success"
                                disabled={submitting}>
                                {submitting ? (
                                    <><div style={{
                                        width: '16px', height: '16px',
                                        border: '2px solid rgba(255,255,255,0.3)',
                                        borderTopColor: 'white', borderRadius: '50%',
                                        animation: 'spin 0.8s linear infinite',
                                    }} /> Saving...</>
                                ) : (
                                    <><FiPlus size={16} /> Add Income</>
                                )}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* ── Income Table ── */}
            <div className="card">
                <div className="card-header">
                    <h3 className="card-title">Income History</h3>
                    <span className="badge badge-success">
                        {incomeList.length} records
                    </span>
                </div>

                {incomeList.length > 0 ? (
                    <div className="table-container">
                        <table>
                            <thead>
                                <tr>
                                    <th>#</th>
                                    <th>Source</th>
                                    <th>Amount</th>
                                    <th>Date</th>
                                    <th style={{ textAlign: 'right' }}>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {incomeList.map((income, idx) => (
                                    <tr key={income.id}>

                                        {/* Index */}
                                        <td style={{
                                            color: 'var(--gray-400)', fontWeight: '500',
                                        }}>
                                            {idx + 1}
                                        </td>

                                        {/* Source */}
                                        <td>
                                            {editingId === income.id ? (
                                                <select
                                                    value={editForm.source}
                                                    onChange={e => setEditForm({
                                                        ...editForm, source: e.target.value
                                                    })}
                                                    style={{
                                                        ...inlineInputStyle,
                                                        width: '140px',
                                                    }}
                                                >
                                                    {INCOME_SOURCES.map(s => (
                                                        <option key={s} value={s}>{s}</option>
                                                    ))}
                                                </select>
                                            ) : (
                                                <div style={{
                                                    display: 'flex', alignItems: 'center',
                                                    gap: '10px',
                                                }}>
                                                    <div style={{
                                                        width: '32px', height: '32px',
                                                        borderRadius: 'var(--radius-md)',
                                                        backgroundColor: 'var(--success-bg)',
                                                        display: 'flex', alignItems: 'center',
                                                        justifyContent: 'center', fontSize: '1rem',
                                                    }}>
                                                        {getSourceEmoji(income.source)}
                                                    </div>
                                                    <span style={{
                                                        fontWeight: '500',
                                                        color: 'var(--gray-700)',
                                                    }}>
                                                        {income.source}
                                                    </span>
                                                </div>
                                            )}
                                        </td>

                                        {/* Amount */}
                                        <td>
                                            {editingId === income.id ? (
                                                <input
                                                    type="number"
                                                    value={editForm.amount}
                                                    onChange={e => setEditForm({
                                                        ...editForm, amount: e.target.value
                                                    })}
                                                    min="0" step="0.01"
                                                    style={{
                                                        ...inlineInputStyle, width: '130px',
                                                    }}
                                                />
                                            ) : (
                                                <span style={{
                                                    fontWeight: '700',
                                                    color: 'var(--success)',
                                                    fontSize: '0.95rem',
                                                }}>
                                                    +{formatCurrency(income.amount)}
                                                </span>
                                            )}
                                        </td>

                                        {/* Date */}
                                        <td>
                                            {editingId === income.id ? (
                                                <input
                                                    type="date"
                                                    value={editForm.date}
                                                    onChange={e => setEditForm({
                                                        ...editForm, date: e.target.value
                                                    })}
                                                    style={{
                                                        ...inlineInputStyle, width: '145px',
                                                    }}
                                                />
                                            ) : (
                                                <span style={{
                                                    color: 'var(--gray-500)',
                                                    fontSize: '0.85rem',
                                                }}>
                                                    {income.date}
                                                </span>
                                            )}
                                        </td>

                                        {/* Actions */}
                                        <td style={{ textAlign: 'right' }}>
                                            {editingId === income.id ? (
                                                <div style={{
                                                    display: 'flex', gap: '6px',
                                                    justifyContent: 'flex-end',
                                                }}>
                                                    {/* Save */}
                                                    <button
                                                        onClick={() => handleEditSave(income.id)}
                                                        disabled={editLoading}
                                                        style={{
                                                            display: 'flex', alignItems: 'center',
                                                            gap: '4px', padding: '5px 10px',
                                                            background: 'var(--success)',
                                                            color: 'white', border: 'none',
                                                            borderRadius: 'var(--radius-md)',
                                                            cursor: 'pointer', fontSize: '0.78rem',
                                                            fontWeight: '600',
                                                        }}
                                                    >
                                                        {editLoading
                                                            ? <div style={{
                                                                width: '12px', height: '12px',
                                                                border: '2px solid rgba(255,255,255,0.3)',
                                                                borderTopColor: 'white',
                                                                borderRadius: '50%',
                                                                animation: 'spin 0.7s linear infinite',
                                                            }} />
                                                            : <FiCheck size={13} />
                                                        }
                                                        Save
                                                    </button>
                                                    {/* Cancel */}
                                                    <button
                                                        onClick={cancelEdit}
                                                        style={{
                                                            display: 'flex', alignItems: 'center',
                                                            gap: '4px', padding: '5px 10px',
                                                            background: 'var(--gray-100)',
                                                            color: 'var(--gray-600)',
                                                            border: '1px solid var(--gray-200)',
                                                            borderRadius: 'var(--radius-md)',
                                                            cursor: 'pointer', fontSize: '0.78rem',
                                                            fontWeight: '600',
                                                        }}
                                                    >
                                                        <FiX size={13} /> Cancel
                                                    </button>
                                                </div>
                                            ) : (
                                                <div style={{
                                                    display: 'flex', gap: '6px',
                                                    justifyContent: 'flex-end',
                                                }}>
                                                    {/* Edit */}
                                                    <button
                                                        onClick={() => startEdit(income)}
                                                        style={{
                                                            display: 'flex', alignItems: 'center',
                                                            gap: '4px', padding: '5px 10px',
                                                            background: 'var(--primary-bg)',
                                                            color: 'var(--primary)',
                                                            border: '1px solid rgba(79,70,229,0.2)',
                                                            borderRadius: 'var(--radius-md)',
                                                            cursor: 'pointer', fontSize: '0.78rem',
                                                            fontWeight: '600', transition: 'var(--transition)',
                                                        }}
                                                        onMouseEnter={e => {
                                                            e.currentTarget.style.background = 'var(--primary)';
                                                            e.currentTarget.style.color = 'white';
                                                        }}
                                                        onMouseLeave={e => {
                                                            e.currentTarget.style.background = 'var(--primary-bg)';
                                                            e.currentTarget.style.color = 'var(--primary)';
                                                        }}
                                                    >
                                                        <FiEdit2 size={13} /> Edit
                                                    </button>
                                                    {/* Delete */}
                                                    <button
                                                        onClick={() => confirmDelete(income.id)}
                                                        style={{
                                                            display: 'flex', alignItems: 'center',
                                                            gap: '4px', padding: '5px 10px',
                                                            background: 'var(--danger-bg)',
                                                            color: 'var(--danger)',
                                                            border: '1px solid rgba(239,68,68,0.2)',
                                                            borderRadius: 'var(--radius-md)',
                                                            cursor: 'pointer', fontSize: '0.78rem',
                                                            fontWeight: '600', transition: 'var(--transition)',
                                                        }}
                                                        onMouseEnter={e => {
                                                            e.currentTarget.style.background = 'var(--danger)';
                                                            e.currentTarget.style.color = 'white';
                                                        }}
                                                        onMouseLeave={e => {
                                                            e.currentTarget.style.background = 'var(--danger-bg)';
                                                            e.currentTarget.style.color = 'var(--danger)';
                                                        }}
                                                    >
                                                        <FiTrash2 size={13} /> Delete
                                                    </button>
                                                </div>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <div className="empty-state">
                        <span style={{
                            fontSize: '3rem', display: 'block',
                            marginBottom: '12px', opacity: 0.4,
                        }}>
                            💰
                        </span>
                        <p>No income records yet</p>
                        <button
                            className="btn btn-primary btn-sm"
                            style={{ marginTop: '12px' }}
                            onClick={() => setShowForm(true)}
                        >
                            <FiPlus size={14} /> Add First Income
                        </button>
                    </div>
                )}
            </div>

            {/* ── Delete Confirmation Modal ── */}
            {showDeleteModal && (
                <>
                    {/* Backdrop */}
                    <div
                        onClick={() => {
                            setShowDeleteModal(false);
                            setDeleteId(null);
                        }}
                        style={{
                            position: 'fixed', inset: 0,
                            background: 'rgba(0,0,0,0.45)',
                            backdropFilter: 'blur(3px)',
                            zIndex: 2000,
                        }}
                    />
                    {/* Modal */}
                    <div style={{
                        position: 'fixed',
                        top: '50%', left: '50%',
                        transform: 'translate(-50%, -50%)',
                        width: '380px', maxWidth: '90vw',
                        background: 'white',
                        borderRadius: 'var(--radius-2xl)',
                        boxShadow: 'var(--shadow-xl)',
                        zIndex: 2001, padding: '1.75rem',
                    }}>
                        <div style={{
                            width: '48px', height: '48px',
                            borderRadius: '14px',
                            background: 'var(--danger-bg)',
                            color: 'var(--danger)',
                            display: 'flex', alignItems: 'center',
                            justifyContent: 'center',
                            marginBottom: '1rem',
                        }}>
                            <FiTrash2 size={22} />
                        </div>
                        <h3 style={{
                            fontSize: 'var(--font-size-xl)',
                            fontWeight: '800',
                            color: 'var(--gray-900)',
                            marginBottom: '8px',
                            fontFamily: 'var(--font-display)',
                        }}>
                            Delete Income Record?
                        </h3>
                        <p style={{
                            fontSize: 'var(--font-size-sm)',
                            color: 'var(--gray-500)',
                            marginBottom: '1.5rem',
                            lineHeight: '1.6',
                        }}>
                            This will permanently remove this income
                            entry. Your dashboard totals will update
                            automatically.
                        </p>
                        <div style={{ display: 'flex', gap: '10px' }}>
                            <button
                                className="btn btn-secondary"
                                onClick={() => {
                                    setShowDeleteModal(false);
                                    setDeleteId(null);
                                }}
                                style={{ flex: 1 }}
                            >
                                Cancel
                            </button>
                            <button
                                className="btn btn-danger"
                                onClick={handleDelete}
                                disabled={deleteLoading}
                                style={{
                                    flex: 1, display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center', gap: '8px',
                                }}
                            >
                                {deleteLoading ? (
                                    <><div style={{
                                        width: '16px', height: '16px',
                                        border: '2px solid rgba(255,255,255,0.3)',
                                        borderTopColor: 'white',
                                        borderRadius: '50%',
                                        animation: 'spin 0.7s linear infinite',
                                    }} /> Deleting...</>
                                ) : (
                                    <><FiTrash2 size={14} /> Delete</>
                                )}
                            </button>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
};

export default IncomePage;