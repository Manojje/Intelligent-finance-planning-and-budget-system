# ==========================================
# Flask ML API
# Intelligent Financial Planning System
# ==========================================

import os
import joblib
import numpy as np
import pandas as pd
from flask import Flask, request, jsonify
from flask_cors import CORS
from datetime import datetime

from utils.preprocessor import DataPreprocessor
from utils.recommender import RecommendationEngine
from investment_advisor import investment_bp

# ==========================================
# APP INITIALIZATION
# ==========================================

app = Flask(__name__)
app.register_blueprint(
    investment_bp,
    url_prefix='/investment')
CORS(app)

# ==========================================
# PATHS
# ==========================================

BASE_DIR = os.path.dirname(
    os.path.abspath(__file__))
MODELS_DIR = os.path.join(
    BASE_DIR, 'models')

# ==========================================
# LOAD MODELS
# ==========================================

def load_models():
    models = {}
    try:
        models['expense'] = joblib.load(
            os.path.join(
                MODELS_DIR,
                'expense_model.pkl'))
        print("✅ Expense model loaded")

        models['anomaly'] = joblib.load(
            os.path.join(
                MODELS_DIR,
                'anomaly_model.pkl'))
        print("✅ Anomaly model loaded")

        models['health'] = joblib.load(
            os.path.join(
                MODELS_DIR,
                'health_model.pkl'))
        print("✅ Health model loaded")

        models['encoder'] = joblib.load(
            os.path.join(
                MODELS_DIR,
                'label_encoder.pkl'))
        print("✅ Label encoder loaded")

    except FileNotFoundError as e:
        print(f"⚠️  Model not found: {e}")
        print("▶  Run: python train_model.py")

    return models


# Load at startup
models = load_models()
preprocessor = DataPreprocessor()
recommender = RecommendationEngine()

# ==========================================
# GLOBALS FOR ANOMALY MODEL
# ==========================================

anomaly_model = models.get('anomaly', None)


# ==========================================
# HEALTH CHECK
# ==========================================

@app.route('/', methods=['GET'])
def index():
    return jsonify({
        'service':
            'Financial Planning ML API',
        'version': '1.0.0',
        'status': 'running',
        'models_loaded':
            list(models.keys()),
        'endpoints': [
            'POST /predict-expense',
            'POST /detect-anomaly',
            'POST /financial-score'
        ],
        'timestamp':
            datetime.now().isoformat()
    })


@app.route('/health', methods=['GET'])
def health_check():
    return jsonify({
        'status': 'healthy',
        'models': {
            'expense_model':
                'expense' in models,
            'anomaly_model':
                'anomaly' in models,
            'health_model':
                'health' in models,
            'label_encoder':
                'encoder' in models
        },
        'timestamp':
            datetime.now().isoformat()
    })


# ==========================================
# ENDPOINT 1: PREDICT EXPENSES
# POST /predict-expense
# ==========================================

@app.route(
    '/predict-expense',
    methods=['POST'])
