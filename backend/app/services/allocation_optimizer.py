"""Module 3 Service: Linear Programming Resource Allocation & Strategic Inventory Management.
Uses SciPy HiGHS (`scipy.optimize.linprog`) to solve a Capacitated Multi-Hub Transportation Problem.
"""

import time
from typing import Dict, List, Optional, Any
import numpy as np
from scipy.optimize import linprog
from fastapi import HTTPException, status

from app.data.sample_data import (
    SECTORS_DATA,
    SHELTERS_DATA,
    SUPPLY_HUBS_DATA,
    HUB_TO_SHELTER_LATENCY_MIN,
    RESOURCE_DISTRIBUTION_DATA,
    PRIORITY_LOCATIONS_DATA,
    ALLOCATION_SCHEDULE_DATA,
)
from app.schemas.allocation import (
    SupplyHubResponse,
    SupplyInventoryListResponse,
    InventoryTransferRequest,
    InventoryTransferResponse,
    PriorityLocationResponse,
    PriorityLocationListResponse,
    PriorityDispatchResponse,
    ResourceDistributionResponse,
    AllocationScheduleResponse,
    AllocationScheduleItem,
    AllocationOptimizeRequest,
    AllocationOptimizeResponse,
    OptimizedAssignment,
    CommodityUnmetSummary,
)

COMMODITY_CONFIG: Dict[str, Dict[str, str]] = {
    "water_liters": {"label": "Drinking Water", "unit": "Liters", "sector_key": "water_liters"},
    "food_rations": {"label": "Emergency MRE Rations", "unit": "Packs", "sector_key": "food_rations"},
    "medicine_kits": {"label": "Trauma & Medical Kits", "unit": "Kits", "sector_key": "medicine_kits"},
}


def get_supply_inventory(hub_id: Optional[str] = None) -> SupplyInventoryListResponse:
    """Return strategic supply inventory across regional depots."""
    hubs = SUPPLY_HUBS_DATA
    if hub_id and hub_id.strip():
        target = hub_id.strip().upper()
        hubs = [h for h in hubs if h["hub_id"].upper() == target]
        if not hubs:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Supply hub '{hub_id}' not found.",
            )

    validated = [SupplyHubResponse(**h) for h in hubs]
    return SupplyInventoryListResponse(total_hubs=len(validated), hubs=validated)


def request_inventory_transfer(req: InventoryTransferRequest) -> InventoryTransferResponse:
    """Flag a warehouse item for emergency stock replenishment."""
    target_hub = None
    for h in SUPPLY_HUBS_DATA:
        if h["hub_id"].upper() == req.hub_id.strip().upper():
            target_hub = h
            break

    if target_hub is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Supply hub '{req.hub_id}' not found.",
        )

    target_item = None
    for item in target_hub["items"]:
        if item["name"].lower() == req.item_name.strip().lower():
            target_item = item
            break

    if target_item is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Item '{req.item_name}' not found in hub '{target_hub['hub_id']}'.",
        )

    target_item["reorder_requested"] = True
    source_depot = (
        "National Strategic Reserve (NDMA)"
        if target_hub["hub_id"] == "HUB-CENTRAL"
        else "Central Strategic Reserve Depot (Bhubaneswar)"
    )

    return InventoryTransferResponse(
        hub_id=target_hub["hub_id"],
        hub_name=target_hub["hub_name"],
        item_name=target_item["name"],
        requested_units=req.requested_units,
        transfer_status="Transfer Requested",
        source_depot=source_depot,
        message=f"Emergency replenishment order ({req.requested_units:,} units of {target_item['name']}) queued from {source_depot}.",
    )


def get_priority_locations() -> PriorityLocationListResponse:
    """Return AI vulnerability ranked priority locations."""
    validated = [PriorityLocationResponse(**p) for p in PRIORITY_LOCATIONS_DATA]
    return PriorityLocationListResponse(total=len(validated), priorities=validated)


def dispatch_priority_order(priority_id: str) -> PriorityDispatchResponse:
    """Mark a priority location's immediate intervention action as dispatched."""
    target = None
    for p in PRIORITY_LOCATIONS_DATA:
        if p["id"].upper() == priority_id.strip().upper():
            target = p
            break

    if target is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Priority location '{priority_id}' not found.",
        )

    target["dispatched"] = True
    target["status"] = "Order Dispatched"

    return PriorityDispatchResponse(
        priority_id=target["id"],
        location=target["location"],
        action_label=target["action_label"],
        status=target["status"],
        dispatched=True,
        message=f"Intervention order '{target['action_label']}' dispatched to {target['location']}.",
    )


