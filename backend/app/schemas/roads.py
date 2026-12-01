"""Pydantic v2 schemas for Module 2: Road Network & Route Flood Analysis."""

from typing import List, Optional, Literal
from pydantic import BaseModel, Field


class ElevationPoint(BaseModel):
    """Topographic elevation and water depth sample along a road segment."""
    km: float = Field(..., description="Distance marker in kilometers")
    elevation_m: float = Field(..., description="Road deck elevation above sea level (meters)")
    water_m: float = Field(..., description="Observed or projected standing water depth (meters)")


class RoadSegmentResponse(BaseModel):
    """Detailed telemetry and passability status for an arterial road segment."""
    id: str = Field(..., description="Road segment identifier", examples=["RD-01"])
    name: str = Field(..., description="Highway or corridor name")
    segment: str = Field(..., description="Milepost or corridor bounds")
    from_node: str = Field(..., description="Graph start node ID")
    to_node: str = Field(..., description="Graph end node ID")
    distance_km: float = Field(..., description="Segment length in kilometers")
    base_time_min: float = Field(..., description="Dry-condition travel time in minutes")
    status: str = Field(..., description="Human-readable road condition status")
    status_category: str = Field(..., description="Category: SUBMERGED, RISK, or PASSABLE")
    risk_score: int = Field(..., ge=0, le=100, description="Flood/structural vulnerability score (0-100)")
    water_depth: str = Field(..., description="Descriptive water depth or damage note")
    water_depth_m: float = Field(..., ge=0.0, description="Numeric water depth in meters")
    max_vehicle_weight_tons: float = Field(..., description="Maximum safe axle/gross vehicle load in metric tons")
    amphibious_passable: bool = Field(..., description="Whether amphibious rescue vehicles can traverse")
    elevation_m: float = Field(..., description="Minimum road elevation in meters")
    ai_recommendation: str = Field(..., description="Operational routing directive")
    clearing_eta: str = Field(..., description="Estimated clearance or tidal restriction window")
    bypass_available: bool = Field(..., description="Whether a designated bypass exists")
    bypass_road_id: Optional[str] = Field(None, description="Alternate road segment ID if applicable")
    bypass_name: str = Field(..., description="Alternate route descriptor")
    elevation_profile: List[ElevationPoint] = Field(default_factory=list)


class RoadNetworkSummary(BaseModel):
    """Aggregated counts of road segment conditions."""
    total_segments: int
    passable_count: int
    high_risk_count: int
    impassable_count: int


class RoadListResponse(BaseModel):
    """Response envelope for road network status listing."""
    summary: RoadNetworkSummary
    total: int
    roads: List[RoadSegmentResponse]


class RoadNodeInfo(BaseModel):
    """Logistics node metadata for route planning."""
    id: str
    name: str
    type: str
    lat: float
    lng: float


class RouteAnalysisRequest(BaseModel):
    """Request parameters for flood-aware shortest path calculation."""
    origin_id: str = Field(..., description="Starting node ID (e.g. HUB-CENTRAL)", examples=["HUB-CENTRAL"])
    destination_id: str = Field(..., description="Destination node ID (e.g. SEC-01)", examples=["SEC-01"])
    vehicle_type: Literal["standard_truck", "heavy_truck", "amphibious"] = Field(
        default="standard_truck",
        description="Vehicle class determining water depth & bridge weight limits"
    )
    avoid_road_ids: List[str] = Field(
        default_factory=list,
        description="Optional explicit road segment IDs to block/avoid"
    )
    simulated_water_surge_m: float = Field(
        default=0.0,
        ge=0.0,
        le=2.5,
        description="Additional storm surge water depth (meters) to simulate pre-impact cutoffs"
    )


class RouteStep(BaseModel):
    """Single road traversal step inside a calculated route."""
    road_id: str
    road_name: str
    from_node: str
    to_node: str
    distance_km: float
    effective_time_min: float
    projected_water_depth_m: float
    risk_score: int
    status: str


class RouteAnalysisResponse(BaseModel):
    """Flood-aware shortest-path calculation result."""
    origin: RoadNodeInfo
    destination: RoadNodeInfo
    vehicle_type: str
    simulated_water_surge_m: float
    reachable: bool
    total_distance_km: float
    estimated_time_min: float
    max_segment_risk: int
    average_route_risk: float
    path_nodes: List[str]
    steps: List[RouteStep]
    blocked_segments_avoided: List[str]
    advisory: str


class ConvoyRerouteRequest(BaseModel):
    """Request to reroute an active ground convoy around compromised roads."""
    convoy_id: str = Field(..., description="Active convoy identifier (e.g. CNV-805)", examples=["CNV-805"])
    avoid_road_ids: List[str] = Field(
        default_factory=list,
        description="Road segment IDs to avoid during rerouting"
    )
    destination_id: Optional[str] = Field(
        default=None,
        description="Optional override destination node ID"
    )
    simulated_water_surge_m: float = Field(default=0.0, ge=0.0, le=2.5)


class ConvoyStatusResponse(BaseModel):
    """Telemetry record for an emergency supply convoy."""
    id: str
    callsign: str
    vehicle_type: str
    type_label: str
    origin_node: str
    origin: str
    destination_node: str
    destination: str
    cargo: str
    status: str
    progress: int
    speed_kmh: str
    eta_minutes: int
    eta: str
    assigned_road_ids: List[str]
    route_condition: str
    driver_lead: str
    urgency: str


class ConvoyListResponse(BaseModel):
    """Response envelope for active convoys."""
    total: int
    convoys: List[ConvoyStatusResponse]


class ConvoyRerouteResponse(BaseModel):
    """Result of issuing an AI bypass reroute directive to a convoy."""
    convoy_id: str
    callsign: str
    previous_road_ids: List[str]
    new_road_ids: List[str]
    path_nodes: List[str]
    total_distance_km: float
    revised_eta_minutes: int
    status: str
    blocked_segments_avoided: List[str]
    advisory: str