def predict_expense():
    try:
        data = request.get_json()

        if not data:
            return jsonify({
                'error': 'No data provided'
            }), 400

        user_id = data.get('userId', 0)
        monthly_income = float(
            data.get('monthlyIncome', 0))
        expense_history = data.get(
            'expenseHistory', [])
        category_totals = data.get(
            'categoryTotals', {})

        if monthly_income <= 0:
            return jsonify({
                'error':
                    'Invalid monthly income'
            }), 400

        features = preprocessor\
            .preprocess_expense_history(
                expense_history,
                monthly_income)

        if 'expense' in models:
            model = models['expense']

            feature_vector = np.array([[
                monthly_income,
                features.get('avg_food', 0),
                features.get('avg_rent', 0),
                features.get(
                    'avg_transport', 0),
                features.get(
                    'avg_entertainment', 0),
                features.get(
                    'avg_shopping', 0),
                features.get(
                    'avg_utilities', 0),
                features.get(
                    'avg_healthcare', 0),
                features.get(
                    'avg_education', 0),
                features.get(
                    'savings_rate', 20),
                datetime.now().month
            ]])

            predicted_total = float(
                model.predict(
                    feature_vector)[0])
            predicted_total = max(
                predicted_total, 0)
            source = 'ML_MODEL'

        else:
            predicted_total = (
                monthly_income * 0.70)
            source = 'RULE_BASED'

        category_predictions = \
            preprocessor\
            .format_category_predictions(
                features)

        predicted_savings = (
            monthly_income - predicted_total)
        predicted_savings_rate = (
            predicted_savings
            / monthly_income * 100
            if monthly_income > 0 else 0)

        trend = features.get(
            'expense_trend', 0)
        if trend > monthly_income * 0.02:
            trend_direction = 'INCREASING'
        elif trend < -monthly_income * 0.02:
            trend_direction = 'DECREASING'
        else:
            trend_direction = 'STABLE'

        recommendations = \
            recommender\
            .generate_recommendations(
                monthly_income=monthly_income,
                total_expenses=predicted_total,
                savings_rate=(
                    predicted_savings_rate),
                category_expenses=(
                    category_predictions),
                health_score='good',
                anomaly_detected=False
            )

        return jsonify({
            'success': True,
            'userId': user_id,
            'prediction': {
                'predictedTotalExpense': round(
                    predicted_total, 2),
                'predictedSavings': round(
                    predicted_savings, 2),
                'predictedSavingsRate': round(
                    predicted_savings_rate, 2),
                'predictedByCategory':
                    category_predictions,
                'trendDirection':
                    trend_direction,
                'trendValue': round(
                    trend, 2),
                'monthlyIncome':
                    monthly_income,
                'predictionMonth': (
                    datetime.now().month
                    % 12) + 1,
                'predictionYear': (
                    datetime.now().year
                    if datetime.now().month
                    < 12
                    else datetime.now().year
                    + 1)
            },
            'recommendations':
                recommendations,
            'source': source,
            'generatedAt':
                datetime.now().isoformat()
        })

    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e),
            'message':
                'Expense prediction failed'
        }), 500


# ==========================================
# ENDPOINT 2: DETECT ANOMALY
# POST /detect-anomaly
# ==========================================

@app.route(
    '/detect-anomaly',
    methods=['POST'])
