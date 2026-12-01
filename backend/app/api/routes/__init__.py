"""Central router aggregation for API v1."""

from fastapi import APIRouter
from app.api.routes import (
    health,
    disaster,
    metrics,
    sectors,
    shelters,
    demand,
    roads,
    allocation,
    reports,
)

api_router = APIRouter()

# Register core route modules under API v1
api_router.include_router(health.router)
api_router.include_router(disaster.router)
api_router.include_router(metrics.router)
api_router.include_router(sectors.router)
api_router.include_router(shelters.router)
api_router.include_router(demand.router)
api_router.include_router(roads.router)
api_router.include_router(allocation.router)
api_router.include_router(reports.router)
