"""Module 4 Service: Situation Reporting (SITREP), CSV/PDF Export & Live Updates Feed."""

import csv
import io
from datetime import datetime, timezone
from typing import List, Optional

from app.data.sample_data import (
    CURRENT_DISASTER,
    OVERVIEW_METRICS,
    SECTORS_DATA,
    SHELTERS_DATA,
    ROAD_NETWORK_SEGMENTS,
    RECENT_UPDATES_DATA,
)
from app.schemas.reports import (
    UpdateItemResponse,
    UpdatesListResponse,
    SitrepKpiSummary,
    SitrepSectorAuditItem,
    SitrepReportResponse,
)


def get_recent_updates(update_type: Optional[str] = None) -> UpdatesListResponse:
    """Return chronological crisis intelligence updates filtered by type."""
    results = RECENT_UPDATES_DATA

    if update_type and update_type.strip().upper() != "ALL":
        target = update_type.strip().upper()
        if target == "CRITICAL":
            results = [u for u in results if u["type"] == "Critical"]
        elif target == "SUCCESS":
            results = [u for u in results if u["type"] == "Success"]
        elif target == "AI":
            results = [u for u in results if "AI" in u["badge"] or u["type"] == "Warning"]
        else:
            results = [u for u in results if u["type"].upper() == target]

    validated = [UpdateItemResponse(**u) for u in results]
    return UpdatesListResponse(total=len(validated), updates=validated)


def generate_sitrep_report() -> SitrepReportResponse:
    """Compile a structured Situation Report (SITREP) from current district datasets."""
    now_iso = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")

    pop = OVERVIEW_METRICS["affected_population"]
    water = OVERVIEW_METRICS["water_required"]
    food = OVERVIEW_METRICS["food_required"]
    meds = OVERVIEW_METRICS["medicines_required"]

    kpi = SitrepKpiSummary(
        affected_population=pop["total"],
        evacuation_progress_pct=pop["evacuation_pct"],
        water_fulfilled=water["fulfilled"],
        water_required=water["total"],
        water_fulfilled_pct=water["fulfilled_pct"],
        food_fulfilled=food["fulfilled"],
        food_required=food["total"],
        food_fulfilled_pct=food["fulfilled_pct"],
        medicines_fulfilled=meds["fulfilled"],
        medicines_required=meds["total"],
        medicines_fulfilled_pct=meds["fulfilled_pct"],
    )

    sector_audit: List[SitrepSectorAuditItem] = []
    for s in SECTORS_DATA:
        sector_audit.append(
            SitrepSectorAuditItem(
                sector_id=s["id"],
                sector_name=s["name"],
                severity=s["severity"],
                population=s["population"],
                flood_risk_probability=s["flood_risk_probability"],
                water_staged_liters=s["predicted_demand"]["water_liters"],
                food_staged_rations=s["predicted_demand"]["food_rations"],
                assigned_relief_center=s["assigned_relief_center"],
                road_status=s["road_status"],
            )
        )

    road_summary = {
        "total_segments": len(ROAD_NETWORK_SEGMENTS),
        "passable": sum(1 for r in ROAD_NETWORK_SEGMENTS if r["status_category"] == "PASSABLE"),
        "high_risk": sum(1 for r in ROAD_NETWORK_SEGMENTS if r["status_category"] == "RISK"),
        "impassable": sum(1 for r in ROAD_NETWORK_SEGMENTS if r["status_category"] == "SUBMERGED"),
    }

    total_cap = sum(sh["capacity"] for sh in SHELTERS_DATA)
    total_occ = sum(sh["current_occupants"] for sh in SHELTERS_DATA)
    shelter_summary = {
        "total_shelters": len(SHELTERS_DATA),
        "total_bed_capacity": total_cap,
        "current_occupants": total_occ,
        "occupancy_pct": round((total_occ / total_cap) * 100.0, 1) if total_cap > 0 else 0.0,
    }

    exec_summary = (
        f"{CURRENT_DISASTER['name']} ({CURRENT_DISASTER['category']}) is advancing with sustained "
        f"winds of {CURRENT_DISASTER['wind_speed']} and projected rainfall of {CURRENT_DISASTER['rainfall_predicted']}. "
        f"Estimated landfall ETA: {CURRENT_DISASTER['landfall_eta']}. "
        f"Current staging covers {pop['total']:,} vulnerable civilians across {len(SECTORS_DATA)} sectors "
        f"with {pop['evacuation_pct']}% evacuated into {len(SHELTERS_DATA)} designated shelters."
    )

    return SitrepReportResponse(
        report_id="SITREP-07",
        incident_log_id="NDRF-2026-049",
        generated_at_iso=now_iso,
        classification="TACTICAL UNCLASSIFIED",
        disaster_name=CURRENT_DISASTER["name"],
        disaster_category=CURRENT_DISASTER["category"],
        landfall_eta=CURRENT_DISASTER["landfall_eta"],
        executive_summary=exec_summary,
        kpi_summary=kpi,
        sector_audit=sector_audit,
        road_summary=road_summary,
        shelter_summary=shelter_summary,
        signing_authority="Disaster Cmdr. Rao, NDRF",
        signing_title="Crisis Logistics Commander - State SEOC",
        verification_hash="7F82A-CYC26-PSHELTER-VERIFIED",
    )


