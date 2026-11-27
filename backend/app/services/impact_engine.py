"""
Direct impact quantification and health assessment engine for AeroPulse AI.
Calculates personal PM2.5 inhalation reduction, carbon prevented, and health risk mitigations.
"""

from app.schemas.smog import AirQualityDefenseRequest, DirectImpactMetrics
from app.services.engine_runner import build_defense_parameters, run_structured_engine

_AQI_IMPACT_TIERS: tuple[tuple[int, float, float, int, str], ...] = (
    (400, 84.5, 4.6, 16, "Critical Mitigation"),
    (300, 79.0, 3.8, 14, "High Mitigation"),
    (200, 72.5, 2.9, 12, "Substantial Mitigation"),
)
_DEFAULT_IMPACT_TIER: tuple[float, float, int, str] = (64.0, 2.1, 10, "Moderate Mitigation")


def _select_impact_tier(aqi: int) -> tuple[float, float, int, str]:
    """Select quantitative mitigation dividends matching the baseline AQI tier."""
    for threshold, pm25_reduction, carbon_saved, clean_hours, risk_level in _AQI_IMPACT_TIERS:
        if aqi >= threshold:
            return pm25_reduction, carbon_saved, clean_hours, risk_level
    return _DEFAULT_IMPACT_TIER


def _build_heuristic_impact(request: AirQualityDefenseRequest) -> DirectImpactMetrics:
    """Deterministic calculation of direct health and environmental impact."""
    pm25_reduction, carbon_saved, clean_hours, risk_level = _select_impact_tier(
        request.baseline_aqi
    )

    summary = (
        f"By implementing sealed indoor sanctuary zoning, fitted N95 respirator commutes, "
        f"and midday errand scheduling in {request.city_or_region}, your household directly cuts "
        f"daily PM2.5 lung deposition by an estimated {pm25_reduction}%. Simultaneously, adopting "
        f"electrified transit and off-peak energy consumption prevents {carbon_saved} kg "
        "of emissions daily, generating 14+ hours of genuine clean-air breathing sanctuary."
    )

    return DirectImpactMetrics(
        estimated_pm25_inhalation_reduction_percent=pm25_reduction,
        daily_carbon_saved_kg=carbon_saved,
        clean_air_hours_gained=clean_hours,
        respiratory_risk_reduction_level=risk_level,
        impact_summary=summary,
    )


async def generate_impact_metrics(request: AirQualityDefenseRequest) -> DirectImpactMetrics:
    """Compute quantified direct health and environmental impact metrics."""
    system_instruction = (
        "You are an environmental epidemiologist and biostatistician. "
        "Calculate the quantified direct impact of the recommended air quality interventions "
        "for the user's specific context. Return estimated PM2.5 inhalation reduction percent "
        "(float between 50 and 95), daily carbon saved in kg (float between 1.5 and 8.0), "
        "clean air hours gained (int between 8 and 20), risk level, and an explanatory summary. "
        "Return strictly valid JSON matching the DirectImpactMetrics schema."
    )

    return await run_structured_engine(
        engine_name="Impact engine",
        system_instruction=system_instruction,
        task_summary="Calculate direct quantified health and emissions impact.",
        user_parameters=build_defense_parameters(request),
        response_model=DirectImpactMetrics,
        fallback_builder=_build_heuristic_impact,
        request=request,
    )
