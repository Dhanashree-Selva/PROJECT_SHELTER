"""Module 2: Road Network Status, Flood Accessibility & Bypass Routing Routes."""

from typing import Optional
from fastapi import APIRouter, Query, status

from app.schemas.roads import (
    RoadListResponse,
    RoadSegmentResponse,
    RouteAnalysisRequest,
    RouteAnalysisResponse,
    ConvoyListResponse,
    ConvoyRerouteRequest,
    ConvoyRerouteResponse,
)
from app.services.road_routing import (
    get_road_network_status,
    get_road_by_id,
    analyze_route,
    list_convoys,
    reroute_convoy,
)

router = APIRouter(prefix="/roads", tags=["Road Network & Routing"])


@router.get(
    "/status",
    response_model=RoadListResponse,
    status_code=status.HTTP_200_OK,
    summary="List Road Network Flood & Passability Status",
    description="Returns arterial road segment conditions, standing water depths, risk scores, and AI bypass recommendations. Supports filtering by status category (SUBMERGED, RISK, PASSABLE) and search text.",
)
async def get_roads_status(
    status_filter: Optional[str] = Query(
        default=None,
        alias="status",
        description="Filter by road category: ALL, SUBMERGED, RISK, or PASSABLE",
    ),
    search: Optional[str] = Query(
        default=None,
        description="Search substring across road ID, name, segment, or bypass route",
    ),
) -> RoadListResponse:
    """Retrieve arterial road status summary and filtered segment records."""
    return get_road_network_status(status_filter=status_filter, search=search)


@router.get(
    "/convoys",
    response_model=ConvoyListResponse,
    status_code=status.HTTP_200_OK,
    summary="List Active Relief Convoys",
    description="Returns active ground, air, and marine convoys with route conditions and assigned road segments.",
)
async def get_active_convoys(
    status_filter: Optional[str] = Query(
        default=None,
        alias="status",
        description="Filter by convoy status: ALL, TRANSIT, REROUTED, DELIVERED",
    ),
) -> ConvoyListResponse:
    """Retrieve active emergency delivery fleet telemetry."""
    return list_convoys(status_filter=status_filter)


@router.post(
    "/analyze-route",
    response_model=RouteAnalysisResponse,
    status_code=status.HTTP_200_OK,
    summary="Compute Flood-Aware Optimal Route",
    description=(
        "Uses Dijkstra's shortest-time algorithm over the district road network graph, accounting for "
        "standing water depths, bridge weight limits, vehicle clearance class, and optional storm surge simulation."
    ),
)
async def compute_optimal_route(request: RouteAnalysisRequest) -> RouteAnalysisResponse:
    """Calculate the fastest safe corridor between origin and destination nodes."""
    return analyze_route(request)


@router.post(
    "/reroute",
    response_model=ConvoyRerouteResponse,
    status_code=status.HTTP_200_OK,
    summary="Reroute Ground Convoy Around Blocked Roads",
    description="Computes a new flood-safe route for an active ground convoy and updates its assigned road path and ETA.",
)
async def issue_convoy_reroute(request: ConvoyRerouteRequest) -> ConvoyRerouteResponse:
    """Recalculate bypass path and update convoy routing telemetry."""
    return reroute_convoy(request)


@router.get(
    "/{road_id}",
    response_model=RoadSegmentResponse,
    status_code=status.HTTP_200_OK,
    summary="Get Specific Road Segment Telemetry",
    description="Returns full telemetry, bridge clearance limits, and elevation profile for a single road segment.",
)
async def get_road_segment(road_id: str) -> RoadSegmentResponse:
    """Retrieve detailed record for a single road segment by ID."""
    return get_road_by_id(road_id)
