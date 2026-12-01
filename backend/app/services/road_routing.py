"""Road Accessibility Analysis & Dijkstra Flood-Aware Routing Service."""

import heapq
from typing import Dict, List, Optional, Set, Tuple, Any
from fastapi import HTTPException, status

from app.data.sample_data import (
    ROAD_NETWORK_NODES,
    ROAD_NETWORK_SEGMENTS,
    CONVOYS_DATA,
)
from app.schemas.roads import (
    RoadSegmentResponse,
    RoadNetworkSummary,
    RoadListResponse,
    RoadNodeInfo,
    RouteAnalysisRequest,
    RouteAnalysisResponse,
    RouteStep,
    ConvoyRerouteRequest,
    ConvoyRerouteResponse,
    ConvoyStatusResponse,
    ConvoyListResponse,
)

# Passability thresholds by vehicle class
VEHICLE_LIMITS: Dict[str, Dict[str, Any]] = {
    "standard_truck": {"max_water_m": 0.25, "weight_tons": 12.0, "requires_amphibious": False},
    "heavy_truck": {"max_water_m": 0.30, "weight_tons": 24.0, "requires_amphibious": False},
    "amphibious": {"max_water_m": 0.85, "weight_tons": 20.0, "requires_amphibious": True},
}


def compute_network_summary(roads: List[Dict[str, Any]]) -> RoadNetworkSummary:
    """Summarize passable, high-risk, and impassable road counts."""
    passable = sum(1 for r in roads if r["status_category"] == "PASSABLE")
    risk = sum(1 for r in roads if r["status_category"] == "RISK")
    impassable = sum(1 for r in roads if r["status_category"] == "SUBMERGED")
    return RoadNetworkSummary(
        total_segments=len(roads),
        passable_count=passable,
        high_risk_count=risk,
        impassable_count=impassable,
    )


def get_road_network_status(
    status_filter: Optional[str] = None,
    search: Optional[str] = None,
) -> RoadListResponse:
    """Filter road network segments by condition category and search query."""
    summary = compute_network_summary(ROAD_NETWORK_SEGMENTS)
    results = ROAD_NETWORK_SEGMENTS

    if status_filter and status_filter.strip().upper() != "ALL":
        target = status_filter.strip().upper()
        results = [r for r in results if r["status_category"].upper() == target]

    if search and search.strip():
        q = search.strip().lower()
        results = [
            r for r in results
            if q in r["id"].lower()
            or q in r["name"].lower()
            or q in r["segment"].lower()
            or q in r["bypass_name"].lower()
        ]

    validated = [RoadSegmentResponse(**r) for r in results]
    return RoadListResponse(summary=summary, total=len(validated), roads=validated)


def get_road_by_id(road_id: str) -> RoadSegmentResponse:
    """Retrieve a single road segment by ID."""
    target_id = road_id.strip().upper()
    for r in ROAD_NETWORK_SEGMENTS:
        if r["id"].upper() == target_id:
            return RoadSegmentResponse(**r)

    raise HTTPException(
        status_code=status.HTTP_404_NOT_FOUND,
        detail=f"Road segment '{road_id}' was not found in the arterial network.",
    )


def _evaluate_segment_passability(
    road: Dict[str, Any],
    vehicle_type: str,
    avoid_ids: Set[str],
    surge_m: float,
) -> Tuple[bool, float, float]:
    """Evaluate if a vehicle can traverse a segment and return (passable, effective_time_min, proj_water_m)."""
    if road["id"].upper() in avoid_ids:
        return False, float("inf"), road["water_depth_m"] + surge_m

    limits = VEHICLE_LIMITS[vehicle_type]
    projected_water = round(road["water_depth_m"] + surge_m, 3)

    # Physically compromised/collapsed roads (weight rating == 0 and not amphibious passable)
    if road["max_vehicle_weight_tons"] <= 0.0:
        if not (limits["requires_amphibious"] and road["amphibious_passable"]):
            return False, float("inf"), projected_water

    # Bridge/road weight limit check (when road has positive weight rating)
    if 0.0 < road["max_vehicle_weight_tons"] < limits["weight_tons"]:
        return False, float("inf"), projected_water

    # Water depth threshold check
    if projected_water > limits["max_water_m"]:
        return False, float("inf"), projected_water

    # Hydrological slow-down multiplier: deeper water increases transit latency
    water_penalty = 1.0 + (2.5 * projected_water)
    effective_time = round(road["base_time_min"] * water_penalty, 2)
    return True, effective_time, projected_water


