// ==========================================
// Loading Spinner Component
// Intelligent Financial Planning System
// ==========================================

import React from 'react';

const LoadingSpinner = ({
    message = 'Loading...',
    size = 'medium',
    fullPage = false
}) => {

    const spinnerClass =
        size === 'small'
            ? 'spinner spinner-sm'
            : 'spinner';

    if (fullPage) {
        return (
            <div style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                minHeight: '100vh',
                gap: '1rem',
                backgroundColor: 'var(--gray-50)'
            }}>
                <div style={{
                    width: '50px',
                    height: '50px',
                    border: '4px solid var(--gray-200)',
                    borderTopColor: 'var(--primary)',
                    borderRadius: '50%',
                    animation: 'spin 0.8s linear infinite'
                }} />
                <p style={{
                    color: 'var(--gray-500)',
                    fontSize: 'var(--font-size-sm)',
                    fontWeight: '500'
                }}>
                    {message}
                </p>
            </div>
        );
    }

    return (
        <div className="loading-container">
            <div className={spinnerClass} />
            <p style={{
                color: 'var(--gray-500)',
                fontSize: 'var(--font-size-sm)'
            }}>
                {message}
            </p>
        </div>
    );
};

export default LoadingSpinner;