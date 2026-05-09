// ==========================================
// Settings Context
// Provides settings to entire app
// Apply immediately + save to DB
// ==========================================

import React, {
    createContext, useContext,
    useState, useEffect, useCallback
} from 'react';
import api from '../services/api';
import { getCurrentUser } from '../services/authService';

// ==========================================
// DEFAULT SETTINGS
// ==========================================

export const DEFAULT_SETTINGS = {
    // App Preferences
    compactMode:      false,
    showAnimations:   true,
    autoRefresh:      true,
    showWelcome:      true,

    // Currency & Language
    currency:         'INR',
    currencySymbol:   '₹',
    language:         'en',
    dateFormat:       'DD/MM/YYYY',

    // Notifications
    budgetAlerts:         true,
    budgetAlertThreshold: 80,
    goalMilestones:       true,
    portfolioAlerts:      true,
    weeklyReport:         false,
    monthlyReport:        true,
};

// Currency map
export const CURRENCY_MAP = {
    INR: { symbol: '₹', name: 'Indian Rupee',    locale: 'en-IN' },
    USD: { symbol: '$', name: 'US Dollar',        locale: 'en-US' },
    EUR: { symbol: '€', name: 'Euro',             locale: 'de-DE' },
    GBP: { symbol: '£', name: 'British Pound',    locale: 'en-GB' },
    AED: { symbol: '؋', name: 'UAE Dirham',       locale: 'ar-AE' },
};

// ==========================================
// CONTEXT
// ==========================================

const SettingsContext = createContext(null);

export const useSettings = () => {
    const ctx = useContext(SettingsContext);
    if (!ctx) throw new Error(
        'useSettings must be used inside SettingsProvider');
    return ctx;
};

// ==========================================
// PROVIDER
// ==========================================

export const SettingsProvider = ({ children }) => {
    const [settings, setSettings] = useState(DEFAULT_SETTINGS);
    const [loading,  setLoading]  = useState(true);
    const [saving,   setSaving]   = useState(false);

    const user = getCurrentUser();

    // ── Load settings on mount ──
    useEffect(() => {
        loadSettings();
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // ── Apply CSS variables whenever settings change ──
    useEffect(() => {
        applySettingsToDOM(settings);
    }, [settings]);

    // ── Load from DB (fallback to localStorage) ──
    const loadSettings = async () => {
        setLoading(true);
        try {
            if (user?.userId) {
                const res = await api.get(
                    `/api/settings/${user.userId}`
                );
                if (res.data?.settings) {
                    const merged = {
                        ...DEFAULT_SETTINGS,
                        ...res.data.settings,
                    };
                    setSettings(merged);
                    localStorage.setItem(
                        'finplan_settings',
                        JSON.stringify(merged)
                    );
                    return;
                }
            }
        } catch {
            // Fall through to localStorage
        }

        // Fallback: localStorage
        try {
            const raw = localStorage.getItem(
                'finplan_settings');
            if (raw) {
                setSettings({
                    ...DEFAULT_SETTINGS,
                    ...JSON.parse(raw),
                });
            }
        } catch { /* use defaults */ }
        finally { setLoading(false); }
        setLoading(false);
    };

    // ── Update a single setting immediately ──
    const updateSetting = useCallback(
        async (key, value) => {
            const updated = {
                ...settings, [key]: value,
            };

            // Special case: currency change
            // also updates symbol
            if (key === 'currency') {
                updated.currencySymbol =
                    CURRENCY_MAP[value]?.symbol
                    || '₹';
            }

            // Apply immediately to state + DOM
            setSettings(updated);
            localStorage.setItem(
                'finplan_settings',
                JSON.stringify(updated)
            );

            // Save to DB in background
            await saveToDb(updated);
        },
        [settings]
    );

    // ── Update multiple settings at once ──
    const updateSettings = useCallback(
        async (patch) => {
            const updated = { ...settings, ...patch };

            if (patch.currency) {
                updated.currencySymbol =
                    CURRENCY_MAP[patch.currency]
                        ?.symbol || '₹';
            }

            setSettings(updated);
            localStorage.setItem(
                'finplan_settings',
                JSON.stringify(updated)
            );
            await saveToDb(updated);
        },
        [settings]
    );

    // ── Save to DB ──
    const saveToDb = async (data) => {
        if (!user?.userId) return;
        setSaving(true);
        try {
            await api.put(
                `/api/settings/${user.userId}`,
                { settings: data }
            );
        } catch (e) {
            console.warn('Settings DB save failed:',
                e.message);
        } finally {
            setSaving(false);
        }
    };

    // ── Reset to defaults ──
    const resetSettings = useCallback(async () => {
        setSettings(DEFAULT_SETTINGS);
        localStorage.setItem(
            'finplan_settings',
            JSON.stringify(DEFAULT_SETTINGS)
        );
        await saveToDb(DEFAULT_SETTINGS);
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // ── Format currency using current settings ──
    const formatAmount = useCallback((amount) => {
        const curr = settings.currency || 'INR';
        const info = CURRENCY_MAP[curr]
            || CURRENCY_MAP.INR;
        try {
            return new Intl.NumberFormat(
                info.locale,
                {
                    style: 'currency',
                    currency: curr,
                    maximumFractionDigits: 0,
                }
            ).format(amount || 0);
        } catch {
            return `${info.symbol}${
                Math.round(amount || 0)
                    .toLocaleString()}`;
        }
    }, [settings.currency]);

    // ── Format date using current settings ──
    const formatDate = useCallback((dateStr) => {
        if (!dateStr) return '';
        try {
            const d = new Date(dateStr);
            const day   = String(d.getDate())
                .padStart(2, '0');
            const month = String(d.getMonth() + 1)
                .padStart(2, '0');
            const year  = d.getFullYear();
            switch (settings.dateFormat) {
                case 'MM/DD/YYYY':
                    return `${month}/${day}/${year}`;
                case 'YYYY-MM-DD':
                    return `${year}-${month}-${day}`;
                default: // DD/MM/YYYY
                    return `${day}/${month}/${year}`;
            }
        } catch {
            return dateStr;
        }
    }, [settings.dateFormat]);

    return (
        <SettingsContext.Provider value={{
            settings,
            loading,
            saving,
            updateSetting,
            updateSettings,
            resetSettings,
            formatAmount,
            formatDate,
            CURRENCY_MAP,
        }}>
            {children}
        </SettingsContext.Provider>
    );
};

// ==========================================
// APPLY SETTINGS TO DOM
// Compact mode, animations, etc.
// ==========================================

function applySettingsToDOM(settings) {
    const root = document.documentElement;

    // Compact mode — tighter spacing
    if (settings.compactMode) {
        root.style.setProperty(
            '--spacing-6', '1rem');
        root.style.setProperty(
            '--spacing-8', '1.5rem');
        root.style.setProperty(
            '--spacing-5', '0.75rem');
        root.classList.add('compact-mode');
    } else {
        root.style.removeProperty('--spacing-6');
        root.style.removeProperty('--spacing-8');
        root.style.removeProperty('--spacing-5');
        root.classList.remove('compact-mode');
    }

    // Animations — disable all transitions
    if (!settings.showAnimations) {
        root.classList.add('no-animations');
    } else {
        root.classList.remove('no-animations');
    }
}

export default SettingsContext;