def detect_anomaly():
    try:
        data = request.get_json()

        # ── Safe defaults ──────────────────
        if not data:
            return jsonify({
                'success': True,
                'anomalyDetected': False,
                'anomalyScore': 0.0,
                'riskLevel': 'LOW',
                'flaggedTransactions': [],
                'message':
                    'No data provided'
            }), 200

        user_id = data.get('userId', 0)
        monthly_income = float(
            data.get('monthlyIncome', 0))
        expense_history = data.get(
            'expenseHistory', [])
        current_expenses = float(
            data.get(
                'currentMonthExpenses', 0))

        # ── Not enough data ────────────────
        if not expense_history \
                or len(expense_history) < 2:
            return jsonify({
                'success': True,
                'userId': user_id,
                'anomalyDetected': False,
                'anomalyScore': 0.0,
                'riskLevel': 'LOW',
                'flaggedTransactions': [],
                'summary': {
                    'totalTransactions': len(
                        expense_history),
                    'flaggedCount': 0,
                    'avgMonthlyExpense': 0,
                    'currentMonthExpense':
                        current_expenses
                },
                'message':
                    'Need more expense history'
                    ' for anomaly detection',
                'generatedAt':
                    datetime.now().isoformat()
            }), 200

        # ── Extract amounts safely ─────────
        amounts = []
        for exp in expense_history:
            try:
                if isinstance(exp, dict):
                    amt = exp.get(
                        'amount',
                        exp.get(
                            'totalAmount',
                            exp.get(
                                'total', 0)))
                elif isinstance(
                        exp, (int, float)):
                    amt = exp
                else:
                    amt = 0
                amounts.append(float(amt))
            except (ValueError, TypeError):
                amounts.append(0.0)

        # Remove zeros
        amounts = [
            a for a in amounts if a > 0]

        if len(amounts) < 2:
            return jsonify({
                'success': True,
                'userId': user_id,
                'anomalyDetected': False,
                'anomalyScore': 0.0,
                'riskLevel': 'LOW',
                'flaggedTransactions': [],
                'message':
                    'Insufficient valid '
                    'expense data',
                'generatedAt':
                    datetime.now().isoformat()
            }), 200

        # ── Statistical analysis ───────────
        arr = np.array(amounts)
        mean_val = float(np.mean(arr))
        std_val = float(np.std(arr))

        anomaly_detected = False
        anomaly_score = 0.0
        flagged = []

        # ── Try ML model ───────────────────
        try:
            if anomaly_model is not None \
                    and len(amounts) >= 3:
                features = preprocessor\
                    .prepare_anomaly_features(
                        expense_history,
                        monthly_income)

                predictions = (
                    anomaly_model.predict(
                        features))
                scores = (
                    anomaly_model
                    .decision_function(
                        features))

                anomaly_indices = np.where(
                    predictions == -1)[0]
                anomaly_detected = len(
                    anomaly_indices) > 0
                anomaly_score = float(
                    np.mean(scores))

                for idx in anomaly_indices[:3]:
                    if idx < len(
                            expense_history):
                        tx = expense_history[
                            idx]
                        if isinstance(
                                tx, dict):
                            flagged.append({
                                'date': tx.get(
                                    'date', ''),
                                'amount': tx.get(
                                    'amount', 0),
                                'category': tx.get(
                                    'category',
                                    'Unknown'),
                                'reason':
                                    'Unusual amount'
                                    ' vs history'
                            })

        except Exception as ml_err:
            print(f"ML anomaly error: {ml_err}")
            # Fall through to rule-based

        # ── Rule-based check ───────────────
        if std_val > 0:
            for i, amt in enumerate(amounts):
                z = abs(amt - mean_val) / std_val
                if z > 2.5 and len(flagged) < 5:
                    exp_item = (
                        expense_history[i]
                        if i < len(
                            expense_history)
                        else {})
                    flagged.append({
                        'date': exp_item.get(
                            'date', '')
                            if isinstance(
                                exp_item, dict)
                            else '',
                        'amount': amt,
                        'category': exp_item.get(
                            'category', 'Expense')
                            if isinstance(
                                exp_item, dict)
                            else 'Expense',
                        'reason':
                            f'Amount Rs.'
                            f'{amt:.0f} is '
                            f'{z:.1f}x above '
                            f'average',
                        'zScore': round(z, 2)
                    })
                    anomaly_detected = True

        # ── Current month check ────────────
        if current_expenses > 0 \
                and mean_val > 0 \
                and current_expenses \
                > mean_val * 1.5:
            anomaly_detected = True
            flagged.append({
                'date': datetime.now()
                    .strftime('%Y-%m-%d'),
                'amount': current_expenses,
                'category': 'Total Monthly',
                'reason':
                    f'This month '
                    f'Rs.{current_expenses:,.0f}'
                    f' is 50% above average '
                    f'Rs.{mean_val:,.0f}'
            })

        # ── Risk level ─────────────────────
        if anomaly_score < -0.2 \
                or (monthly_income > 0
                    and current_expenses
                    > monthly_income):
            risk_level = 'HIGH'
        elif anomaly_score < 0 \
                or anomaly_detected:
            risk_level = 'MEDIUM'
        else:
            risk_level = 'LOW'

        return jsonify({
            'success': True,
            'userId': user_id,
            'anomalyDetected':
                anomaly_detected,
            'anomalyScore': round(
                anomaly_score, 4),
            'riskLevel': risk_level,
            'flaggedTransactions':
                flagged,
            'summary': {
                'totalTransactions': len(
                    expense_history),
                'flaggedCount': len(flagged),
                'avgMonthlyExpense': round(
                    mean_val, 2),
                'currentMonthExpense':
                    current_expenses
            },
            'message': (
                'Anomalies detected!'
                if anomaly_detected
                else 'Spending is normal'),
            'generatedAt':
                datetime.now().isoformat()
        }), 200

    except Exception as e:
        print(f"detect_anomaly error: {e}")
        # ── Always return 200 ──────────────
        return jsonify({
            'success': True,
            'anomalyDetected': False,
            'anomalyScore': 0.0,
            'riskLevel': 'LOW',
            'flaggedTransactions': [],
            'message':
                'Could not analyse anomaly',
            'error': str(e),
            'generatedAt':
                datetime.now().isoformat()
        }), 200


# ==========================================
# ENDPOINT 3: FINANCIAL HEALTH SCORE
# POST /financial-score
# ==========================================

@app.route(
    '/financial-score',
    methods=['POST'])
