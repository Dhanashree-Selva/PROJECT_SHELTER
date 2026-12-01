"""Automated test suite for PROJECT SHELTER FastAPI Backend & AI Demand Prediction Module."""

import sys
import json
from pathlib import Path

# Add backend directory to path
backend_dir = Path(__file__).resolve().parent
sys.path.insert(0, str(backend_dir))

from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def run_tests():
    print("=" * 70)
    print("RUNNING AUTOMATED TEST SUITE: PROJECT SHELTER FASTAPI & ML ENGINE")
    print("=" * 70)

    # ---------------------------------------------------------
    # 1. Existing Endpoints Verification
    # ---------------------------------------------------------
    print("\n[1] Testing GET /api/v1/health...")
    resp = client.get("/api/v1/health")
    assert resp.status_code == 200, f"Expected 200, got {resp.status_code}: {resp.text}"
    health_data = resp.json()
    print("-> Status:", resp.status_code, "| Health:", health_data["status"])
    assert health_data["status"] == "online"

    print("\n[2] Testing GET /api/v1/disaster/current...")
    resp = client.get("/api/v1/disaster/current")
    assert resp.status_code == 200, f"Expected 200, got {resp.status_code}"
    print("-> Active Event:", resp.json()["name"])

    print("\n[3] Testing GET /api/v1/metrics/overview...")
    resp = client.get("/api/v1/metrics/overview")
    assert resp.status_code == 200, f"Expected 200, got {resp.status_code}"
    print("-> Affected Population Total:", f"{resp.json()['affected_population']['total']:,}")

    print("\n[4] Testing GET /api/v1/sectors...")
    resp = client.get("/api/v1/sectors")
    assert resp.status_code == 200, f"Expected 200, got {resp.status_code}"
    assert resp.json()["total"] == 6
    print("-> Total Sectors:", resp.json()["total"])

    print("\n[5] Testing GET /api/v1/shelters...")
    resp = client.get("/api/v1/shelters")
    assert resp.status_code == 200, f"Expected 200, got {resp.status_code}"
    assert resp.json()["total"] == 6
    print("-> Total Shelters:", resp.json()["total"])

    # ---------------------------------------------------------
    # 2. AI Demand Prediction Module Verification
    # ---------------------------------------------------------
    print("\n[6] Testing POST /api/v1/demand/predict (Standard Cyclone Scenario)...")
    payload = {
        "disaster_type": "Cyclone",
        "severity": "Critical",
        "affected_population": 148250,
        "rainfall_intensity_mm": 320.0,
        "forecast_duration_hours": 72.0,
        "coastal_proximity_km": 8.5,
        "terrain_elevation_m": 12.0,
        "available_inventory": {
            "water_liters": 312000,
            "food_rations": 64800,
            "medicine_kits": 12300
        }
    }
    resp = client.post("/api/v1/demand/predict", json=payload)
    assert resp.status_code == 200, f"Expected 200, got {resp.status_code}: {resp.text}"
    pred = resp.json()

    print("-> Status:", resp.status_code)
    print(f"-> Predicted Displaced Population: {pred['predicted_displaced_population']:,} civilians ({pred['displacement_rate_pct']}%)")
    print(f"-> Water Required:  {pred['humanitarian_requirements']['water_liters_total']:,} L | Deficit: {pred['unmet_demand_analysis']['water_liters']['unmet_deficit']:,} L")
    print(f"-> Food Required:   {pred['humanitarian_requirements']['food_rations_total']:,} Packs | Deficit: {pred['unmet_demand_analysis']['food_rations']['unmet_deficit']:,} Packs")
    print(f"-> Medical Kits:    {pred['humanitarian_requirements']['medicine_kits_total']:,} Kits | Deficit: {pred['unmet_demand_analysis']['medicine_kits']['unmet_deficit']:,} Kits")

    # Assertions on prediction results
    assert pred["predicted_displaced_population"] > 0
    assert pred["predicted_displaced_population"] <= 148250
    assert pred["displacement_rate_pct"] > 0
    assert "model_metadata" in pred
    assert pred["model_metadata"]["algorithm"] == "RandomForestRegressor (Scikit-Learn)"
    assert pred["model_metadata"]["evaluation_metrics"]["r2_score"] > 0.90
    assert len(pred["sector_demands"]) == 6

    print("\n[7] Testing Sector Breakdown Output...")
    for sec in pred["sector_demands"]:
        print(f"   * {sec['sector_id']} ({sec['sector_name']}): Displaced={sec['predicted_displaced']:,} | Water={sec['water_required_liters']:,}L | Priority={sec['urgency_priority']}")
        assert sec["predicted_displaced"] >= 0
        assert sec["water_required_liters"] >= 0

    print("\n[8] Testing Model Evaluation Transparency & Data Notice...")
    meta = pred["model_metadata"]
    print("-> Model R² Score:", meta["evaluation_metrics"]["r2_score"])
    print("-> Model MAE:     ", meta["evaluation_metrics"]["mae"], "civilians")
    print("-> Model RMSE:    ", meta["evaluation_metrics"]["rmse"], "civilians")
    print("-> Notice:        ", meta["operational_notice"][:90] + "...")
    assert "Synthetic" in meta["operational_notice"]

    print("\n[9] Testing POST /api/v1/demand/predict with Custom Sectors & Flood Scenario...")
    flood_payload = {
        "disaster_type": "Flood",
        "severity": "High",
        "affected_population": 85000,
        "rainfall_intensity_mm": 210.0,
        "forecast_duration_hours": 48.0,
        "available_inventory": {
            "water_liters": 150000,
            "food_rations": 40000,
            "medicine_kits": 5000
        },
        "sectors": [
            {"id": "SEC-CUSTOM-1", "name": "Riverbend Ward", "population": 45000, "vulnerability_score": 85},
            {"id": "SEC-CUSTOM-2", "name": "Upper Ridge Colony", "population": 40000, "vulnerability_score": 40}
        ]
    }
    resp = client.post("/api/v1/demand/predict", json=flood_payload)
    assert resp.status_code == 200
    custom_pred = resp.json()
    assert len(custom_pred["sector_demands"]) == 2
    print(f"-> Custom Sectors handled successfully ({len(custom_pred['sector_demands'])} sectors evaluated).")

    print("\n[10] Testing Input Validation Error Handling (422 expected on invalid severity)...")
    invalid_payload = {
        "disaster_type": "Cyclone",
        "severity": "CatastrophicApocalypse",  # Invalid severity tier
        "affected_population": -500,           # Invalid negative population
    }
    resp = client.post("/api/v1/demand/predict", json=invalid_payload)
    assert resp.status_code == 422, f"Expected 422, got {resp.status_code}"
    err_body = resp.json()
    print("-> Handled 422 Validation Error correctly:", err_body["detail"])
    assert err_body["error_code"] == "VALIDATION_ERROR"

    # ---------------------------------------------------------
    # 3. Module 2: Road Network & Route Flood Analysis Verification
    # ---------------------------------------------------------
    print("\n[11] Testing GET /api/v1/roads/status...")
    resp = client.get("/api/v1/roads/status")
    assert resp.status_code == 200, f"Expected 200, got {resp.status_code}: {resp.text}"
    roads_data = resp.json()
    print(f"-> Total Segments: {roads_data['total']} | Summary: {roads_data['summary']}")
    assert roads_data["total"] == 11
    assert roads_data["summary"]["impassable_count"] >= 1

    print("\n[12] Testing GET /api/v1/roads/status?status=SUBMERGED & ?search=Canal...")
    resp_sub = client.get("/api/v1/roads/status?status=SUBMERGED")
    assert resp_sub.status_code == 200
    assert resp_sub.json()["total"] == 1
    assert resp_sub.json()["roads"][0]["id"] == "RD-01"
    resp_search = client.get("/api/v1/roads/status?search=Canal")
    assert resp_search.status_code == 200
    assert resp_search.json()["total"] >= 1
    print("-> Road status & search filters verified.")

    print("\n[13] Testing GET /api/v1/roads/RD-01 & 404 on invalid ID...")
    resp_rd = client.get("/api/v1/roads/RD-01")
    assert resp_rd.status_code == 200
    assert len(resp_rd.json()["elevation_profile"]) > 0
    resp_404 = client.get("/api/v1/roads/RD-999")
    assert resp_404.status_code == 404
    print("-> Single road inspection & 404 handling verified.")

    print("\n[14] Testing POST /api/v1/roads/analyze-route (Standard Truck avoids submerged RD-01)...")
    route_payload = {
        "origin_id": "HUB-CENTRAL",
        "destination_id": "SEC-01",
        "vehicle_type": "standard_truck",
        "simulated_water_surge_m": 0.0
    }
    resp_rt = client.post("/api/v1/roads/analyze-route", json=route_payload)
    assert resp_rt.status_code == 200, f"Expected 200, got {resp_rt.status_code}: {resp_rt.text}"
    rt = resp_rt.json()
    print(f"-> Path: {' -> '.join(rt['path_nodes'])} | Dist: {rt['total_distance_km']} km | Time: {rt['estimated_time_min']} min")
    assert rt["reachable"] is True
    assert all(step["road_id"] != "RD-01" for step in rt["steps"]), "Standard truck must avoid submerged RD-01"
    assert any(step["road_id"] == "RD-02" for step in rt["steps"]), "Expected bypass via RD-02"

    print("\n[15] Testing POST /api/v1/roads/analyze-route with Extreme +1.0m Surge (Unreachable check)...")
    surge_payload = {
        "origin_id": "HUB-CENTRAL",
        "destination_id": "SEC-01",
        "vehicle_type": "standard_truck",
        "simulated_water_surge_m": 1.0
    }
    resp_surge = client.post("/api/v1/roads/analyze-route", json=surge_payload)
    assert resp_surge.status_code == 200
    assert resp_surge.json()["reachable"] is False
    print("-> Extreme surge cut-off properly detected as unreachable for standard_truck.")

    print("\n[16] Testing GET /api/v1/roads/convoys & POST /api/v1/roads/reroute (CNV-805)...")
    resp_cnv = client.get("/api/v1/roads/convoys")
    assert resp_cnv.status_code == 200
    assert resp_cnv.json()["total"] == 5

    reroute_payload = {
        "convoy_id": "CNV-805",
        "avoid_road_ids": ["RD-01", "RD-05"]
    }
    resp_rr = client.post("/api/v1/roads/reroute", json=reroute_payload)
    assert resp_rr.status_code == 200, f"Expected 200, got {resp_rr.status_code}: {resp_rr.text}"
    rr = resp_rr.json()
    print(f"-> Convoy {rr['convoy_id']} rerouted: {rr['previous_road_ids']} -> {rr['new_road_ids']} (ETA: {rr['revised_eta_minutes']} min)")
    assert "RD-01" not in rr["new_road_ids"]
    assert "RD-05" not in rr["new_road_ids"]

    # ---------------------------------------------------------
    # 4. Module 3: Resource Allocation LP Optimizer & Inventory
    # ---------------------------------------------------------
    print("\n[17] Testing GET /api/v1/allocation/schedule, /distribution, /inventory & /priorities...")
    assert client.get("/api/v1/allocation/schedule").status_code == 200
    assert client.get("/api/v1/allocation/distribution").status_code == 200
    inv_resp = client.get("/api/v1/allocation/inventory")
    assert inv_resp.status_code == 200 and inv_resp.json()["total_hubs"] == 3
    pri_resp = client.get("/api/v1/allocation/priorities")
    assert pri_resp.status_code == 200 and pri_resp.json()["total"] == 4
    print("-> Schedule, distribution, 3 hubs inventory & 4 priorities fetched.")

    print("\n[18] Testing POST /api/v1/allocation/optimize (SciPy HiGHS LP Optimizer)...")
    opt_payload = {
        "commodity": "all",
        "objective": "prioritize_critical"
    }
    resp_opt = client.post("/api/v1/allocation/optimize", json=opt_payload)
    assert resp_opt.status_code == 200, f"Expected 200, got {resp_opt.status_code}: {resp_opt.text}"
    opt = resp_opt.json()
    print(f"-> LP Status: {opt['solver_status']} | Time: {opt['computation_time_ms']} ms | Mitigation: {opt['overall_deficit_mitigation_pct']}% | Assignments: {len(opt['assignments'])}")
    assert opt["solver_status"] == "Optimal"
    assert len(opt["assignments"]) > 0
    assert "water_liters" in opt["commodity_summary"]
    assert opt["commodity_summary"]["water_liters"]["mitigation_pct"] == 100.0

    print("\n[19] Testing POST /api/v1/allocation/inventory/transfer & /priorities/PRI-1/dispatch...")
    tr_resp = client.post(
        "/api/v1/allocation/inventory/transfer",
        json={"hub_id": "HUB-COASTAL", "item_name": "Bottled Purified Water (5L)", "requested_units": 40000}
    )
    assert tr_resp.status_code == 200
    assert tr_resp.json()["transfer_status"] == "Transfer Requested"
    disp_resp = client.post("/api/v1/allocation/priorities/PRI-1/dispatch")
    assert disp_resp.status_code == 200
    assert disp_resp.json()["dispatched"] is True
    print("-> Inventory transfer & priority dispatch actions verified.")

    # ---------------------------------------------------------
    # 5. Module 4: Reports, SITREP Generator & Live Updates
    # ---------------------------------------------------------
    print("\n[20] Testing GET /api/v1/reports/updates & /sitrep/latest...")
    upd_resp = client.get("/api/v1/reports/updates?type=CRITICAL")
    assert upd_resp.status_code == 200
    assert upd_resp.json()["total"] == 2
    sitrep_resp = client.get("/api/v1/reports/sitrep/latest")
    assert sitrep_resp.status_code == 200
    sitrep = sitrep_resp.json()
    assert sitrep["report_id"] == "SITREP-07"
    assert len(sitrep["sector_audit"]) == 6
    print(f"-> Updates filtered (2 Critical) & SITREP-07 generated ({sitrep['verification_hash']}).")

    print("\n[21] Testing GET /api/v1/reports/sitrep/export (CSV and PDF downloads)...")
    csv_resp = client.get("/api/v1/reports/sitrep/export?format=csv")
    assert csv_resp.status_code == 200
    assert "text/csv" in csv_resp.headers["content-type"]
    assert b"Coastal Haven Delta" in csv_resp.content

    pdf_resp = client.get("/api/v1/reports/sitrep/export?format=pdf")
    assert pdf_resp.status_code == 200
    assert "application/pdf" in pdf_resp.headers["content-type"]
    assert pdf_resp.content.startswith(b"%PDF-1.4")
    assert pdf_resp.content.strip().endswith(b"%%EOF")
    print(f"-> CSV ({len(csv_resp.content)} bytes) & PDF ({len(pdf_resp.content)} bytes) export verified.")

    print("\n" + "=" * 70)
    print("ALL 21 VERIFICATION TESTS COMPLETED SUCCESSFULLY WITH 100% PASS RATE!")
    print("=" * 70)

if __name__ == "__main__":
    run_tests()
