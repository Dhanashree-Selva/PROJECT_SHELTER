"""Module 3 Routes: Algorithmic Resource Allocation, Priorities & Strategic Inventory."""

from typing import Optional
from fastapi import APIRouter, Query, status

from app.schemas.allocation import (
    SupplyInventoryListResponse,
    InventoryTransferRequest,
    InventoryTransferResponse,
    PriorityLocationListResponse,
    PriorityDispatchResponse,
    ResourceDistributionResponse,
    AllocationScheduleResponse,
    AllocationOptimizeRequest,
    AllocationOptimizeResponse,
)
from app.services.allocation_optimizer import (
    get_supply_inventory,
    request_inventory_transfer,
    get_priority_locations,
    dispatch_priority_order,
    get_resource_distribution,
    get_allocation_schedule,
    run_lp_resource_optimizer,
)

router = APIRouter(prefix="/allocation", tags=["Resource Allocation & Inventory"])


@router.get(
    "/schedule",
    response_model=AllocationScheduleResponse,
    status_code=status.HTTP_200_OK,
    summary="Get Current Stockpile Allocation Schedule",
    description="Returns active warehouse-to-shelter dispatch consignments and solver KPIs.",
)
async def fetch_allocation_schedule() -> AllocationScheduleResponse:
    """Retrieve current stockpile allocation schedule."""
    return get_allocation_schedule()


@router.get(
    "/distribution",
    response_model=ResourceDistributionResponse,
    status_code=status.HTTP_200_OK,
    summary="Get Resource Distribution Status",
    description="Returns target vs dispatched vs delivered commodity totals and category allocation shares.",
)
async def fetch_resource_distribution() -> ResourceDistributionResponse:
    """Retrieve supply chain throughput metrics."""
    return get_resource_distribution()


@router.get(
    "/inventory",
    response_model=SupplyInventoryListResponse,
    status_code=status.HTTP_200_OK,
    summary="Get Strategic Supply Hub Inventory",
    description="Returns stock levels and safety buffer ratios across strategic reserve hubs.",
)
async def fetch_supply_inventory(
    hub_id: Optional[str] = Query(default=None, description="Filter by hub ID (e.g. HUB-CENTRAL, HUB-COASTAL, HUB-NAVAL)")
) -> SupplyInventoryListResponse:
    """Retrieve supply hub inventory details."""
    return get_supply_inventory(hub_id=hub_id)


@router.post(
    "/inventory/transfer",
    response_model=InventoryTransferResponse,
    status_code=status.HTTP_200_OK,
    summary="Request Emergency Stock Replenishment",
    description="Triggers an emergency stock transfer request for a low-stock supply item at a hub.",
)
async def trigger_inventory_transfer(request: InventoryTransferRequest) -> InventoryTransferResponse:
    """Queue a replenishment transfer order for a hub inventory item."""
    return request_inventory_transfer(request)


@router.get(
    "/priorities",
    response_model=PriorityLocationListResponse,
    status_code=status.HTTP_200_OK,
    summary="List AI Vulnerability Priority Locations",
    description="Returns top-ranked critical intervention zones with urgency scores and bottlenecks.",
)
async def fetch_priority_locations() -> PriorityLocationListResponse:
    """Retrieve priority locations ranking."""
    return get_priority_locations()


@router.post(
    "/priorities/{priority_id}/dispatch",
    response_model=PriorityDispatchResponse,
    status_code=status.HTTP_200_OK,
    summary="Dispatch Priority Location Intervention",
    description="Dispatches the recommended emergency packet for a ranked priority location.",
)
async def trigger_priority_dispatch(priority_id: str) -> PriorityDispatchResponse:
    """Mark a priority location's intervention action as dispatched."""
    return dispatch_priority_order(priority_id)


@router.post(
    "/optimize",
    response_model=AllocationOptimizeResponse,
    status_code=status.HTTP_200_OK,
    summary="Run SciPy LP Resource Allocation Optimizer",
    description=(
        "Executes a Capacitated Transportation Linear Program (SciPy HiGHS) to optimally assign "
        "drinking water, food rations, and medical kits from regional hubs to relief shelters."
    ),
)
async def execute_lp_optimizer(request: AllocationOptimizeRequest) -> AllocationOptimizeResponse:
    """Run mathematical LP optimization across hubs and shelters."""
    return run_lp_resource_optimizer(request)