def analyze_route(request: RouteAnalysisRequest) -> RouteAnalysisResponse:
    """Run Dijkstra's algorithm on the undirected road graph to find the fastest safe route."""
    origin_id = request.origin_id.strip().upper()
    dest_id = request.destination_id.strip().upper()

    if origin_id not in ROAD_NETWORK_NODES:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Origin node '{request.origin_id}' not found. Valid nodes: {list(ROAD_NETWORK_NODES.keys())}",
        )
    if dest_id not in ROAD_NETWORK_NODES:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Destination node '{request.destination_id}' not found. Valid nodes: {list(ROAD_NETWORK_NODES.keys())}",
        )

    origin_node = RoadNodeInfo(id=origin_id, **ROAD_NETWORK_NODES[origin_id])
    dest_node = RoadNodeInfo(id=dest_id, **ROAD_NETWORK_NODES[dest_id])

    if origin_id == dest_id:
        return RouteAnalysisResponse(
            origin=origin_node,
            destination=dest_node,
            vehicle_type=request.vehicle_type,
            simulated_water_surge_m=request.simulated_water_surge_m,
            reachable=True,
            total_distance_km=0.0,
            estimated_time_min=0.0,
            max_segment_risk=0,
            average_route_risk=0.0,
            path_nodes=[origin_id],
            steps=[],
            blocked_segments_avoided=[],
            advisory="Origin and destination are identical; zero transit required.",
        )

    avoid_set = {rid.strip().upper() for rid in request.avoid_road_ids}

    # Build adjacency graph (bidirectional edges)
    adjacency: Dict[str, List[Tuple[str, Dict[str, Any], float, float]]] = {
        node_id: [] for node_id in ROAD_NETWORK_NODES
    }
    blocked_segments: List[str] = []

    for road in ROAD_NETWORK_SEGMENTS:
        passable, eff_time, proj_water = _evaluate_segment_passability(
            road, request.vehicle_type, avoid_set, request.simulated_water_surge_m
        )
        if passable:
            adjacency[road["from_node"]].append((road["to_node"], road, eff_time, proj_water))
            adjacency[road["to_node"]].append((road["from_node"], road, eff_time, proj_water))
        else:
            blocked_segments.append(f"{road['id']} ({road['name']})")

    # Dijkstra shortest-time search
    dist: Dict[str, float] = {node_id: float("inf") for node_id in ROAD_NETWORK_NODES}
    prev_step: Dict[str, Tuple[str, Dict[str, Any], float, float]] = {}
    dist[origin_id] = 0.0
    pq: List[Tuple[float, str]] = [(0.0, origin_id)]

    while pq:
        cur_time, u = heapq.heappop(pq)
        if cur_time > dist[u]:
            continue
        if u == dest_id:
            break
        for v, road, eff_time, proj_water in adjacency[u]:
            alt = cur_time + eff_time
            if alt < dist[v]:
                dist[v] = alt
                prev_step[v] = (u, road, eff_time, proj_water)
                heapq.heappush(pq, (alt, v))

    if dist[dest_id] == float("inf"):
        return RouteAnalysisResponse(
            origin=origin_node,
            destination=dest_node,
            vehicle_type=request.vehicle_type,
            simulated_water_surge_m=request.simulated_water_surge_m,
            reachable=False,
            total_distance_km=0.0,
            estimated_time_min=0.0,
            max_segment_risk=100,
            average_route_risk=100.0,
            path_nodes=[],
            steps=[],
            blocked_segments_avoided=blocked_segments,
            advisory=(
                f"No safe ground corridor reachable for '{request.vehicle_type}' under "
                f"+{request.simulated_water_surge_m}m surge. Recommend switching to amphibious vehicles, "
                "marine barges, or drone/helicopter air-drop."
            ),
        )

    # Reconstruct path
    steps_reversed: List[RouteStep] = []
    nodes_reversed: List[str] = [dest_id]
    curr = dest_id
    while curr != origin_id:
        parent, road, eff_time, proj_water = prev_step[curr]
        steps_reversed.append(
            RouteStep(
                road_id=road["id"],
                road_name=road["name"],
                from_node=parent,
                to_node=curr,
                distance_km=road["distance_km"],
                effective_time_min=eff_time,
                projected_water_depth_m=proj_water,
                risk_score=road["risk_score"],
                status=road["status"],
            )
        )
        nodes_reversed.append(parent)
        curr = parent

    steps = list(reversed(steps_reversed))
    path_nodes = list(reversed(nodes_reversed))
    total_dist = round(sum(s.distance_km for s in steps), 2)
    total_time = round(sum(s.effective_time_min for s in steps), 1)
    max_risk = max(s.risk_score for s in steps)
    avg_risk = round(sum(s.risk_score for s in steps) / len(steps), 1)

    advisory = (
        f"Optimal safe path computed via {' -> '.join(path_nodes)} "
        f"({total_dist} km, ~{total_time} mins). "
        f"Avoided {len(blocked_segments)} impassable/restricted segment(s)."
    )

    return RouteAnalysisResponse(
        origin=origin_node,
        destination=dest_node,
        vehicle_type=request.vehicle_type,
        simulated_water_surge_m=request.simulated_water_surge_m,
        reachable=True,
        total_distance_km=total_dist,
        estimated_time_min=total_time,
        max_segment_risk=max_risk,
        average_route_risk=avg_risk,
        path_nodes=path_nodes,
        steps=steps,
        blocked_segments_avoided=blocked_segments,
        advisory=advisory,
    )


