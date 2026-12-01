"""Training pipeline for PROJECT SHELTER Displacement Prediction Model.
Generates reproducible synthetic training data, fits a Random Forest regression pipeline,
evaluates real performance metrics (MAE, RMSE, R²), and persists artifacts.

NOTE ON DATASET:
The training dataset is explicitly SYNTHETIC. It was generated using deterministic
hydrological and demographic heuristics with stochastic Gaussian perturbation.
It is intended for prototype architecture, software integration, and simulation benchmarking,
and must NOT be claimed as validated for operational field disaster deployments without real empirical data.
"""

import json
from pathlib import Path
import numpy as np
import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.ensemble import RandomForestRegressor
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler
import joblib

# Paths
ML_DIR = Path(__file__).resolve().parent
SAVED_MODELS_DIR = ML_DIR / "saved_models"
SAVED_MODELS_DIR.mkdir(parents=True, exist_ok=True)

MODEL_PATH = SAVED_MODELS_DIR / "displacement_model.joblib"
METRICS_PATH = SAVED_MODELS_DIR / "metrics.json"
SAMPLE_DATA_PATH = SAVED_MODELS_DIR / "synthetic_training_data_sample.csv"


def generate_synthetic_disaster_dataset(n_samples: int = 2000, random_state: int = 42) -> pd.DataFrame:
    """Generates synthetic disaster training data with reproducible statistical distributions."""
    np.random.seed(random_state)

    disaster_types = ["Cyclone", "Flood", "Storm Surge", "Tsunami"]
    severities = ["Critical", "High", "Moderate", "Low"]

    types_arr = np.random.choice(disaster_types, size=n_samples, p=[0.40, 0.35, 0.15, 0.10])
    severities_arr = np.random.choice(severities, size=n_samples, p=[0.30, 0.35, 0.25, 0.10])
    affected_pop = np.random.randint(5000, 350000, size=n_samples)
    rainfall_mm = np.random.uniform(20.0, 550.0, size=n_samples)
    forecast_hours = np.random.choice([24.0, 48.0, 72.0, 96.0, 120.0], size=n_samples)
    coastal_dist_km = np.random.uniform(0.5, 60.0, size=n_samples)
    elevation_m = np.random.uniform(1.0, 150.0, size=n_samples)

    # Deterministic displacement baseline with stochastic perturbation
    severity_weights = {"Critical": 0.58, "High": 0.40, "Moderate": 0.22, "Low": 0.08}
    type_weights = {"Tsunami": 0.20, "Cyclone": 0.12, "Storm Surge": 0.14, "Flood": 0.08}

    base_ratios = np.array([severity_weights[s] for s in severities_arr])
    type_ratios = np.array([type_weights[t] for t in types_arr])
    rainfall_ratios = np.clip((rainfall_mm / 600.0) * 0.20, 0.0, 0.25)
    elevation_damping = np.clip((elevation_m / 200.0) * 0.12, 0.0, 0.15)
    distance_damping = np.clip((coastal_dist_km / 80.0) * 0.10, 0.0, 0.12)

    # Combined displacement ratio: sum of risk drivers minus terrain buffers
    noise = np.random.normal(0, 0.03, size=n_samples)
    composite_ratio = base_ratios + type_ratios + rainfall_ratios - elevation_damping - distance_damping + noise
    composite_ratio = np.clip(composite_ratio, 0.04, 0.95)

    displaced_pop = np.round(affected_pop * composite_ratio).astype(int)

    df = pd.DataFrame({
        "disaster_type": types_arr,
        "severity": severities_arr,
        "affected_population": affected_pop,
        "rainfall_intensity_mm": np.round(rainfall_mm, 1),
        "forecast_duration_hours": forecast_hours,
        "coastal_proximity_km": np.round(coastal_dist_km, 2),
        "terrain_elevation_m": np.round(elevation_m, 1),
        "displaced_population": displaced_pop
    })

    return df


def train_and_evaluate_model():
    """Builds preprocessor pipeline, fits Random Forest, evaluates metrics, and saves model."""
    print("Generating synthetic disaster displacement dataset...")
    df = generate_synthetic_disaster_dataset(n_samples=2500, random_state=42)

    # Save a sample for auditing
    df.head(50).to_csv(SAMPLE_DATA_PATH, index=False)
    print(f"Saved dataset sample preview to: {SAMPLE_DATA_PATH}")

    # Feature splits
    feature_cols = [
        "disaster_type",
        "severity",
        "affected_population",
        "rainfall_intensity_mm",
        "forecast_duration_hours",
        "coastal_proximity_km",
        "terrain_elevation_m"
    ]
    target_col = "displaced_population"

    X = df[feature_cols]
    y = df[target_col]

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.20, random_state=42
    )

    categorical_features = ["disaster_type", "severity"]
    numeric_features = [
        "affected_population",
        "rainfall_intensity_mm",
        "forecast_duration_hours",
        "coastal_proximity_km",
        "terrain_elevation_m"
    ]

    # Preprocessing pipeline
    preprocessor = ColumnTransformer(
        transformers=[
            ("num", StandardScaler(), numeric_features),
            ("cat", OneHotEncoder(handle_unknown="ignore"), categorical_features),
        ]
    )

    # Random Forest Regressor
    model = RandomForestRegressor(
        n_estimators=100,
        max_depth=12,
        min_samples_split=4,
        random_state=42,
        n_jobs=-1
    )

    pipeline = Pipeline(steps=[
        ("preprocessor", preprocessor),
        ("regressor", model)
    ])

    print("Training Random Forest regression pipeline...")
    pipeline.fit(X_train, y_train)

    print("Evaluating model predictions on test partition...")
    y_pred = pipeline.predict(X_test)

    # Compute actual truthful evaluation metrics
    mae = float(mean_absolute_error(y_test, y_pred))
    rmse = float(np.sqrt(mean_squared_error(y_test, y_pred)))
    r2 = float(r2_score(y_test, y_pred))

    metrics = {
        "model_name": "RandomForestRegressor",
        "n_estimators": 100,
        "max_depth": 12,
        "train_samples": len(X_train),
        "test_samples": len(X_test),
        "mae": round(mae, 2),
        "rmse": round(rmse, 2),
        "r2_score": round(r2, 4),
        "dataset_notice": (
            "Model trained on synthetic disaster scenarios for simulation benchmarking. "
            "Data generated with reproducible seed=42 using demographic and hydrological functions."
        )
    }

    # Save trained model pipeline and evaluation metrics
    joblib.dump(pipeline, MODEL_PATH)
    with open(METRICS_PATH, "w", encoding="utf-8") as f:
        json.dump(metrics, f, indent=2)

    print("\n" + "=" * 60)
    print("MODEL EVALUATION RESULTS (Test Set Evaluation)")
    print("=" * 60)
    print(f"Mean Absolute Error (MAE):     {mae:,.2f} civilians")
    print(f"Root Mean Squared Error (RMSE): {rmse:,.2f} civilians")
    print(f"Coefficient of Determination (R²): {r2:.4f}")
    print(f"Model successfully saved to:   {MODEL_PATH}")
    print(f"Metrics saved to:              {METRICS_PATH}")
    print("=" * 60 + "\n")

    return metrics


if __name__ == "__main__":
    train_and_evaluate_model()

