# ==========================================
# Model Training Script
# Intelligent Financial Planning System
# ==========================================

import pandas as pd
import numpy as np
import joblib
import os
from sklearn.linear_model import LinearRegression
from sklearn.ensemble import IsolationForest
from sklearn.ensemble import RandomForestClassifier
from sklearn.preprocessing import LabelEncoder
from sklearn.model_selection import train_test_split
from sklearn.metrics import (
    mean_absolute_error,
    accuracy_score,
    classification_report
)

# ==========================================
# PATHS
# ==========================================

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATASET_PATH = os.path.join(
    BASE_DIR, 'dataset', 'financial_data.csv')
MODELS_DIR = os.path.join(BASE_DIR, 'models')

# Create models directory if not exists
os.makedirs(MODELS_DIR, exist_ok=True)


# ==========================================
# LOAD DATASET
# ==========================================

def load_data():
    print("\n📂 Loading dataset...")
    df = pd.read_csv(DATASET_PATH)
    print(f"✅ Dataset loaded: {df.shape[0]} rows, "
          f"{df.shape[1]} columns")
    print(f"📊 Columns: {list(df.columns)}")
    return df


# ==========================================
# TRAIN EXPENSE PREDICTION MODEL
# Linear Regression
# ==========================================

def train_expense_model(df):
    print("\n" + "="*50)
    print("🔧 Training Expense Prediction Model...")
    print("="*50)

    # Features for expense prediction
    feature_cols = [
        'income',
        'food',
        'rent',
        'transport',
        'entertainment',
        'shopping',
        'utilities',
        'healthcare',
        'education',
        'savings_rate',
        'month'
    ]

    target_col = 'total_expenses'

    # Prepare data
    X = df[feature_cols].values
    y = df[target_col].values

    # Train/test split
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42)

    # Train Linear Regression
    model = LinearRegression()
    model.fit(X_train, y_train)

    # Evaluate
    y_pred = model.predict(X_test)
    mae = mean_absolute_error(y_test, y_pred)
    score = model.score(X_test, y_test)

    print(f"✅ Model trained successfully!")
    print(f"📈 R² Score      : {score:.4f}")
    print(f"📉 Mean Abs Error: ₹{mae:,.2f}")

    # Save feature names with model
    model.feature_names = feature_cols

    # Save model
    model_path = os.path.join(
        MODELS_DIR, 'expense_model.pkl')
    joblib.dump(model, model_path)
    print(f"💾 Model saved → {model_path}")

    return model


# ==========================================
# TRAIN ANOMALY DETECTION MODEL
# Isolation Forest
# ==========================================

def train_anomaly_model(df):
    print("\n" + "="*50)
    print("🔧 Training Anomaly Detection Model...")
    print("="*50)

    # Features for anomaly detection
    feature_cols = [
        'food',
        'rent',
        'transport',
        'entertainment',
        'shopping',
        'utilities',
        'healthcare',
        'education',
        'total_expenses',
        'savings_rate'
    ]

    X = df[feature_cols].values

    # Train Isolation Forest
    # contamination = expected proportion of anomalies
    model = IsolationForest(
        n_estimators=100,
        contamination=0.1,
        random_state=42,
        max_samples='auto'
    )
    model.fit(X)

    # Test on training data
    predictions = model.predict(X)
    anomaly_count = np.sum(predictions == -1)
    normal_count = np.sum(predictions == 1)

    print(f"✅ Model trained successfully!")
    print(f"🔍 Normal samples  : {normal_count}")
    print(f"⚠️  Anomaly samples : {anomaly_count}")
    print(f"📊 Anomaly rate    : "
          f"{anomaly_count/len(X)*100:.1f}%")

    # Save feature names with model
    model.feature_names = feature_cols

    # Save model
    model_path = os.path.join(
        MODELS_DIR, 'anomaly_model.pkl')
    joblib.dump(model, model_path)
    print(f"💾 Model saved → {model_path}")

    return model


# ==========================================
# TRAIN FINANCIAL HEALTH MODEL
# Random Forest Classifier
# ==========================================