def export_sitrep_csv() -> bytes:
    """Serialize SITREP sector audit and KPIs into a downloadable UTF-8 CSV byte buffer."""
    sitrep = generate_sitrep_report()
    buf = io.StringIO()
    writer = csv.writer(buf)

    writer.writerow(["PROJECT SHELTER - OFFICIAL SITUATION REPORT", sitrep.report_id])
    writer.writerow(["Incident Log", sitrep.incident_log_id])
    writer.writerow(["Disaster Event", sitrep.disaster_name, sitrep.disaster_category])
    writer.writerow(["Generated At (UTC)", sitrep.generated_at_iso])
    writer.writerow(["Landfall ETA", sitrep.landfall_eta])
    writer.writerow([])
    writer.writerow(["KPI SUMMARY"])
    writer.writerow(["Affected Population", sitrep.kpi_summary.affected_population])
    writer.writerow(["Evacuation Progress (%)", sitrep.kpi_summary.evacuation_progress_pct])
    writer.writerow(["Water Fulfilled / Required (L)", sitrep.kpi_summary.water_fulfilled, sitrep.kpi_summary.water_required])
    writer.writerow(["Food Fulfilled / Required (Packs)", sitrep.kpi_summary.food_fulfilled, sitrep.kpi_summary.food_required])
    writer.writerow(["Medical Kits Fulfilled / Required", sitrep.kpi_summary.medicines_fulfilled, sitrep.kpi_summary.medicines_required])
    writer.writerow([])
    writer.writerow([
        "Sector ID",
        "Sector Name",
        "Severity",
        "Population",
        "Flood Risk (%)",
        "Water Staged (L)",
        "Food Staged (Packs)",
        "Assigned Relief Shelter",
        "Road Status",
    ])
    for item in sitrep.sector_audit:
        writer.writerow([
            item.sector_id,
            item.sector_name,
            item.severity,
            item.population,
            item.flood_risk_probability,
            item.water_staged_liters,
            item.food_staged_rations,
            item.assigned_relief_center,
            item.road_status,
        ])
    writer.writerow([])
    writer.writerow(["Signing Authority", sitrep.signing_authority, sitrep.signing_title])
    writer.writerow(["Verification Hash", sitrep.verification_hash])

    return buf.getvalue().encode("utf-8")


def _pdf_escape(text: str) -> str:
    """Escape special characters for PDF literal strings."""
    return text.replace("\\", "\\\\").replace("(", "\\(").replace(")", "\\)")


