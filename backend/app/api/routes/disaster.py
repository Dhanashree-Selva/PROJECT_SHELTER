"""Disaster Scenario Monitoring Routes."""

from fastapi import APIRouter, status
from app.data.sample_data import CURRENT_DISASTER
from app.schemas.disaster import DisasterCurrentResponse

router = APIRouter(prefix="/disaster", tags=["Disaster Monitoring"])


@router.get(
    "/current",
    response_model=DisasterCurrentResponse,
    status_code=status.HTTP_200_OK,
    summary="Get Active Disaster Monitoring Status",
    description="Returns real-time status of the active disaster scenario (Cyclone & Flash Flood 'VARDAN'), including landfall ETA, meteorological metrics, and evacuation progress.",
)
async def get_current_disaster() -> DisasterCurrentResponse:
    """Retrieve active disaster event telemetry and severity classification."""
    return DisasterCurrentResponse(**CURRENT_DISASTER)

