"""Pydantic v2 schemas for the AI Disaster Demand Prediction module."""

from typing import List, Optional
from pydantic import BaseModel, Field, field_validator


class AvailableInventoryInput(BaseModel):
    """Current warehouse / staging depot inventory available for mobilization."""
    water_liters: int = Field(default=0, ge=0, description="Available potable water in liters", examples=[312000])
    food_rations: int = Field(default=0, ge=0, description="Available ready-to-eat ration packs", examples=[64800])
    medicine_kits: int = Field(default=0, ge=0, description="Available emergency trauma & epidemic medical kits", examples=[12300])


class SectorDemandInput(BaseModel):
    """Optional sector definition for sector-wise breakdown."""
    id: str = Field(..., description="Sector identifier", examples=["SEC-01"])
    name: str = Field(..., description="Sector name", examples=["Coastal Haven Delta"])
    population: int = Field(..., gt=0, description="Sector civilian population", examples=[34200])
    vulnerability_score: Optional[int] = Field(default=50, ge=0, le=100, description="Vulnerability score (0-100)")
    assigned_relief_center: Optional[str] = Field(default=None, description="Assigned relief shelter name")


class DemandPredictionRequest(BaseModel):
    """Request payload for AI disaster demand prediction."""
    disaster_type: str = Field(
        default="Cyclone",
        description="Type of disaster (e.g. Cyclone, Flood, Storm Surge, Tsunami)",
        examples=["Cyclone"]
    )
    severity: str = Field(
        default="Critical",
        description="Hazard severity tier: Critical, High, Moderate, Low",
        examples=["Critical"]
    )
    affected_population: int = Field(
        ...,
        gt=0,
        description="Total vulnerable civilian population in the hazard impact zone",
        examples=[148250]
    )
    rainfall_intensity_mm: float = Field(
        default=320.0,
        ge=0.0,
        description="Projected precipitation accumulation in millimeters over 24-72 hours",
        examples=[320.0]
    )
    forecast_duration_hours: float = Field(
        default=72.0,
        gt=0.0,
        le=336.0,
        description="Forecast operational horizon in hours (default 72 hours / 3 days)",
        examples=[72.0]
    )
    coastal_proximity_km: Optional[float] = Field(
        default=8.5,
        ge=0.0,
        description="Average distance from coastline or major river basin in kilometers",
        examples=[8.5]
    )
    terrain_elevation_m: Optional[float] = Field(
        default=12.0,
        ge=0.0,
        description="Mean terrain elevation above sea level in meters",
        examples=[12.0]
    )
    available_inventory: AvailableInventoryInput = Field(
        default_factory=AvailableInventoryInput,
        description="Currently stocked relief supplies"
    )
    sectors: Optional[List[SectorDemandInput]] = Field(
        default=None,
        description="Custom sector breakdown. If omitted, current district sectors are automatically loaded."
    )

    @field_validator("severity")
    @classmethod
    def validate_severity(cls, v: str) -> str:
        valid_tiers = {"critical", "high", "moderate", "low"}
        if v.lower() not in valid_tiers:
            raise ValueError(f"Severity must be one of {valid_tiers}, got '{v}'")
        return v.capitalize()


class ModelEvaluationMetrics(BaseModel):
    """Evaluated performance metrics on test partition of the training dataset."""
    mae: float = Field(..., description="Mean Absolute Error (civilians)")
    rmse: float = Field(..., description="Root Mean Squared Error (civilians)")
    r2_score: float = Field(..., description="Coefficient of determination (R²)")


class ModelMetadata(BaseModel):
    """Model governance and technical specifications."""
    algorithm: str = Field(default="RandomForestRegressor (Scikit-Learn)")
    n_estimators: int = Field(default=100)
    max_depth: Optional[int] = Field(default=10)
    evaluation_metrics: ModelEvaluationMetrics
    training_sample_size: int = Field(default=2000)
    dataset_type: str = Field(
        default="Synthetic simulation dataset generated via transparent hydrological/demographic functions."
    )
    operational_notice: str = Field(
        default="Synthetic Benchmark Model: Trained on reproducible synthetic disaster data for research, logistics simulation, and rapid demonstration. Not validated on real clinical field trials."
    )


class CommodityBalance(BaseModel):
    """Balance sheet for a specific humanitarian commodity."""
    required: int = Field(..., description="Total required units calculated for the horizon")
    available: int = Field(..., description="Supplies currently in storage depots")
    unmet_deficit: int = Field(..., description="Shortfall volume requiring emergency staging")
    fulfillment_pct: float = Field(..., description="Percentage of requirement met by available stock")
    status: str = Field(..., description="Readiness status: Deficit, Balanced, or Surplus")


class UnmetDemandAnalysis(BaseModel):
    """Shortfall and fulfillment metrics across key commodities."""
    water_liters: CommodityBalance
    food_rations: CommodityBalance
    medicine_kits: CommodityBalance


class HumanitarianRequirements(BaseModel):
    """Humanitarian demand estimates calculated using transparent standards."""
    water_liters_total: int = Field(..., description="Total potable water required for duration")
    water_daily_quota_per_person: float = Field(default=3.0, description="Sphere Project survival quota (3.0 L/person/day)")
    food_rations_total: int = Field(..., description="Total packaged MRE meal packs required")
    food_daily_quota_per_person: float = Field(default=1.0, description="Emergency baseline (1 pack/person/day)")
    medicine_kits_total: int = Field(..., description="Total emergency trauma and anti-epidemic kits required")
    medicine_ratio: str = Field(default="1 Emergency Kit per 10 displaced individuals")
    calculation_basis: str = Field(default="Sphere Humanitarian Standards (72-hour survival staging)")


class SectorDemandItem(BaseModel):
    """Sector-level predicted demand breakdown."""
    sector_id: str
    sector_name: str
    population: int
    predicted_displaced: int
    water_required_liters: int
    food_required_rations: int
    medicine_kits_required: int
    assigned_relief_center: Optional[str] = None
    urgency_priority: str


class DemandPredictionResponse(BaseModel):
    """Complete prediction and humanitarian requirement response."""
    disaster_type: str
    severity: str
    affected_population: int
    rainfall_intensity_mm: float
    forecast_duration_hours: float
    predicted_displaced_population: int = Field(..., description="AI predicted number of displaced civilians")
    displacement_rate_pct: float = Field(..., description="Predicted percentage of population displaced")
    humanitarian_requirements: HumanitarianRequirements
    unmet_demand_analysis: UnmetDemandAnalysis
    sector_demands: List[SectorDemandItem]
    model_metadata: ModelMetadata