def financial_score():
    try:
        data = request.get_json()

        if not data:
            return jsonify({
                'error': 'No data provided'
            }), 400

        user_id = data.get('userId', 0)
        monthly_income = float(
            data.get('monthlyIncome', 0))
        total_expenses = float(
            data.get('totalExpenses', 0))
        savings = float(
            data.get('savings', 0))
        savings_rate = float(
            data.get('savingsRate', 0))
        category_expenses = data.get(
            'categoryExpenses', {})
        months_of_data = int(
            data.get('monthsOfData', 1))

        if monthly_income <= 0:
            return jsonify({
                'error':
                    'Invalid monthly income'
            }), 400

        features = preprocessor\
            .prepare_health_features(
                monthly_income=monthly_income,
                total_expenses=total_expenses,
                savings=savings,
                savings_rate=savings_rate,
                months_of_data=months_of_data
            )

        if 'health' in models \
                and 'encoder' in models:
            model = models['health']
            encoder = models['encoder']

            feature_vector = np.array([[
                monthly_income,
                total_expenses,
                savings,
                savings_rate,
                category_expenses.get(
                    'food', 0),
                category_expenses.get(
                    'rent', 0),
                category_expenses.get(
                    'transport', 0),
                category_expenses.get(
                    'entertainment', 0),
                category_expenses.get(
                    'shopping', 0)
            ]])

            prediction = model.predict(
                feature_vector)[0]
            probabilities = (
                model.predict_proba(
                    feature_vector)[0])
            health_label = (
                encoder.inverse_transform(
                    [prediction])[0])
            confidence = float(
                np.max(probabilities) * 100)
            source = 'ML_MODEL'

        else:
            if savings_rate >= 25:
                health_label = 'excellent'
            elif savings_rate >= 15:
                health_label = 'good'
            elif savings_rate >= 5:
                health_label = 'average'
            else:
                health_label = 'poor'
            confidence = 85.0
            source = 'RULE_BASED'

        score_map = {
            'poor': 25,
            'average': 50,
            'good': 75,
            'excellent': 95
        }
        numeric_score = score_map.get(
            health_label, 50)
        savings_bonus = min(
            savings_rate * 0.5, 10)
        numeric_score = min(
            numeric_score + savings_bonus, 100)

        recommendations = \
            recommender\
            .generate_recommendations(
                monthly_income=monthly_income,
                total_expenses=total_expenses,
                savings_rate=savings_rate,
                category_expenses=(
                    category_expenses),
                health_score=health_label,
                anomaly_detected=False
            )

        emergency_status = \
            recommender\
            .emergency_fund_recommendation(
                monthly_expenses=total_expenses,
                current_savings=(
                    savings * months_of_data)
            )

        needs_pct = (
            total_expenses / monthly_income
            * 100
            if monthly_income > 0 else 0)

        budget_analysis = {
            'needsPercentage': round(
                needs_pct, 1),
            'savingsPercentage': round(
                savings_rate, 1),
            'recommendedNeeds': 50.0,
            'recommendedSavings': 20.0,
            'isNeedsOverBudget':
                needs_pct > 50,
            'isSavingsUnderTarget':
                savings_rate < 20
        }

        return jsonify({
            'success': True,
            'userId': user_id,
            'healthScore': {
                'label':
                    health_label.upper(),
                'numericScore': round(
                    numeric_score, 1),
                'confidence': round(
                    confidence, 1),
                'savingsRate': round(
                    savings_rate, 2),
                'monthlyIncome':
                    monthly_income,
                'totalExpenses':
                    total_expenses,
                'monthlySavings': savings
            },
            'budgetAnalysis':
                budget_analysis,
            'emergencyFund':
                emergency_status,
            'recommendations':
                recommendations,
            'source': source,
            'generatedAt':
                datetime.now().isoformat()
        })

    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e),
            'message':
                'Financial score failed'
        }), 500


# ==========================================
# ERROR HANDLERS
# ==========================================

@app.errorhandler(404)
def not_found(e):
    return jsonify({
        'error': 'Endpoint not found',
        'available_endpoints': [
            'GET  /',
            'GET  /health',
            'POST /predict-expense',
            'POST /detect-anomaly',
            'POST /financial-score'
        ]
    }), 404


@app.errorhandler(405)
def method_not_allowed(e):
    return jsonify({
        'error': 'Method not allowed'
    }), 405


@app.errorhandler(500)
def internal_error(e):
    return jsonify({
        'error': 'Internal server error',
        'message': str(e)
    }), 500


# ==========================================
# RUN APP
# ==========================================

if __name__ == '__main__':
    print("\n" + "=" * 50)
    print("🚀 Financial Planning ML API")
    print("=" * 50)
    print("📡 Server : http://localhost:5000")
    print("🔍 Health : http://localhost:5000/health")
    print("=" * 50 + "\n")

    app.run(
        host='0.0.0.0',
        port=5000,
        debug=True
    )
