"""Health and readiness check endpoints for AeroPulse AI."""

from typing import Any

from fastapi import APIRouter

from app import __version__
from app.config import get_settings

router = APIRouter(tags=["Health"])


@router.get("/health", summary="Service Health & Diagnostic Readiness")
async def health_check() -> dict[str, Any]:
    """Verify backend API readiness, active model config, and service status."""
    settings = get_settings()
    has_key = bool(
        settings.gemini_api_key and settings.gemini_api_key != "your_gemini_api_key_here"
    )

    return {
        "status": "healthy",
        "service": "AeroPulse AI Backend",
        "version": __version__,
        "gemini_model": settings.gemini_model,
        "api_key_configured": has_key,
    }
