"""
Unit tests for the Direct Impact Quantification Engine in AeroPulse AI.
Verifies PM2.5 inhalation reduction, carbon savings, clean air hours, and risk metrics.
"""

import pytest
from app.schemas.smog import AirQualityDefenseRequest, DirectImpactMetrics
from app.services.impact_engine import _build_heuristic_impact, generate_impact_metrics


@pytest.mark.asyncio
async def test_generate_impact_metrics(sample_family_request: AirQualityDefenseRequest) -> None:
    """Verify impact engine calculates direct health and ecological improvements."""
    metrics = await generate_impact_metrics(sample_family_request)
    assert isinstance(metrics, DirectImpactMetrics)
    assert 50.0 <= metrics.estimated_pm25_inhalation_reduction_percent <= 99.0
    assert metrics.daily_carbon_saved_kg >= 0.5
    assert metrics.clean_air_hours_gained >= 4
    assert len(metrics.impact_summary) > 20


def test_build_heuristic_impact_fallback(sample_senior_request: AirQualityDefenseRequest) -> None:
    """Verify deterministic fallback calculates rigorous numerical metrics based on baseline AQI."""
    metrics = _build_heuristic_impact(sample_senior_request)
    assert isinstance(metrics, DirectImpactMetrics)
    assert metrics.estimated_pm25_inhalation_reduction_percent > 60.0
    assert metrics.clean_air_hours_gained >= 8
