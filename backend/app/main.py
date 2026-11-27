"""
FastAPI Application Entry Point for AeroPulse AI.
Autonomous Urban Air Quality & Smog Defense Orchestrator.
"""

import logging
from collections.abc import AsyncGenerator
from contextlib import asynccontextmanager
from typing import Any

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.gzip import GZipMiddleware
from fastapi.responses import JSONResponse
from starlette.middleware.base import BaseHTTPMiddleware
from starlette.responses import Response

from app.config import get_settings
from app.routes.advisor import router as advisor_router
from app.routes.defense import router as defense_router
from app.routes.health import router as health_router

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s",
)
logger = logging.getLogger("aeropulse")


class SecurityHeadersMiddleware(BaseHTTPMiddleware):
    """Attach standard HTTP security headers to every API response."""

    async def dispatch(self, request: Request, call_next: Any) -> Response:
        """Forward request and enrich response with hardening headers."""
        response: Response = await call_next(request)
        response.headers["X-Content-Type-Options"] = "nosniff"
        response.headers["X-Frame-Options"] = "DENY"
        response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
        response.headers["Permissions-Policy"] = "geolocation=(), microphone=(), camera=()"
        return response


@asynccontextmanager
async def lifespan(_app: FastAPI) -> AsyncGenerator[None, None]:
    """Lifespan context manager for startup and shutdown orchestration."""
    settings = get_settings()
    logger.info(
        "Initializing AeroPulse AI Backend v%s in %s environment",
        settings.app_version,
        settings.app_env,
    )
    yield
    logger.info("AeroPulse AI Backend shutdown completed gracefully.")


def create_application() -> FastAPI:
    """Create, configure, and return the primary FastAPI application instance."""
    settings = get_settings()

    application = FastAPI(
        title="AeroPulse AI - Urban Air Quality Assistant",
        description=(
            "Autonomous Urban Air Quality & Smog Defense Orchestrator. "
            "Delivers dynamic low-emission routines, indoor air quality engineering, "
            "sustainable community alternatives, and real-time crisis defense simulations."
        ),
        version=settings.app_version,
        docs_url="/docs",
        redoc_url="/redoc",
        lifespan=lifespan,
    )

    application.add_middleware(SecurityHeadersMiddleware)
    application.add_middleware(GZipMiddleware, minimum_size=1000)
    application.add_middleware(
        CORSMiddleware,
        allow_origins=settings.allowed_origins,
        allow_credentials=True,
        allow_methods=["GET", "POST", "OPTIONS"],
        allow_headers=["*"],
    )

    @application.exception_handler(RequestValidationError)
    async def validation_exception_handler(
        request: Request, exc: RequestValidationError
    ) -> JSONResponse:
        """Handle request schema validation errors with structured JSON response."""
        logger.warning("Validation error on %s: %s", request.url.path, exc.errors())
        return JSONResponse(
            status_code=422,
            content={
                "error": "Unprocessable Entity",
                "message": "Input validation failed for the requested payload.",
                "details": exc.errors(),
            },
        )

    @application.exception_handler(Exception)
    async def global_exception_handler(request: Request, exc: Exception) -> JSONResponse:
        """Catch-all unhandled exception handler to prevent leak of sensitive traces."""
        logger.error("Unhandled exception at %s: %s", request.url.path, str(exc), exc_info=True)
        return JSONResponse(
            status_code=500,
            content={
                "error": "Internal Server Error",
                "message": (
                    "An unexpected system fault occurred. Please retry your request shortly."
                ),
            },
        )

    application.include_router(health_router, prefix="/api")
    application.include_router(defense_router, prefix="/api")
    application.include_router(advisor_router, prefix="/api")

    @application.get("/", tags=["System Root"], summary="Root Health & Metadata")
    async def root() -> dict[str, Any]:
        """Root endpoint returning service identity, version, and operational readiness status."""
        return {
            "service": "AeroPulse AI",
            "version": settings.app_version,
            "status": "operational",
            "documentation": "/docs",
            "purpose": "Urban Air Quality Defense & Smog Mitigation Orchestration",
        }

    return application


app = create_application()
