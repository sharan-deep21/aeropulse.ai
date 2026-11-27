"""
Master orchestrator service for AeroPulse AI.
Coordinates concurrent execution of Routine, Indoor Defense, Emission, and Impact engines.
"""

import asyncio
import logging

from app.schemas.smog import AirQualityDefenseRequest, AirQualityDefenseResponse
from app.services.emission_engine import generate_emission_alternatives
from app.services.impact_engine import generate_impact_metrics
from app.services.indoor_engine import generate_indoor_defense_plan
from app.services.routine_engine import generate_routine_schedule

logger = logging.getLogger(__name__)


async def generate_complete_defense_blueprint(
    request: AirQualityDefenseRequest,
) -> AirQualityDefenseResponse:
    """
    Execute all domain engines concurrently via asyncio.gather and compose complete blueprint.
    """
    logger.info(
        f"Orchestrating air quality defense blueprint for {request.city_or_region} "
        f"(AQI {request.baseline_aqi}, vertical {request.lifestyle_vertical.value})"
    )

    # Concurrently execute all domain modules
    routine_task = generate_routine_schedule(request)
    indoor_task = generate_indoor_defense_plan(request)
    emission_task = generate_emission_alternatives(request)
    impact_task = generate_impact_metrics(request)

    routine, indoor_defense, emission_alternatives, impact_metrics = await asyncio.gather(
        routine_task,
        indoor_task,
        emission_task,
        impact_task,
    )

    exec_summary = (
        f"Comprehensive smog defense blueprint formulated for {request.city_or_region} "
        f"at baseline AQI {request.baseline_aqi}. Tailored for "
        f"{request.lifestyle_vertical.value} lifestyle profile: implements sealed clean-air "
        "sanctuary zoning, diurnal inversion-aligned travel windows, DIY Corsi-Rosenthal "
        "cleaner engineering, and sustainable transit alternatives, achieving an estimated "
        f"{impact_metrics.estimated_pm25_inhalation_reduction_percent}% reduction in "
        "personal PM2.5 lung intake."
    )

    return AirQualityDefenseResponse(
        city_or_region=request.city_or_region,
        baseline_aqi=request.baseline_aqi,
        lifestyle_vertical=request.lifestyle_vertical,
        executive_summary=exec_summary,
        routine=routine,
        indoor_defense=indoor_defense,
        emission_alternatives=emission_alternatives,
        impact_metrics=impact_metrics,
    )