def list_convoys(status_filter: Optional[str] = None) -> ConvoyListResponse:
    """Retrieve active supply convoys with optional status filtering."""
    results = CONVOYS_DATA
    if status_filter and status_filter.strip().upper() != "ALL":
        target = status_filter.strip().upper()
        if target == "TRANSIT":
            results = [c for c in results if c["status"] in ("In Transit", "In Flight", "Docking Staged")]
        elif target == "REROUTED":
            results = [c for c in results if c["status"] == "Rerouting"]
        else:
            results = [c for c in results if c["status"].upper() == target]

    validated = [ConvoyStatusResponse(**c) for c in results]
    return ConvoyListResponse(total=len(validated), convoys=validated)


def reroute_convoy(request: ConvoyRerouteRequest) -> ConvoyRerouteResponse:
    """Compute a flood-safe bypass route for an active ground convoy."""
    target_convoy = None
    for c in CONVOYS_DATA:
        if c["id"].upper() == request.convoy_id.strip().upper():
            target_convoy = c
            break

    if target_convoy is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Convoy '{request.convoy_id}' was not found in active fleet telemetry.",
        )

    if target_convoy["vehicle_type"] in ("air", "marine"):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Convoy '{target_convoy['id']}' is an {target_convoy['vehicle_type']} unit and does not use ground road routing.",
        )

    dest_node = request.destination_id or target_convoy["destination_node"]
    vehicle_type = target_convoy["vehicle_type"]
    if vehicle_type not in VEHICLE_LIMITS:
        vehicle_type = "standard_truck"

    route_result = analyze_route(
        RouteAnalysisRequest(
            origin_id=target_convoy["origin_node"],
            destination_id=dest_node,
            vehicle_type=vehicle_type,
            avoid_road_ids=request.avoid_road_ids,
            simulated_water_surge_m=request.simulated_water_surge_m,
        )
    )

    if not route_result.reachable:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_CONTENT,
            detail=route_result.advisory,
        )

    new_road_ids = [step.road_id for step in route_result.steps]
    revised_eta = max(5, int(round(route_result.estimated_time_min)))

    # Update in-memory convoy state for session consistency
    previous_roads = list(target_convoy["assigned_road_ids"])
    target_convoy["assigned_road_ids"] = new_road_ids
    target_convoy["eta_minutes"] = revised_eta
    target_convoy["eta"] = f"{revised_eta} minutes"
    target_convoy["status"] = "In Transit (Rerouted)"
    target_convoy["route_condition"] = f"Rerouted via {' -> '.join(new_road_ids)}"

    return ConvoyRerouteResponse(
        convoy_id=target_convoy["id"],
        callsign=target_convoy["callsign"],
        previous_road_ids=previous_roads,
        new_road_ids=new_road_ids,
        path_nodes=route_result.path_nodes,
        total_distance_km=route_result.total_distance_km,
        revised_eta_minutes=revised_eta,
        status=target_convoy["status"],
        blocked_segments_avoided=route_result.blocked_segments_avoided,
        advisory=route_result.advisory,
    )
