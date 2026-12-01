"""Pydantic v2 schemas for Module 4: Reports, SITREP Generator & Live Updates."""

from typing import List
from pydantic import BaseModel, Field


class UpdateItemResponse(BaseModel):
    """Chronological crisis situation feed entry."""
    id: str
    timestamp: str
    type: str
    badge: str
    title: str
    description: str
    source: str
    coordinates: str


class UpdatesListResponse(BaseModel):
    """Filtered SITREP live updates list."""
    total: int
    updates: List[UpdateItemResponse]


class SitrepKpiSummary(BaseModel):
    affected_population: int
    evacuation_progress_pct: float
    water_fulfilled: int
    water_required: int
    water_fulfilled_pct: float
    food_fulfilled: int
    food_required: int
    food_fulfilled_pct: float
    medicines_fulfilled: int
    medicines_required: int
    medicines_fulfilled_pct: float


class SitrepSectorAuditItem(BaseModel):
    sector_id: str
    sector_name: str
    severity: str
    population: int
    flood_risk_probability: int
    water_staged_liters: int
    food_staged_rations: int
    assigned_relief_center: str
    road_status: str


class SitrepReportResponse(BaseModel):
    """Official standardized Situation Report (SITREP) payload."""
    report_id: str = Field(..., examples=["SITREP-07"])
    incident_log_id: str = Field(..., examples=["NDRF-2026-049"])
    generated_at_iso: str
    classification: str
    disaster_name: str
    disaster_category: str
    landfall_eta: str
    executive_summary: str
    kpi_summary: SitrepKpiSummary
    sector_audit: List[SitrepSectorAuditItem]
    road_summary: dict
    shelter_summary: dict
    signing_authority: str
    signing_title: str
    verification_hash: str