def export_sitrep_pdf() -> bytes:
    """Generate a valid single-page PDF 1.4 SITREP document without external dependencies."""
    sitrep = generate_sitrep_report()

    lines = [
        f"PROJECT SHELTER - {sitrep.report_id} ({sitrep.incident_log_id})",
        f"Event: {sitrep.disaster_name} | {sitrep.disaster_category}",
        f"Generated (UTC): {sitrep.generated_at_iso} | Landfall ETA: {sitrep.landfall_eta}",
        "-" * 78,
        "1. HUMANITARIAN KPI SUMMARY",
        f"   Affected Population: {sitrep.kpi_summary.affected_population:,} ({sitrep.kpi_summary.evacuation_progress_pct}% evacuated)",
        f"   Water Required:      {sitrep.kpi_summary.water_fulfilled:,} / {sitrep.kpi_summary.water_required:,} L ({sitrep.kpi_summary.water_fulfilled_pct}%)",
        f"   Food Rations:        {sitrep.kpi_summary.food_fulfilled:,} / {sitrep.kpi_summary.food_required:,} Packs ({sitrep.kpi_summary.food_fulfilled_pct}%)",
        f"   Medical Kits:        {sitrep.kpi_summary.medicines_fulfilled:,} / {sitrep.kpi_summary.medicines_required:,} Kits ({sitrep.kpi_summary.medicines_fulfilled_pct}%)",
        f"   Roads: {sitrep.road_summary['passable']} Passable, {sitrep.road_summary['high_risk']} High Risk, {sitrep.road_summary['impassable']} Submerged",
        f"   Shelters: {sitrep.shelter_summary['current_occupants']:,} / {sitrep.shelter_summary['total_bed_capacity']:,} Beds ({sitrep.shelter_summary['occupancy_pct']}%)",
        "-" * 78,
        "2. SECTOR OPERATIONAL AUDIT",
    ]
    for sec in sitrep.sector_audit:
        lines.append(
            f"   {sec.sector_id} | {sec.sector_name[:26]:<26} | {sec.severity:<8} | "
            f"Pop {sec.population:>6,} | Risk {sec.flood_risk_probability:>2}% | {sec.assigned_relief_center[:24]}"
        )
    lines.extend([
        "-" * 78,
        f"Authority: {sitrep.signing_authority} ({sitrep.signing_title})",
        f"Hash: {sitrep.verification_hash}",
    ])

    # Build PDF content stream
    stream_cmds = ["BT", "/F1 9 Tf", "40 760 Td", "14 TL"]
    for idx, line in enumerate(lines):
        escaped = _pdf_escape(line)
        if idx == 0:
            stream_cmds.append(f"({escaped}) Tj")
        else:
            stream_cmds.append(f"T* ({escaped}) Tj")
    stream_cmds.append("ET")
    stream_bytes = "\n".join(stream_cmds).encode("latin-1", errors="replace")

    objects = [
        b"1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n",
        b"2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n",
        b"3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>\nendobj\n",
        f"4 0 obj\n<< /Length {len(stream_bytes)} >>\nstream\n".encode("ascii") + stream_bytes + b"\nendstream\nendobj\n",
        b"5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Courier >>\nendobj\n",
    ]

    pdf_buf = io.BytesIO()
    pdf_buf.write(b"%PDF-1.4\n")
    offsets = [0]
    for obj in objects:
        offsets.append(pdf_buf.tell())
        pdf_buf.write(obj)

    xref_pos = pdf_buf.tell()
    pdf_buf.write(f"xref\n0 {len(objects) + 1}\n".encode("ascii"))
    pdf_buf.write(b"0000000000 65535 f \n")
    for off in offsets[1:]:
        pdf_buf.write(f"{off:010d} 00000 n \n".encode("ascii"))

    pdf_buf.write(
        f"trailer\n<< /Size {len(objects) + 1} /Root 1 0 R >>\nstartxref\n{xref_pos}\n%%EOF\n".encode("ascii")
    )
    return pdf_buf.getvalue()
