"""Pydantic v2 schemas for Module 3: Resource Allocation & Strategic Inventory."""

from typing import List, Optional, Literal, Dict
from pydantic import BaseModel, Field


class HubItemStatus(BaseModel):
    """Inventory line item inside a strategic supply depot."""
    name: str
    on_hand: str
    min_safety: str
    status: str
    pct: int = Field(..., ge=0, le=100)
    reorder_requested: bool = False


class SupplyHubResponse(BaseModel):
    """Strategic supply depot stock summary."""
    hub_id: str
    hub_name: str
    capacity_lvl: str
    status: str
    stock_totals: Dict[str, int]
    items: List[HubItemStatus]


class SupplyInventoryListResponse(BaseModel):
    """Response envelope for regional hub inventory."""
    total_hubs: int
    hubs: List[SupplyHubResponse]


class InventoryTransferRequest(BaseModel):
    """Request to trigger emergency stock replenishment for a warehouse item."""
    hub_id: str = Field(..., description="Target hub ID (e.g. HUB-COASTAL)", examples=["HUB-COASTAL"])
    item_name: str = Field(..., description="Exact item name to replenish", examples=["Bottled Purified Water (5L)"])
    requested_units: int = Field(default=50000, gt=0, description="Quantity to request from strategic reserve")


class InventoryTransferResponse(BaseModel):
    """Confirmation of stock transfer request."""
    hub_id: str
    hub_name: str
    item_name: str
    requested_units: int
    transfer_status: str
    source_depot: str
    message: str


class PriorityLocationResponse(BaseModel):
    """AI-ranked vulnerability intervention zone."""
    rank: int
    id: str
    sector_id: str
    location: str
    urgency_score: int
    risk_factor: str
    bottleneck: str
    immediate_demand: str
    ai_confidence: str
    action_label: str
    status: str
    dispatched: bool = False


class PriorityLocationListResponse(BaseModel):
    """List of ranked priority intervention zones."""
    total: int
    priorities: List[PriorityLocationResponse]


class PriorityDispatchResponse(BaseModel):
    """Confirmation after dispatching an emergency response action for a priority location."""
    priority_id: str
    location: str
    action_label: str
    status: str
    dispatched: bool
    message: str


class DistributionCategorySummary(BaseModel):
    category: str
    target: int
    dispatched: int
    delivered: int
    gap: int


class CategoryShareItem(BaseModel):
    name: str
    value: int
    color: str


class ResourceDistributionResponse(BaseModel):
    """Supply chain throughput summary and category share."""
    summary: List[DistributionCategorySummary]
    category_share: List[CategoryShareItem]
    total_dispatched_pct: float
    total_delivered_pct: float
    supply_gap_pct: float


class AllocationScheduleItem(BaseModel):
    hub: str
    target_center: str
    resource: str
    allocated_qty: str
    urgency_priority: str
    transit_mode: str
    status: str
    deficit_solved_pct: float


class AllocationScheduleResponse(BaseModel):
    """Current stockpile allocation schedule and solver KPIs."""
    deficit_mitigation_rate_pct: float
    transit_efficiency_pct: float
    total_payload_tons: float
    active_high_priority_orders: int
    schedule: List[AllocationScheduleItem]


class AllocationOptimizeRequest(BaseModel):
    """Parameters for running the SciPy Linear Programming supply optimizer."""
    commodity: Literal["water_liters", "food_rations", "medicine_kits", "all"] = Field(
        default="all",
        description="Commodity to optimize or 'all' for full multi-commodity optimization"
    )
    objective: Literal["minimize_latency", "prioritize_critical"] = Field(
        default="prioritize_critical",
        description="Optimization objective weighting"
    )
    hub_ids: Optional[List[str]] = Field(
        default=None,
        description="Optional subset of supply hubs to include (defaults to all 3 hubs)"
    )


class OptimizedAssignment(BaseModel):
    """Optimal shipment assignment calculated by HiGHS LP solver."""
    origin_hub_id: str
    origin_hub_name: str
    target_shelter_id: str
    target_shelter_name: str
    commodity: str
    allocated_qty: int
    unit: str
    transit_mode: str
    estimated_transit_min: float
    urgency_priority: str
    shelter_demand: int
    deficit_solved_pct: float
    status: str


class CommodityUnmetSummary(BaseModel):
    total_demand: int
    total_supply_available: int
    total_allocated: int
    unmet_shortfall: int
    mitigation_pct: float


class AllocationOptimizeResponse(BaseModel):
    """Complete result from SciPy Linear Programming optimization."""
    solver_status: str
    algorithm: str
    objective: str
    computation_time_ms: float
    overall_deficit_mitigation_pct: float
    average_transit_min: float
    commodity_summary: Dict[str, CommodityUnmetSummary]
    assignments: List[OptimizedAssignment]
