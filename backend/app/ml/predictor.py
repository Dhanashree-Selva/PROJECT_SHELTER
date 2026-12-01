"""Inference and Demand Estimation Service.
Loads the trained Random Forest model and applies transparent humanitarian standards
(Sphere Project: 3.0 L water/person/day, 1.0 MRE pack/person/day, 1 medical kit / 10 displaced)
to calculate resource deficits and sector-wise demand distributions.
"""

import json
from pathlib import Path
from typing import List, Dict, Any, Optional
import joblib
import numpy as np
import pandas as pd

from app.schemas.demand import (
    DemandPredictionRequest,
    DemandPredictionResponse,
    HumanitarianRequirements,
    UnmetDemandAnalysis,
    CommodityBalance,
    SectorDemandItem,
    ModelMetadata,
    ModelEvaluationMetrics,
)
from app.data.sample_data import SECTORS_DATA

ML_DIR = Path(__file__).resolve().parent
SAVED_MODELS_DIR = ML_DIR / "saved_models"
MODEL_PATH = SAVED_MODELS_DIR / "displacement_model.joblib"
METRICS_PATH = SAVED_MODELS_DIR / "metrics.json"

_cached_model = None
_cached_metrics = None


def get_model():
    """Lazily load and cache the trained Scikit-Learn pipeline."""
    global _cached_model
    if _cached_model is None:
        if not MODEL_PATH.exists():
            from app.ml.train import train_and_evaluate_model
            train_and_evaluate_model()
        _cached_model = joblib.load(MODEL_PATH)
    return _cached_model


def get_metrics() -> Dict[str, Any]:
    """Retrieve evaluated performance metrics from disk."""
    global _cached_metrics
    if _cached_metrics is None:
        if not METRICS_PATH.exists():
            from app.ml.train import train_and_evaluate_model
            train_and_evaluate_model()
        with open(METRICS_PATH, "r", encoding="utf-8") as f:
            _cached_metrics = json.load(f)
    return _cached_metrics


