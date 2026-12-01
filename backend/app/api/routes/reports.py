"""Module 4 Routes: Reports, SITREP Generator, Export & Live Updates Feed."""

from typing import Optional, Literal
from fastapi import APIRouter, Query, Response, status

from app.schemas.reports import UpdatesListResponse, SitrepReportResponse
from app.services.reporting import (
    get_recent_updates,
    generate_sitrep_report,
    export_sitrep_csv,
    export_sitrep_pdf,
)

router = APIRouter(prefix="/reports", tags=["Reports & SITREP"])


@router.get(
    "/updates",
    response_model=UpdatesListResponse,
    status_code=status.HTTP_200_OK,
    summary="Get Live Crisis Situation Updates Feed",
    description="Returns chronological situation alerts with optional filtering (ALL, CRITICAL, AI, SUCCESS).",
)
async def fetch_updates_feed(
    update_type: Optional[str] = Query(
        default=None,
        alias="type",
        description="Filter updates by type: ALL, CRITICAL, AI, SUCCESS",
    )
) -> UpdatesListResponse:
    """Retrieve crisis intelligence updates."""
    return get_recent_updates(update_type=update_type)


@router.get(
    "/sitrep/latest",
    response_model=SitrepReportResponse,
    status_code=status.HTTP_200_OK,
    summary="Get Latest Situation Report (SITREP)",
    description="Compiles and returns the official Situation Report (SITREP #07) with KPIs, sector audits, road summary, and shelter summary.",
)
async def fetch_latest_sitrep() -> SitrepReportResponse:
    """Retrieve structured SITREP #07 JSON report."""
    return generate_sitrep_report()


@router.get(
    "/sitrep/export",
    status_code=status.HTTP_200_OK,
    summary="Export SITREP as CSV or PDF",
    description="Generates and streams a downloadable CSV or PDF file for the latest SITREP.",
)
async def download_sitrep_export(
    format: Literal["csv", "pdf"] = Query(default="csv", description="Export file format: csv or pdf")
) -> Response:
    """Stream downloadable CSV or PDF SITREP document."""
    if format == "pdf":
        pdf_bytes = export_sitrep_pdf()
        return Response(
            content=pdf_bytes,
            media_type="application/pdf",
            headers={"Content-Disposition": 'attachment; filename="project_shelter_sitrep_07.pdf"'},
        )

    csv_bytes = export_sitrep_csv()
    return Response(
        content=csv_bytes,
        media_type="text/csv; charset=utf-8",
        headers={"Content-Disposition": 'attachment; filename="project_shelter_sitrep_07.csv"'},
    )