def train_health_model(df):
    print("\n" + "="*50)
    print("🔧 Training Financial Health Score Model...")
    print("="*50)

    # Features for health classification
    feature_cols = [
        'income',
        'total_expenses',
        'savings',
        'savings_rate',
        'food',
        'rent',
        'transport',
        'entertainment',
        'shopping'
    ]

    target_col = 'health_score'

    # Encode target labels
    le = LabelEncoder()
    df['health_encoded'] = le.fit_transform(
        df[target_col])

    print(f"📋 Health classes  : {list(le.classes_)}")
    print(f"🔢 Class mapping   : "
          f"{dict(zip(le.classes_, le.transform(le.classes_)))}")

    # Prepare data
    X = df[feature_cols].values
    y = df['health_encoded'].values

    # Train/test split
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42)

    # Train Random Forest
    model = RandomForestClassifier(
        n_estimators=100,
        max_depth=10,
        random_state=42,
        class_weight='balanced'
    )
    model.fit(X_train, y_train)

    # Evaluate
    y_pred = model.predict(X_test)
    accuracy = accuracy_score(y_test, y_pred)

    print(f"✅ Model trained successfully!")
    print(f"🎯 Accuracy: {accuracy:.4f} "
          f"({accuracy*100:.1f}%)")
    print(f"\n📊 Classification Report:")
    print(classification_report(
        y_test, y_pred,
        target_names=le.classes_,
        zero_division=0))

    # Save feature names with model
    model.feature_names = feature_cols
    model.label_encoder = le

    # Save model and encoder
    model_path = os.path.join(
        MODELS_DIR, 'health_model.pkl')
    encoder_path = os.path.join(
        MODELS_DIR, 'label_encoder.pkl')

    joblib.dump(model, model_path)
    joblib.dump(le, encoder_path)

    print(f"💾 Model saved   → {model_path}")
    print(f"💾 Encoder saved → {encoder_path}")

    return model, le


# ==========================================
# VERIFY SAVED MODELS
# ==========================================

def verify_models():
    print("\n" + "="*50)
    print("🔍 Verifying saved models...")
    print("="*50)

    model_files = [
        'expense_model.pkl',
        'anomaly_model.pkl',
        'health_model.pkl',
        'label_encoder.pkl'
    ]

    all_ok = True
    for model_file in model_files:
        path = os.path.join(MODELS_DIR, model_file)
        if os.path.exists(path):
            size = os.path.getsize(path)
            print(f"✅ {model_file:25s} "
                  f"({size:,} bytes)")
        else:
            print(f"❌ {model_file} — NOT FOUND!")
            all_ok = False

    return all_ok


# ==========================================
# MAIN TRAINING PIPELINE
# ==========================================

def main():
    print("\n" + "="*50)
    print("🚀 Financial Planning ML Training Pipeline")
    print("="*50)

    # Step 1: Load data
    df = load_data()

    # Step 2: Basic data info
    print(f"\n📊 Data Summary:")
    print(f"   Users          : {df['user_id'].nunique()}")
    print(f"   Months         : {df['month'].nunique()}")
    print(f"   Income range   : "
          f"₹{df['income'].min():,} — "
          f"₹{df['income'].max():,}")
    print(f"   Expense range  : "
          f"₹{df['total_expenses'].min():,} — "
          f"₹{df['total_expenses'].max():,}")
    print(f"   Health classes : "
          f"{df['health_score'].value_counts().to_dict()}")

    # Step 3: Train all models
    expense_model = train_expense_model(df)
    anomaly_model = train_anomaly_model(df)
    health_model, label_encoder = train_health_model(df)

    # Step 4: Verify models saved
    all_ok = verify_models()

    # Step 5: Summary
    print("\n" + "="*50)
    if all_ok:
        print("🎉 All models trained and saved successfully!")
        print("▶  Now run: python app.py")
    else:
        print("⚠️  Some models failed to save.")
        print("    Check errors above.")
    print("="*50 + "\n")


if __name__ == '__main__':
    main()