"""
Air quality defense endpoints for AeroPulse AI.
Includes complete blueprint generation and modular component recalculations.
"""

from fastapi import APIRouter, Depends, Request

from app.schemas.smog import (
    AirQualityDefenseRequest,
    AirQualityDefenseResponse,
    DirectImpactMetrics,
    EmissionAlternatives,
    IndoorDefensePlan,
    RoutineSchedule,
)
from app.services.defense_orchestrator import generate_complete_defense_blueprint
from app.services.emission_engine import generate_emission_alternatives
from app.services.impact_engine import generate_impact_metrics
from app.services.indoor_engine import generate_indoor_defense_plan
from app.services.routine_engine import generate_routine_schedule
from app.utils.rate_limiter import get_rate_limiter

router = APIRouter(prefix="/defense", tags=["Air Quality Defense"])


def rate_limit_dependency(request: Request) -> None:
    """Enforce per-IP sliding window rate limiting."""
    limiter = get_rate_limiter()
    limiter.check_rate_limit(request)


@router.post(
    "",
    response_model=AirQualityDefenseResponse,
    summary="Generate Complete Air Quality Defense Blueprint",
    dependencies=[Depends(rate_limit_dependency)],
)
async def create_defense_plan(request: AirQualityDefenseRequest) -> AirQualityDefenseResponse:
    """
    Generate comprehensive, context-aware air quality defense blueprint.
    Concurrently executes Routine, Indoor Defense, Emission Alternatives, and Impact engines.
    """
    return await generate_complete_defense_blueprint(request)


@router.post(
    "/routine",
    response_model=RoutineSchedule,
    summary="Recalculate Routine & Exposure Schedule Only",
    dependencies=[Depends(rate_limit_dependency)],
)
async def recalculate_routine(request: AirQualityDefenseRequest) -> RoutineSchedule:
    """Recalculate hour-by-hour exposure schedule and safe commute windows."""
    return await generate_routine_schedule(request)


@router.post(
    "/indoor",
    response_model=IndoorDefensePlan,
    summary="Recalculate Indoor Defense & DIY Cleaner Plan Only",
    dependencies=[Depends(rate_limit_dependency)],
)
async def recalculate_indoor(request: AirQualityDefenseRequest) -> IndoorDefensePlan:
    """Recalculate room-by-room defense protocols and DIY Corsi-Rosenthal cleaner guide."""
    return await generate_indoor_defense_plan(request)


@router.post(
    "/emission",
    response_model=EmissionAlternatives,
    summary="Recalculate Low-Emission Alternatives Only",
    dependencies=[Depends(rate_limit_dependency)],
)
async def recalculate_emission(request: AirQualityDefenseRequest) -> EmissionAlternatives:
    """Recalculate accessible low-emission substitutions and community actions."""
    return await generate_emission_alternatives(request)


@router.post(
    "/impact",
    response_model=DirectImpactMetrics,
    summary="Recalculate Direct Impact & Health Metrics Only",
    dependencies=[Depends(rate_limit_dependency)],
)
async def recalculate_impact(request: AirQualityDefenseRequest) -> DirectImpactMetrics:
    """Recalculate personal PM2.5 inhalation reduction and carbon metrics."""
    return await generate_impact_metrics(request)
