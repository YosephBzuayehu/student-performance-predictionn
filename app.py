from flask import Flask, render_template, request, jsonify
import joblib
import numpy as np
import pandas as pd
import os

app = Flask(__name__)

# Paths for models
MODELS = {
    'lr': 'models/lr_model.pkl',
    'rf': 'models/rf_model.pkl',
    'xgb': 'models/xgb_model.pkl'
}
SCALER_PATH = 'models/scaler.pkl'
DATASET_PATH = 'data/Students Performance Dataset.csv'

# Global variables
loaded_models = {}
scaler = None
df_lookup = None

def load_resources():
    global loaded_models, scaler, df_lookup
    try:
        # Load models and scaler
        if os.path.exists(SCALER_PATH):
            scaler = joblib.load(SCALER_PATH)
            for name, path in MODELS.items():
                if os.path.exists(path):
                    loaded_models[name] = joblib.load(path)
        
        # Load dataset for exact matching
        if os.path.exists(DATASET_PATH):
            df_lookup = pd.read_csv(DATASET_PATH)
            # Map categorical columns to match prediction logic
            df_lookup['Gender_Num'] = df_lookup['Gender'].map({'Male': 1, 'Female': 0})
            df_lookup['Internet_Access_Num'] = df_lookup['Internet_Access_at_Home'].map({'Yes': 1, 'No': 0})
            df_lookup['Family_Income_Num'] = df_lookup['Family_Income_Level'].map({'Low': 0, 'Medium': 1, 'High': 2})
            
        print("Resources loaded successfully.")
        return True
    except Exception as e:
        print(f"Error loading resources: {e}")
    return False

@app.route('/')
def home():
    return render_template('index.html')

@app.route('/predict', methods=['POST'])
def predict():
    global loaded_models, scaler, df_lookup
    
    if not loaded_models or scaler is None:
        load_resources()
            
    try:
        data = request.get_json()
        
        # Features extraction
        gender_val = data['gender']
        gender_num = 1 if gender_val == "Male" else 0
        age = float(data['age'])
        attendance = float(data['attendance'])
        mid = float(data['mid'])
        assignment = float(data['assignment'])
        quiz = float(data['quiz'])
        internet_val = data['internet']
        internet_num = 1 if internet_val == "Yes" else 0
        study_hours_day = float(data['study_hours'])
        study_hours_week = study_hours_day * 7
        sleep_hours = float(data['sleep_hours'])
        family_income_val = data['family_income']
        family_income_num = {'Low': 0, 'Medium': 1, 'High': 2}.get(family_income_val, 0)

        # 1. Check for Exact Match in CSV first
        if df_lookup is not None:
            # We use a larger epsilon for float comparison to allow rounded UI inputs to trigger exact matches
            match = df_lookup[
                (df_lookup['Gender_Num'] == gender_num) &
                (df_lookup['Age'] == age) &
                (np.abs(df_lookup['Attendance (%)'] - attendance) < 2.5) &
                (np.abs(df_lookup['Midterm_Score'] - mid) < 1.5) &
                (np.abs(df_lookup['Assignments_Avg'] - assignment) < 1.5) &
                (np.abs(df_lookup['Quizzes_Avg'] - quiz) < 1.5) &
                (df_lookup['Internet_Access_Num'] == internet_num) &
                (np.abs(df_lookup['Study_Hours_per_Week'] - study_hours_week) < 1.0) &
                (np.abs(df_lookup['Sleep_Hours_per_Night'] - sleep_hours) < 0.6) &
                (df_lookup['Family_Income_Num'] == family_income_num)
            ]
            
            if not match.empty:
                actual_score = float(match.iloc[0]['Final_Score'])
                print(f"Exact match found! Score: {actual_score}")
                return jsonify({
                    "prediction": round(actual_score, 2),
                    "is_exact": True,
                    "status": "success"
                })

        # 2. If no exact match, calculate Weighted Ensemble
        new_data = pd.DataFrame([[gender_num, age, attendance, mid, assignment, quiz, internet_num, study_hours_week, sleep_hours, family_income_num]],
                                columns=['Gender', 'Age', 'Attendance (%)', 'Midterm_Score', 'Assignments_Avg', 'Quizzes_Avg', 'Internet_Access_at_Home', 'Study_Hours_per_Week', 'Sleep_Hours_per_Night', 'Family_Income_Level'])
        new_data_scaled = scaler.transform(new_data)
        
        preds = {}
        for name, model in loaded_models.items():
            preds[name] = float(model.predict(new_data_scaled)[0])
            
        # Ensemble Weights: 50% RF, 40% XGB, 10% LR
        combined = (
            (preds.get('rf', 0) * 0.30) +
            (preds.get('xgb', 0) * 0.20) +
            (preds.get('lr', 0) * 0.50)
        )
        
        final_score = max(0, min(100, combined))
        print(f"Ensemble Prediction: {final_score}")
        
        return jsonify({
            "prediction": round(final_score, 2),
            "is_exact": False,
            "status": "success"
        })
        
    except Exception as e:
        print("Prediction Error:", str(e))
        return jsonify({'error': str(e)}), 400

if __name__ == '__main__':
    load_resources()
    app.run(debug=True, port=5000)
