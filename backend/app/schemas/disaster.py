"""Pydantic schemas for the Disaster Management module.
Includes validation models for active disaster, metrics overview, sectors, and relief shelters.
"""

from typing import List, Optional
from pydantic import BaseModel, Field


# ---------------------------------------------------------
# 1. Active Disaster Event Schemas
# ---------------------------------------------------------

class DisasterCurrentResponse(BaseModel):
    """Schema for the active disaster scenario monitoring status."""
    id: str = Field(..., description="Unique disaster event identifier", examples=["DIS-2026-VARDAN"])
    name: str = Field(..., description="Official designated event name", examples=["Cyclone & Flash Flood 'VARDAN'"])
    category: str = Field(..., description="Meteorological disaster categorization", examples=["Category 4 Severe Cyclonic Storm"])
    status: str = Field(..., description="Disaster staging and timeline status", examples=["PRE-IMPACT STAGING (T-11h)"])
    alert_level: str = Field(..., description="Civil emergency threat level", examples=["CRITICAL ALERT - CODE ORANGE"])
    landfall_eta: str = Field(..., description="Human-readable countdown to projected landfall", examples=["11 Hours 30 Mins"])
    landfall_eta_hours: float = Field(..., description="Calculated hours until landfall", examples=[11.5])
    wind_speed: str = Field(..., description="Wind speed telemetry metrics", examples=["165 km/h gusts to 190 km/h"])
    rainfall_predicted: str = Field(..., description="Predicted precipitation volume", examples=["320mm / 24hrs"])
    surge_height: str = Field(..., description="Estimated coastal storm surge height", examples=["3.8m above astronomical tide"])
    active_zones: int = Field(..., description="Number of administrative zones under active threat", examples=[12])
    evacuation_progress_pct: float = Field(..., description="District-wide evacuation completion percentage", examples=[64.2])
    monitoring_source: str = Field(..., description="Source agency / sensor feed attribution", examples=["INSAT-3DR Doppler Radar & Hydrological Telemetry"])


# ---------------------------------------------------------
# 2. Overview Metrics Schemas
# ---------------------------------------------------------

class AffectedPopulationDetail(BaseModel):
    total: int = Field(..., description="Total civilian population in hazard impact zone", examples=[148250])
    unit: str = Field(default="civilians")
    change: str = Field(default="+12.4% projected")
    trend: str = Field(default="up")
    subtext: str = Field(default="76,400 in red flood-inundation zone")
    high_risk_pct: float = Field(default=51.5)
    evacuated: int = Field(default=95180)
    evacuation_pct: float = Field(default=64.2)


class CommodityMetricDetail(BaseModel):
    total: int = Field(..., description="Total calculated emergency requirement")
    unit: str = Field(..., description="Measurement unit (Liters, packs, kits, units)")
    change: str = Field(..., description="Operational guideline or quota context")
    trend: str = Field(..., description="Urgency / trajectory trend label")
    fulfilled: int = Field(..., description="Quantity already dispatched or secured")
    fulfilled_pct: float = Field(..., description="Percentage of total demand fulfilled")
    deficit: int = Field(..., description="Remaining unmet deficit gap")
    subtext: Optional[str] = Field(None, description="Contextual note or vulnerability factor")


class MetricsOverviewResponse(BaseModel):
    """Aggregate humanitarian demand and relief overview metrics."""
    affected_population: AffectedPopulationDetail
    water_required: CommodityMetricDetail
    food_required: CommodityMetricDetail
    medicines_required: CommodityMetricDetail
    other_supplies: CommodityMetricDetail


# ---------------------------------------------------------
# 3. Affected Sectors Schemas
# ---------------------------------------------------------

class SectorPredictedDemand(BaseModel):
    water_liters: int = Field(..., description="72-hour drinking water requirement in liters")
    food_rations: int = Field(..., description="72-hour MRE survival ration packs")
    medicine_kits: int = Field(..., description="Trauma and epidemic medical prevention kits")


