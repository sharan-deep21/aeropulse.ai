"""
Unit tests for the Low-Emission Alternatives Engine in AeroPulse AI.
Verifies sustainable substitutions, energy conservation actions, and community syndication.
"""

import pytest
from app.schemas.smog import AirQualityDefenseRequest, EmissionAlternatives
from app.services.emission_engine import (
    _build_heuristic_emission_alternatives,
    generate_emission_alternatives,
)


@pytest.mark.asyncio
async def test_generate_emission_alternatives(
    sample_family_request: AirQualityDefenseRequest,
) -> None:
    """Verify emission engine suggests tangible substitutions and community initiatives."""
    alternatives = await generate_emission_alternatives(sample_family_request)
    assert isinstance(alternatives, EmissionAlternatives)
    assert len(alternatives.personal_transport_alternatives) >= 2
    assert len(alternatives.energy_conservation_actions) >= 2
    assert alternatives.neighborhood_collective_impact != ""


def test_build_heuristic_emission_fallback(
    sample_commuter_request: AirQualityDefenseRequest,
) -> None:
    """Verify deterministic fallback constructs practical low-emission alternatives."""
    alternatives = _build_heuristic_emission_alternatives(sample_commuter_request)
    assert isinstance(alternatives, EmissionAlternatives)
    assert len(alternatives.personal_transport_alternatives) >= 3
    first_item = alternatives.personal_transport_alternatives[0]
    assert first_item.category != ""
    assert first_item.conventional_practice != ""
    assert first_item.sustainable_alternative != ""
