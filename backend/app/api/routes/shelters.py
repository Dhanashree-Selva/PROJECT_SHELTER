"""Relief Centers and Shelter Facility Routes."""

from typing import Optional
from fastapi import APIRouter, Query, HTTPException, status
from app.data.sample_data import SHELTERS_DATA
from app.schemas.disaster import ShelterResponse, ShelterListResponse

router = APIRouter(prefix="/shelters", tags=["Relief Shelters"])


@router.get(
    "",
    response_model=ShelterListResponse,
    status_code=status.HTTP_200_OK,
    summary="List Designated Relief Shelters",
    description="Returns designated cyclone shelters and field hospitals with bed capacity, current occupants, coordinates, generator fuel runtime, and stocked emergency inventory.",
)
async def list_shelters(
    search: Optional[str] = Query(
        default=None,
        description="Filter shelters by name, location, or facility type."
    ),
) -> ShelterListResponse:
    """Retrieve all operational relief centers and shelters."""
    results = SHELTERS_DATA

    if search and search.strip():
        query = search.strip().lower()
        results = [
            s for s in results
            if query in s["name"].lower()
            or query in s["location"].lower()
            or query in s["type"].lower()
            or query in s["id"].lower()
        ]

    validated_shelters = [ShelterResponse(**s) for s in results]
    return ShelterListResponse(total=len(validated_shelters), shelters=validated_shelters)


@router.get(
    "/{shelter_id}",
    response_model=ShelterResponse,
    status_code=status.HTTP_200_OK,
    summary="Get Specific Shelter Facility",
    description="Returns detailed capacity, on-site medical staff, fuel autonomy, and inventory breakdown for a specific relief shelter.",
)
async def get_shelter_by_id(shelter_id: str) -> ShelterResponse:
    """Retrieve full shelter facility record by ID."""
    normalized_id = shelter_id.strip().upper()
    for s in SHELTERS_DATA:
        if s["id"].upper() == normalized_id:
            return ShelterResponse(**s)

    raise HTTPException(
        status_code=status.HTTP_404_NOT_FOUND,
        detail=f"Shelter with ID '{shelter_id}' was not found in the civil defense registry."
    )