class SectorResponse(BaseModel):
    """Schema representing an affected administrative sector."""
    id: str = Field(..., description="Sector identifier", examples=["SEC-01"])
    name: str = Field(..., description="Sector name", examples=["Coastal Haven Delta"])
    zone: str = Field(..., description="Geographical zone", examples=["North Coastline"])
    severity: str = Field(..., description="Severity classification: Critical, High, Moderate", examples=["Critical"])
    population: int = Field(..., description="Resident civilian population", examples=[34200])
    evacuation_status: str = Field(..., description="Evacuation status description", examples=["72% Evacuated"])
    evacuation_pct: float = Field(..., description="Evacuation completion percentage", examples=[72.0])
    flood_risk_probability: int = Field(..., description="Flood inundation risk probability (0-100%)", examples=[94])
    vulnerability_index: int = Field(..., description="Composite vulnerability score (0-100)", examples=[92])
    predicted_demand: SectorPredictedDemand
    assigned_relief_center_id: str = Field(..., description="Linked relief shelter ID", examples=["RC-01"])
    assigned_relief_center: str = Field(..., description="Linked relief shelter facility name", examples=["Delta Apex Relief Hub (Hub-1)"])
    center_distance: str = Field(..., description="Distance to assigned center with unit", examples=["8.4 km"])
    center_distance_km: float = Field(..., description="Distance in kilometers", examples=[8.4])
    eta_supplies: str = Field(..., description="Estimated supply transport transit time", examples=["45 mins"])
    road_status: str = Field(..., description="Current route viability status", examples=["NH-16 Delta Overpass Flooded - Use Canal Bypass"])
    priority_rank: int = Field(..., description="AI intervention ranking priority (1 = highest urgency)", examples=[1])
    contact_officer: str = Field(..., description="Designated field incident commander", examples=["Maj. S. Banerjee (NDRF)"])
    special_needs: str = Field(..., description="Specific vulnerable population notes", examples=["420 elderly, 110 pregnant women in low wards"])


class SectorListResponse(BaseModel):
    """Response envelope for filtered sector listings."""
    total: int = Field(..., description="Total sectors returned after applying query filters")
    sectors: List[SectorResponse]


# ---------------------------------------------------------
# 4. Relief Shelters Schemas
# ---------------------------------------------------------

class ShelterCoordinates(BaseModel):
    lat: float = Field(..., description="Latitude coordinate", examples=[19.812])
    lng: float = Field(..., description="Longitude coordinate", examples=[85.831])


class ShelterInventory(BaseModel):
    water_storage_liters: int = Field(..., description="Clean water storage tank capacity in liters")
    genset_fuel_hours: int = Field(..., description="Hours of auxiliary generator fuel remaining")
    medical_trauma_beds: int = Field(..., description="Dedicated emergency trauma/clinical beds")
    mre_ration_packs: int = Field(..., description="Ready-to-eat ration units on-site")
    blankets_tarps: int = Field(..., description="Blankets and tarpaulins in inventory")


class ShelterResponse(BaseModel):
    """Schema representing an active civil protection relief shelter."""
    id: str = Field(..., description="Shelter facility identifier", examples=["RC-01"])
    name: str = Field(..., description="Facility name", examples=["Delta Apex Relief Hub (Hub-1)"])
    type: str = Field(..., description="Facility structural type", examples=["Mega Cyclone Shelter"])
    location: str = Field(..., description="Geographical location descriptor", examples=["Coastal Haven North"])
    capacity: int = Field(..., description="Maximum bed/occupant capacity", examples=[12000])
    current_occupants: int = Field(..., description="Current verified civilian occupants", examples=[9840])
    occupancy_pct: float = Field(..., description="Occupancy percentage utilization", examples=[82.0])
    medical_staff: int = Field(..., description="Medical doctors and nurses deployed", examples=[28])
    genset_fuel_hours: int = Field(..., description="Generator fuel autonomy in hours", examples=[72])
    stock_status: str = Field(..., description="Stock replenishment status", examples=["Good"])
    water_storage_liters: int = Field(..., description="On-site water capacity in liters", examples=[90000])
    coordinates: ShelterCoordinates
    inventory: ShelterInventory
    assigned_sectors: List[str] = Field(default_factory=list, description="Associated sector IDs assigned to this shelter")


class ShelterListResponse(BaseModel):
    """Response envelope for relief shelter listings."""
    total: int = Field(..., description="Total shelters registered")
    shelters: List[ShelterResponse]