def get_resource_distribution() -> ResourceDistributionResponse:
    """Return supply chain throughput summary and category breakdown."""
    return ResourceDistributionResponse(**RESOURCE_DISTRIBUTION_DATA)


def get_allocation_schedule() -> AllocationScheduleResponse:
    """Return current consignment allocation schedule and summary KPIs."""
    items = [AllocationScheduleItem(**a) for a in ALLOCATION_SCHEDULE_DATA]
    high_pri = sum(1 for a in ALLOCATION_SCHEDULE_DATA if "Critical" in a["urgency_priority"] or "High" in a["urgency_priority"])
    return AllocationScheduleResponse(
        deficit_mitigation_rate_pct=87.4,
        transit_efficiency_pct=92.1,
        total_payload_tons=128.5,
        active_high_priority_orders=high_pri,
        schedule=items,
    )


def _solve_single_commodity_lp(
    commodity_key: str,
    hubs: List[Dict[str, Any]],
    shelters: List[Dict[str, Any]],
    shelter_demands: Dict[str, int],
    shelter_priority_rank: Dict[str, int],
    objective_mode: str,
) -> Dict[str, Any]:
    """Solve single-commodity Capacitated Transportation LP using SciPy HiGHS.

    Decision variables:
      - x_{i,j} for i in hubs, j in shelters  (units shipped)
      - u_j     for j in shelters              (unmet demand slack)
    Objective:
      Minimize sum(latency_{i,j} * x_{i,j}) + sum(penalty_j * u_j)
    Constraints:
      - For each hub i:     sum_j x_{i,j} <= supply_i
      - For each shelter j: sum_i x_{i,j} + u_j = demand_j
    """
    n_hubs = len(hubs)
    n_shelters = len(shelters)
    n_ship = n_hubs * n_shelters
    n_vars = n_ship + n_shelters

    # Objective coefficients c
    c = np.zeros(n_vars, dtype=float)
    for i, hub in enumerate(hubs):
        for j, shelter in enumerate(shelters):
            latency = HUB_TO_SHELTER_LATENCY_MIN[hub["hub_id"]][shelter["id"]]["time_min"]
            c[i * n_shelters + j] = latency

    # Unmet demand penalties: heavily penalize leaving P1 Critical shelters unmet
    for j, shelter in enumerate(shelters):
        rank = shelter_priority_rank.get(shelter["id"], 6)
        if objective_mode == "prioritize_critical":
            # Higher penalty for rank 1..2 so scarce supply always routes there first
            penalty = 10000.0 + (7 - rank) * 2500.0
        else:
            penalty = 10000.0
        c[n_ship + j] = penalty

    # Inequality constraints: A_ub @ vars <= b_ub (hub supply caps)
    A_ub = np.zeros((n_hubs, n_vars), dtype=float)
    b_ub = np.zeros(n_hubs, dtype=float)
    for i, hub in enumerate(hubs):
        for j in range(n_shelters):
            A_ub[i, i * n_shelters + j] = 1.0
        b_ub[i] = float(hub["stock_totals"][commodity_key])

    # Equality constraints: A_eq @ vars == b_eq (shelter demand balance)
    A_eq = np.zeros((n_shelters, n_vars), dtype=float)
    b_eq = np.zeros(n_shelters, dtype=float)
    for j, shelter in enumerate(shelters):
        for i in range(n_hubs):
            A_eq[j, i * n_shelters + j] = 1.0
        A_eq[j, n_ship + j] = 1.0
        b_eq[j] = float(shelter_demands[shelter["id"]])

    res = linprog(c, A_ub=A_ub, b_ub=b_ub, A_eq=A_eq, b_eq=b_eq, bounds=(0, None), method="highs")
    if not res.success:
        raise RuntimeError(f"LP solver failed for {commodity_key}: {res.message}")

    x_sol = res.x[:n_ship].reshape((n_hubs, n_shelters))
    u_sol = res.x[n_ship:]

    return {
        "shipments": x_sol,
        "unmet": u_sol,
        "solver_message": res.message,
    }


