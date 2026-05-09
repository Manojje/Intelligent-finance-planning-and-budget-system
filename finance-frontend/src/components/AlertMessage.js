// ==========================================
// Alert Message Component
// Intelligent Financial Planning System
// ==========================================

import React, { useState, useEffect } from 'react';
import {
    FiCheckCircle,
    FiAlertCircle,
    FiAlertTriangle,
    FiInfo,
    FiX
} from 'react-icons/fi';

const AlertMessage = ({
    type = 'info',
    message,
    autoClose = false,
    autoCloseTime = 4000,
    onClose
}) => {

    const [visible, setVisible] = useState(true);

    // ==========================================
    // AUTO CLOSE
    // ==========================================

    useEffect(() => {
        if (autoClose) {
            const timer = setTimeout(() => {
                setVisible(false);
                if (onClose) onClose();
            }, autoCloseTime);
            return () => clearTimeout(timer);
        }
    }, [autoClose, autoCloseTime, onClose]);

    if (!visible || !message) return null;

    // ==========================================
    // ALERT CONFIG
    // ==========================================

    const alertConfig = {
        success: {
            className: 'alert alert-success',
            icon: <FiCheckCircle size={18} />,
            label: 'Success'
        },
        error: {
            className: 'alert alert-error',
            icon: <FiAlertCircle size={18} />,
            label: 'Error'
        },
        warning: {
            className: 'alert alert-warning',
            icon: <FiAlertTriangle size={18} />,
            label: 'Warning'
        },
        info: {
            className: 'alert alert-info',
            icon: <FiInfo size={18} />,
            label: 'Info'
        }
    };

    const config =
        alertConfig[type] || alertConfig.info;

    // ==========================================
    // HANDLE CLOSE
    // ==========================================

    const handleClose = () => {
        setVisible(false);
        if (onClose) onClose();
    };

    // ==========================================
    // RENDER
    // ==========================================

    return (
        <div className={config.className}
            style={{
                display: 'flex',
                alignItems: 'flex-start',
                justifyContent: 'space-between',
                gap: '0.75rem'
            }}>

            {/* Icon + Message */}
            <div style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: '0.75rem',
                flex: 1
            }}>
                <span style={{
                    flexShrink: 0,
                    marginTop: '1px'
                }}>
                    {config.icon}
                </span>
                <span style={{
                    fontSize: 'var(--font-size-sm)',
                    lineHeight: '1.5'
                }}>
                    {message}
                </span>
            </div>

            {/* Close Button */}
            <button
                onClick={handleClose}
                style={{
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    padding: '2px',
                    display: 'flex',
                    alignItems: 'center',
                    opacity: 0.6,
                    flexShrink: 0
                }}
            >
                <FiX size={16} />
            </button>

        </div>
    );
};

export default AlertMessage;