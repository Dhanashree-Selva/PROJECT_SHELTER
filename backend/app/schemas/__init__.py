"""Pydantic schemas for request and response data models."""

from pydantic import BaseModel, Field

from app.schemas.disaster import (
    DisasterCurrentResponse,
    MetricsOverviewResponse,
    AffectedPopulationDetail,
    CommodityMetricDetail,
    SectorResponse,
    SectorPredictedDemand,
    SectorListResponse,
    ShelterResponse,
    ShelterCoordinates,
    ShelterInventory,
    ShelterListResponse,
)

from app.schemas.demand import (
    DemandPredictionRequest,
    DemandPredictionResponse,
    AvailableInventoryInput,
    SectorDemandInput,
    ModelEvaluationMetrics,
    ModelMetadata,
    CommodityBalance,
    UnmetDemandAnalysis,
    HumanitarianRequirements,
    SectorDemandItem,
)

from app.schemas.roads import (
    ElevationPoint,
    RoadSegmentResponse,
    RoadNetworkSummary,
    RoadListResponse,
    RoadNodeInfo,
    RouteAnalysisRequest,
    RouteStep,
    RouteAnalysisResponse,
    ConvoyRerouteRequest,
    ConvoyStatusResponse,
    ConvoyListResponse,
    ConvoyRerouteResponse,
)

from app.schemas.allocation import (
    HubItemStatus,
    SupplyHubResponse,
    SupplyInventoryListResponse,
    InventoryTransferRequest,
    InventoryTransferResponse,
    PriorityLocationResponse,
    PriorityLocationListResponse,
    PriorityDispatchResponse,
    ResourceDistributionResponse,
    AllocationScheduleResponse,
    AllocationOptimizeRequest,
    AllocationOptimizeResponse,
)

from app.schemas.reports import (
    UpdateItemResponse,
    UpdatesListResponse,
    SitrepKpiSummary,
    SitrepSectorAuditItem,
    SitrepReportResponse,
)


class HealthResponse(BaseModel):
    """Schema for API health status check endpoint."""
    app_name: str = Field(..., description="Name of the application", examples=["PROJECT SHELTER API"])
    status: str = Field(..., description="Operational status of the API service", examples=["online"])
    version: str = Field(..., description="Semantic version of the backend service", examples=["0.1.0"])


class ErrorResponse(BaseModel):
    """Standardized schema for error responses."""
    detail: str = Field(..., description="Human-readable error explanation")
    error_code: str = Field(default="INTERNAL_ERROR", description="Machine-readable error classification")


__all__ = [
    "HealthResponse",
    "ErrorResponse",
    "DisasterCurrentResponse",
    "MetricsOverviewResponse",
    "AffectedPopulationDetail",
    "CommodityMetricDetail",
    "SectorResponse",
    "SectorPredictedDemand",
    "SectorListResponse",
    "ShelterResponse",
    "ShelterCoordinates",
    "ShelterInventory",
    "ShelterListResponse",
    "DemandPredictionRequest",
    "DemandPredictionResponse",
    "AvailableInventoryInput",
    "SectorDemandInput",
    "ModelEvaluationMetrics",
    "ModelMetadata",
    "CommodityBalance",
    "UnmetDemandAnalysis",
    "HumanitarianRequirements",
    "SectorDemandItem",
    "ElevationPoint",
    "RoadSegmentResponse",
    "RoadNetworkSummary",
    "RoadListResponse",
    "RoadNodeInfo",
    "RouteAnalysisRequest",
    "RouteStep",
    "RouteAnalysisResponse",
    "ConvoyRerouteRequest",
    "ConvoyStatusResponse",
    "ConvoyListResponse",
    "ConvoyRerouteResponse",
]
