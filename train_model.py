import pandas as pd
import numpy as np
import joblib
import os

from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LinearRegression
from sklearn.ensemble import RandomForestRegressor
from xgboost import XGBRegressor
from sklearn.metrics import mean_squared_error, r2_score


def train_models():
    print("Loading data...")
    df = pd.read_csv('data/Students Performance Dataset.csv')

    # Keep required columns
    keep_columns = [
        'Gender', 'Age', 'Attendance (%)',
        'Midterm_Score', 'Assignments_Avg',
        'Quizzes_Avg', 'Internet_Access_at_Home',
        'Study_Hours_per_Week', 'Sleep_Hours_per_Night',
        'Family_Income_Level', 'Final_Score'
    ]
    df = df[keep_columns]

    # Handle missing values
    if df.isnull().values.any():
        print("Missing values found. Dropping rows...")
        df = df.dropna()
    else:
        print("No missing values found.")

    # Encode categorical features
    df['Gender'] = df['Gender'].map({'Male': 1, 'Female': 0})
    df['Internet_Access_at_Home'] = df['Internet_Access_at_Home'].map({'Yes': 1, 'No': 0})
    df['Family_Income_Level'] = df['Family_Income_Level'].map({'Low': 0, 'Medium': 1, 'High': 2})

    # Detect and handle outliers using Interquartile Range (IQR) method
    numerical_columns = [
        'Age', 'Attendance (%)', 'Midterm_Score', 'Assignments_Avg',
        'Quizzes_Avg', 'Study_Hours_per_Week', 'Sleep_Hours_per_Night'
    ]
    
    print("\nDetecting and handling outliers (IQR capping)...")
    for col in numerical_columns:
        Q1 = df[col].quantile(0.25)
        Q3 = df[col].quantile(0.75)
        IQR = Q3 - Q1
        lower_bound = Q1 - 1.5 * IQR
        upper_bound = Q3 + 1.5 * IQR
        
        # Detect outliers
        outliers_mask = (df[col] < lower_bound) | (df[col] > upper_bound)
        num_outliers = outliers_mask.sum()
        
        if num_outliers > 0:
            print(f" - '{col}': Found {num_outliers} outliers. Capping to [{lower_bound:.2f}, {upper_bound:.2f}]")
            df[col] = np.clip(df[col], lower_bound, upper_bound)
        else:
            print(f" - '{col}': No outliers detected.")

    # Features and target
    X = df.drop(columns=['Final_Score'])
    y = df['Final_Score']

    # Split dataset (IMPORTANT PART ADDED)
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42
    )

    # Scaling (fit only on training data)
    scaler = StandardScaler()
    X_train_scaled = scaler.fit_transform(X_train)
    X_test_scaled = scaler.transform(X_test)

    # Models
    models = {
        'lr': LinearRegression(),
        'rf': RandomForestRegressor(n_estimators=500, random_state=42),
        'xgb': XGBRegressor(n_estimators=500, learning_rate=0.01, max_depth=10, random_state=42)
    }

    os.makedirs('models', exist_ok=True)

    print("\nTraining and evaluating models:")
    for name, model in models.items():

        # Train
        model.fit(X_train_scaled, y_train)

        # Predict on TEST set
        preds = model.predict(X_test_scaled)

        mse = mean_squared_error(y_test, preds)
        r2 = r2_score(y_test, preds)

        print(f" - {name.upper()} Model")
        print(f"   MSE: {mse:.4f}")
        print(f"   R2 : {r2:.4f}")

        # Save model
        joblib.dump(model, f'models/{name}_model.pkl')

    # Save scaler
    joblib.dump(scaler, 'models/scaler.pkl')

    print("\nAll models and scaler saved successfully.")


if __name__ == "__main__":
    train_models()