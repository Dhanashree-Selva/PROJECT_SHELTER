"""Affected Sectors and Disaster Vulnerability Routes."""

from typing import Optional
from fastapi import APIRouter, Query, HTTPException, status
from app.data.sample_data import SECTORS_DATA
from app.schemas.disaster import SectorResponse, SectorListResponse

router = APIRouter(prefix="/sectors", tags=["Affected Sectors"])


@router.get(
    "",
    response_model=SectorListResponse,
    status_code=status.HTTP_200_OK,
    summary="List Affected Sectors",
    description="Returns list of vulnerable sectors with demographic numbers, flood risk probabilities, water/food/medical demands, and assigned relief shelters. Supports filtering by severity and text search.",
)
async def list_sectors(
    severity: Optional[str] = Query(
        default=None,
        description="Filter sectors by severity level (e.g. Critical, High, Moderate). Case-insensitive."
    ),
    search: Optional[str] = Query(
        default=None,
        description="Search substring across sector name, zone, or assigned shelter."
    ),
) -> SectorListResponse:
    """Filter and retrieve affected administrative sectors."""
    results = SECTORS_DATA

    # Apply severity filter if provided and not "ALL"
    if severity and severity.strip().upper() != "ALL":
        target_sev = severity.strip().upper()
        results = [s for s in results if s["severity"].upper() == target_sev]

    # Apply search filter if provided
    if search and search.strip():
        query = search.strip().lower()
        results = [
            s for s in results
            if query in s["name"].lower()
            or query in s["zone"].lower()
            or query in s["assigned_relief_center"].lower()
            or query in s["id"].lower()
        ]

    validated_sectors = [SectorResponse(**s) for s in results]
    return SectorListResponse(total=len(validated_sectors), sectors=validated_sectors)


@router.get(
    "/{sector_id}",
    response_model=SectorResponse,
    status_code=status.HTTP_200_OK,
    summary="Get Specific Sector Details",
    description="Returns detailed telemetry for a single sector including road status, incident commander contact, and vulnerable demographic groups.",
)
async def get_sector_by_id(sector_id: str) -> SectorResponse:
    """Retrieve full sector record by sector ID."""
    normalized_id = sector_id.strip().upper()
    for s in SECTORS_DATA:
        if s["id"].upper() == normalized_id:
            return SectorResponse(**s)

    raise HTTPException(
        status_code=status.HTTP_404_NOT_FOUND,
        detail=f"Sector with ID '{sector_id}' was not found in the district registry."
    )

