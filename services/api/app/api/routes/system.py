from datetime import UTC, datetime

from fastapi import APIRouter

from app.core.config import get_settings
from app.schemas.system import HealthResponse, VersionResponse

router = APIRouter(tags=["system"])


@router.get("/health", response_model=HealthResponse, summary="API liveness")
async def health() -> HealthResponse:
    return HealthResponse(status="ok", service="api", timestamp=datetime.now(UTC))


@router.get("/version", response_model=VersionResponse, summary="API build metadata")
async def version() -> VersionResponse:
    settings = get_settings()
    return VersionResponse(
        name=settings.app_name,
        version="0.1.0",
        environment=settings.environment,
    )
