"""Disaster Response Metrics Overview Routes."""

from fastapi import APIRouter, status
from app.data.sample_data import OVERVIEW_METRICS
from app.schemas.disaster import MetricsOverviewResponse

router = APIRouter(prefix="/metrics", tags=["Disaster Metrics"])


@router.get(
    "/overview",
    response_model=MetricsOverviewResponse,
    status_code=status.HTTP_200_OK,
    summary="Get District-Wide Metrics Overview",
    description="Returns consolidated KPIs for affected population, drinking water requirements, food rations, medical kits, and auxiliary relief supplies.",
)
async def get_metrics_overview() -> MetricsOverviewResponse:
    """Retrieve district-level overview metrics and fulfillment deficits."""
    return MetricsOverviewResponse(**OVERVIEW_METRICS)

