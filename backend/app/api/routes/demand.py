"""AI Disaster Demand Prediction Route Module."""

from fastapi import APIRouter, HTTPException, status
from app.schemas.demand import DemandPredictionRequest, DemandPredictionResponse
from app.ml.predictor import predict_demand

router = APIRouter(prefix="/demand", tags=["AI Demand Prediction"])


@router.post(
    "/predict",
    response_model=DemandPredictionResponse,
    status_code=status.HTTP_200_OK,
    summary="Predict Disaster Displacement & Humanitarian Demand",
    description=(
        "Accepts disaster parameters (type, severity, population, rainfall, forecast horizon, inventory), "
        "predicts civilian displacement using a Random Forest regressor, applies Sphere humanitarian standards "
        "for water/food/medicine estimation, calculates warehouse inventory deficits, and outputs sector-level demands."
    ),
)
async def predict_disaster_demand(request: DemandPredictionRequest) -> DemandPredictionResponse:
    """Execute machine learning displacement prediction and humanitarian shortfall analysis."""
    try:
        response = predict_demand(request)
        return response
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Demand prediction inference error: {str(e)}"
        )

