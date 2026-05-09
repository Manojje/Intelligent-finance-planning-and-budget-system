# ==========================================
# Data Preprocessor
# Intelligent Financial Planning System
# ==========================================

import pandas as pd
import numpy as np
from datetime import datetime


class DataPreprocessor:

    # ==========================================
    # EXPENSE HISTORY PREPROCESSING
    # ==========================================

    def preprocess_expense_history(self, expense_history,
                                    monthly_income):
        """
        Convert raw expense history from Spring Boot
        into ML-ready feature matrix.
        """
        if not expense_history:
            return self._get_default_features(monthly_income)

        # Convert to DataFrame
        df = pd.DataFrame(expense_history)

        # Parse dates
        df['date'] = pd.to_datetime(df['date'])
        df['month'] = df['date'].dt.month
        df['year'] = df['date'].dt.year

        # Aggregate by month and category
        monthly_summary = self._aggregate_monthly(df)

        # Extract features
        features = self._extract_features(
            monthly_summary, monthly_income)

        return features

    # ==========================================
    # AGGREGATE MONTHLY EXPENSES
    # ==========================================

    def _aggregate_monthly(self, df):
        """
        Group expenses by month and category.
        Returns monthly totals per category.
        """
        # Define standard categories
        categories = [
            'Food', 'Rent', 'Transport',
            'Entertainment', 'Shopping',
            'Utilities', 'Healthcare', 'Education'
        ]

        monthly_data = []

        # Group by year and month
        grouped = df.groupby(['year', 'month'])

        for (year, month), group in grouped:
            row = {'year': year, 'month': month}

            # Total expenses for this month
            row['total_expenses'] = group['amount'].sum()

            # Per category totals
            for category in categories:
                cat_data = group[
                    group['category'].str.lower()
                    == category.lower()
                ]
                row[category.lower()] = (
                    cat_data['amount'].sum()
                    if not cat_data.empty else 0
                )

            monthly_data.append(row)

        return pd.DataFrame(monthly_data)

    # ==========================================
    # EXTRACT ML FEATURES
    # ==========================================

    def _extract_features(self, monthly_df, monthly_income):
        """
        Extract statistical features from monthly data.
        """
        if monthly_df.empty:
            return self._get_default_features(monthly_income)

        features = {}

        # --- Income features ---
        features['monthly_income'] = monthly_income

        # --- Expense features ---
        if 'total_expenses' in monthly_df.columns:
            expenses = monthly_df['total_expenses']
            features['avg_monthly_expense'] = (
                expenses.mean())
            features['max_monthly_expense'] = (
                expenses.max())
            features['min_monthly_expense'] = (
                expenses.min())
            features['std_monthly_expense'] = (
                expenses.std() if len(expenses) > 1 else 0)
            features['last_month_expense'] = (
                expenses.iloc[-1]
                if not expenses.empty else 0)
        else:
            features['avg_monthly_expense'] = 0
            features['max_monthly_expense'] = 0
            features['min_monthly_expense'] = 0
            features['std_monthly_expense'] = 0
            features['last_month_expense'] = 0

        # --- Category features ---
        categories = [
            'food', 'rent', 'transport',
            'entertainment', 'shopping',
            'utilities', 'healthcare', 'education'
        ]

        for category in categories:
            if category in monthly_df.columns:
                features[f'avg_{category}'] = (
                    monthly_df[category].mean())
            else:
                features[f'avg_{category}'] = 0

        # --- Savings features ---
        features['avg_savings'] = (
            monthly_income
            - features['avg_monthly_expense'])

        features['savings_rate'] = (
            (features['avg_savings'] / monthly_income * 100)
            if monthly_income > 0 else 0)

        # --- Trend features ---
        features['expense_trend'] = (
            self._calculate_trend(
                monthly_df['total_expenses'].values)
            if 'total_expenses' in monthly_df.columns
            and len(monthly_df) > 1 else 0)

        # --- Month count ---
        features['months_of_data'] = len(monthly_df)

        return features

    # ==========================================
    # CALCULATE EXPENSE TREND
    # ==========================================

    def _calculate_trend(self, values):
        """
        Calculate linear trend of expenses.
        Positive = increasing, Negative = decreasing.
        """
        if len(values) < 2:
            return 0

        x = np.arange(len(values))
        try:
            slope = np.polyfit(x, values, 1)[0]
            return round(float(slope), 2)
        except Exception:
            return 0

    # ==========================================
    # PREPARE ANOMALY FEATURES
    # ==========================================

    def prepare_anomaly_features(self, expense_history,
                                   monthly_income):
        """
        Prepare features for anomaly detection.
        Returns array of [amount, income_ratio, month].
        """
        if not expense_history:
            return np.array([[0, 0, 1]])

        df = pd.DataFrame(expense_history)
        df['date'] = pd.to_datetime(df['date'])
        df['month'] = df['date'].dt.month

        # Features: amount, ratio to income, month
        df['income_ratio'] = (
            df['amount'] / monthly_income
            if monthly_income > 0 else 0)

        feature_cols = ['amount', 'income_ratio', 'month']
        return df[feature_cols].values

    # ==========================================
    # PREPARE HEALTH SCORE FEATURES
    # ==========================================

    def prepare_health_features(self, monthly_income,
                                  total_expenses,
                                  savings, savings_rate,
                                  months_of_data=1):
        """
        Prepare features for health score classification.
        """
        expense_ratio = (
            total_expenses / monthly_income
            if monthly_income > 0 else 1)

        return np.array([[
            monthly_income,
            total_expenses,
            savings,
            savings_rate,
            expense_ratio,
            months_of_data
        ]])

    # ==========================================
    # DEFAULT FEATURES (NEW USER)
    # ==========================================

    def _get_default_features(self, monthly_income):
        """
        Return default features for new users
        with no expense history.
        """
        return {
            'monthly_income': monthly_income,
            'avg_monthly_expense': monthly_income * 0.7,
            'max_monthly_expense': monthly_income * 0.8,
            'min_monthly_expense': monthly_income * 0.6,
            'std_monthly_expense': monthly_income * 0.05,
            'last_month_expense': monthly_income * 0.7,
            'avg_food': monthly_income * 0.15,
            'avg_rent': monthly_income * 0.30,
            'avg_transport': monthly_income * 0.06,
            'avg_entertainment': monthly_income * 0.04,
            'avg_shopping': monthly_income * 0.08,
            'avg_utilities': monthly_income * 0.04,
            'avg_healthcare': monthly_income * 0.02,
            'avg_education': monthly_income * 0.01,
            'avg_savings': monthly_income * 0.20,
            'savings_rate': 20.0,
            'expense_trend': 0,
            'months_of_data': 0
        }

    # ==========================================
    # FORMAT CATEGORY PREDICTIONS
    # ==========================================

    def format_category_predictions(self, features):
        """
        Format per-category predictions for API response.
        """
        categories = [
            'food', 'rent', 'transport',
            'entertainment', 'shopping',
            'utilities', 'healthcare', 'education'
        ]

        predictions = {}
        for category in categories:
            key = f'avg_{category}'
            if key in features:
                # Add slight variation (+5% trend)
                base = features[key]
                trend = features.get('expense_trend', 0)
                predicted = base + (trend * 0.1)
                predictions[category] = round(
                    max(predicted, 0), 2)

        return predictions