def run_lp_resource_optimizer(req: AllocationOptimizeRequest) -> AllocationOptimizeResponse:
    """Run HiGHS Linear Programming resource allocation across hubs and relief shelters."""
    start_ts = time.perf_counter()

    # Filter hubs if subset provided
    if req.hub_ids:
        wanted = {hid.strip().upper() for hid in req.hub_ids}
        selected_hubs = [h for h in SUPPLY_HUBS_DATA if h["hub_id"].upper() in wanted]
        if not selected_hubs:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"None of the requested hub_ids {req.hub_ids} were found.",
            )
    else:
        selected_hubs = list(SUPPLY_HUBS_DATA)

    # Map shelter -> sector demand & priority rank
    shelter_priority_rank: Dict[str, int] = {}
    shelter_demands_by_comm: Dict[str, Dict[str, int]] = {
        k: {s["id"]: 0 for s in SHELTERS_DATA} for k in COMMODITY_CONFIG
    }
    for sec in SECTORS_DATA:
        rc_id = sec["assigned_relief_center_id"]
        if rc_id in shelter_demands_by_comm["water_liters"]:
            shelter_priority_rank[rc_id] = min(
                shelter_priority_rank.get(rc_id, 99),
                sec["priority_rank"],
            )
            for comm_key, cfg in COMMODITY_CONFIG.items():
                shelter_demands_by_comm[comm_key][rc_id] += sec["predicted_demand"][cfg["sector_key"]]

    target_commodities = (
        list(COMMODITY_CONFIG.keys()) if req.commodity == "all" else [req.commodity]
    )

    assignments: List[OptimizedAssignment] = []
    commodity_summary: Dict[str, CommodityUnmetSummary] = {}
    transit_times: List[float] = []
    total_demand_all = 0
    total_allocated_all = 0

    for comm_key in target_commodities:
        cfg = COMMODITY_CONFIG[comm_key]
        demands = shelter_demands_by_comm[comm_key]

        lp_out = _solve_single_commodity_lp(
            commodity_key=comm_key,
            hubs=selected_hubs,
            shelters=SHELTERS_DATA,
            shelter_demands=demands,
            shelter_priority_rank=shelter_priority_rank,
            objective_mode=req.objective,
        )

        shipments = lp_out["shipments"]
        unmet_arr = lp_out["unmet"]

        comm_demand = sum(demands.values())
        comm_supply = sum(h["stock_totals"][comm_key] for h in selected_hubs)
        comm_allocated = int(round(float(np.sum(shipments))))
        comm_unmet = int(round(float(np.sum(unmet_arr))))
        mitigation = round((comm_allocated / comm_demand) * 100.0, 1) if comm_demand > 0 else 100.0

        total_demand_all += comm_demand
        total_allocated_all += comm_allocated

        commodity_summary[comm_key] = CommodityUnmetSummary(
            total_demand=comm_demand,
            total_supply_available=comm_supply,
            total_allocated=comm_allocated,
            unmet_shortfall=comm_unmet,
            mitigation_pct=min(100.0, mitigation),
        )

        # Build human-readable dispatch assignments for non-zero shipments
        for i, hub in enumerate(selected_hubs):
            for j, shelter in enumerate(SHELTERS_DATA):
                qty = int(round(float(shipments[i, j])))
                if qty <= 0:
                    continue

                route_meta = HUB_TO_SHELTER_LATENCY_MIN[hub["hub_id"]][shelter["id"]]
                latency = float(route_meta["time_min"])
                transit_times.append(latency)

                rank = shelter_priority_rank.get(shelter["id"], 6)
                urgency = (
                    "P1 - Critical" if rank <= 2 else
                    "P2 - High" if rank <= 4 else
                    "P3 - Moderate"
                )
                s_demand = max(1, demands[shelter["id"]])
                solved_pct = round(min(100.0, (qty / s_demand) * 100.0), 1)

                assignments.append(
                    OptimizedAssignment(
                        origin_hub_id=hub["hub_id"],
                        origin_hub_name=hub["hub_name"],
                        target_shelter_id=shelter["id"],
                        target_shelter_name=shelter["name"],
                        commodity=cfg["label"],
                        allocated_qty=qty,
                        unit=cfg["unit"],
                        transit_mode=route_meta["mode"],
                        estimated_transit_min=latency,
                        urgency_priority=urgency,
                        shelter_demand=demands[shelter["id"]],
                        deficit_solved_pct=solved_pct,
                        status="Scheduled (LP Optimal)",
                    )
                )

    # Sort assignments by urgency then transit latency
    assignments.sort(key=lambda a: (a.urgency_priority, a.estimated_transit_min))

    elapsed_ms = round((time.perf_counter() - start_ts) * 1000.0, 2)
    overall_mitigation = (
        round(min(100.0, (total_allocated_all / total_demand_all) * 100.0), 1)
        if total_demand_all > 0 else 100.0
    )
    avg_transit = round(sum(transit_times) / len(transit_times), 1) if transit_times else 0.0

    return AllocationOptimizeResponse(
        solver_status="Optimal",
        algorithm="SciPy HiGHS Linear Programming (Capacitated Transportation)",
        objective=req.objective,
        computation_time_ms=elapsed_ms,
        overall_deficit_mitigation_pct=overall_mitigation,
        average_transit_min=avg_transit,
        commodity_summary=commodity_summary,
        assignments=assignments,
    )