def predict_demand(request: DemandPredictionRequest) -> DemandPredictionResponse:
    """Predict displaced population and calculate unmet humanitarian resource requirements."""
    model = get_model()
    metrics = get_metrics()

    # 1. Prepare single-row DataFrame for Scikit-Learn pipeline
    input_data = pd.DataFrame([{
        "disaster_type": request.disaster_type,
        "severity": request.severity,
        "affected_population": request.affected_population,
        "rainfall_intensity_mm": request.rainfall_intensity_mm,
        "forecast_duration_hours": request.forecast_duration_hours,
        "coastal_proximity_km": request.coastal_proximity_km or 8.5,
        "terrain_elevation_m": request.terrain_elevation_m or 12.0,
    }])

    # 2. Predict displaced population via Random Forest pipeline
    raw_prediction = model.predict(input_data)[0]
    predicted_displaced = int(np.clip(round(raw_prediction), 10, request.affected_population))
    displacement_rate_pct = round((predicted_displaced / request.affected_population) * 100, 2)

    # 3. Transparent Humanitarian Resource Calculations (Sphere Standards)
    forecast_days = max(0.5, request.forecast_duration_hours / 24.0)

    # Water: 3.0 Liters per person per day
    water_daily_quota = 3.0
    water_total = int(round(predicted_displaced * water_daily_quota * forecast_days))

    # Food: 1 MRE survival pack per person per day
    food_daily_quota = 1.0
    food_total = int(round(predicted_displaced * food_daily_quota * forecast_days))

    # Medical: 1 Emergency Kit per 10 displaced individuals
    medicine_total = int(round(predicted_displaced / 10.0))

    humanitarian_reqs = HumanitarianRequirements(
        water_liters_total=water_total,
        water_daily_quota_per_person=water_daily_quota,
        food_rations_total=food_total,
        food_daily_quota_per_person=food_daily_quota,
        medicine_kits_total=medicine_total,
        medicine_ratio="1 Emergency Kit per 10 displaced individuals",
        calculation_basis=f"Sphere Project Humanitarian Standards ({request.forecast_duration_hours:.0f}h Operational Horizon)"
    )

    # 4. Unmet Demand Analysis based on Available Inventory
    def calculate_commodity_balance(required: int, available: int) -> CommodityBalance:
        unmet = max(0, required - available)
        pct = round((available / required) * 100, 1) if required > 0 else 100.0
        pct = min(100.0, pct)
        if unmet > 0:
            status = "Deficit"
        elif available > required:
            status = "Surplus"
        else:
            status = "Balanced"
        return CommodityBalance(
            required=required,
            available=available,
            unmet_deficit=unmet,
            fulfillment_pct=pct,
            status=status
        )

    inv = request.available_inventory
    unmet_analysis = UnmetDemandAnalysis(
        water_liters=calculate_commodity_balance(water_total, inv.water_liters),
        food_rations=calculate_commodity_balance(food_total, inv.food_rations),
        medicine_kits=calculate_commodity_balance(medicine_total, inv.medicine_kits),
    )

    # 5. Sector-Wise Demand Breakdown
    # Use supplied sectors or load default active district sectors
    sector_sources = []
    if request.sectors and len(request.sectors) > 0:
        for s in request.sectors:
            sector_sources.append({
                "id": s.id,
                "name": s.name,
                "population": s.population,
                "vulnerability": s.vulnerability_score or 50,
                "assigned_relief_center": s.assigned_relief_center
            })
    else:
        for s in SECTORS_DATA:
            sector_sources.append({
                "id": s["id"],
                "name": s["name"],
                "population": s["population"],
                "vulnerability": s["vulnerability_index"],
                "assigned_relief_center": s["assigned_relief_center"]
            })

    total_sector_pop = sum(s["population"] for s in sector_sources) or 1
    sector_items: List[SectorDemandItem] = []

    for s in sector_sources:
        # Weighted proportional share of total displaced population
        weight = (s["population"] / total_sector_pop) * (s["vulnerability"] / 50.0)
        norm_factor = s["population"] / total_sector_pop
        # Blend demographic share with vulnerability multiplier
        blended_share = (weight * 0.4) + (norm_factor * 0.6)
        sec_displaced = int(round(predicted_displaced * blended_share))
        sec_displaced = min(sec_displaced, s["population"])

        sec_water = int(round(sec_displaced * water_daily_quota * forecast_days))
        sec_food = int(round(sec_displaced * food_daily_quota * forecast_days))
        sec_meds = int(round(sec_displaced / 10.0))

        if s["vulnerability"] >= 80:
            urgency = "P1 - Critical Priority"
        elif s["vulnerability"] >= 60:
            urgency = "P2 - High Priority"
        else:
            urgency = "P3 - Moderate Priority"

        sector_items.append(SectorDemandItem(
            sector_id=s["id"],
            sector_name=s["name"],
            population=s["population"],
            predicted_displaced=sec_displaced,
            water_required_liters=sec_water,
            food_required_rations=sec_food,
            medicine_kits_required=sec_meds,
            assigned_relief_center=s["assigned_relief_center"],
            urgency_priority=urgency
        ))

    # 6. Model Metadata
    model_metadata = ModelMetadata(
        algorithm="RandomForestRegressor (Scikit-Learn)",
        n_estimators=metrics.get("n_estimators", 100),
        max_depth=metrics.get("max_depth", 12),
        evaluation_metrics=ModelEvaluationMetrics(
            mae=metrics.get("mae", 0.0),
            rmse=metrics.get("rmse", 0.0),
            r2_score=metrics.get("r2_score", 0.0)
        ),
        training_sample_size=metrics.get("train_samples", 2000),
        dataset_type="Synthetic reproducible disaster training dataset (seed=42).",
        operational_notice=(
            "Synthetic Simulation Model: Trained on synthetic disaster training vectors for rapid demonstration "
            "and software architecture benchmarking. Not clinically or operationally certified for live catastrophe response."
        )
    )

    return DemandPredictionResponse(
        disaster_type=request.disaster_type,
        severity=request.severity,
        affected_population=request.affected_population,
        rainfall_intensity_mm=request.rainfall_intensity_mm,
        forecast_duration_hours=request.forecast_duration_hours,
        predicted_displaced_population=predicted_displaced,
        displacement_rate_pct=displacement_rate_pct,
        humanitarian_requirements=humanitarian_reqs,
        unmet_demand_analysis=unmet_analysis,
        sector_demands=sector_items,
        model_metadata=model_metadata
    )

