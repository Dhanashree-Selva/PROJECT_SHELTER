from fastapi import APIRouter, status
from app.core.config import settings
from app.schemas import HealthResponse

router = APIRouter(prefix="/health", tags=["Health & Diagnostics"])


@router.get(
    "",
    response_model=HealthResponse,
    status_code=status.HTTP_200_OK,
    summary="Health Check",
    description="Returns the operational health status, application name, and version of the PROJECT SHELTER backend API.",
)
async def get_health_status() -> HealthResponse:
    """Check API service health status."""
    return HealthResponse(
        app_name=settings.APP_NAME,
        status="online",
        version=settings.VERSION,
    )

