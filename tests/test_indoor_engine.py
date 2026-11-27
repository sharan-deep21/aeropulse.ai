"""
Unit tests for the Indoor Air Quality Defense & DIY Cleaner Engine in AeroPulse AI.
Verifies room-specific protocols, Corsi-Rosenthal cleaner engineering, and fallback coverage.
"""

import pytest
from app.schemas.smog import AirQualityDefenseRequest, IndoorDefensePlan
from app.services.indoor_engine import _build_heuristic_indoor_defense, generate_indoor_defense_plan


@pytest.mark.asyncio
async def test_generate_indoor_defense_plan_family(
    sample_family_request: AirQualityDefenseRequest,
) -> None:
    """Verify indoor defense plan constructs room protocols and DIY cleaner instructions."""
    plan = await generate_indoor_defense_plan(sample_family_request)
    assert isinstance(plan, IndoorDefensePlan)
    assert len(plan.room_protocols) >= 2
    assert (
        "cleaner" in plan.diy_cleaner_guide.lower()
        or "box fan" in plan.diy_cleaner_guide.lower()
        or "merv" in plan.diy_cleaner_guide.lower()
    )
    assert plan.air_purifier_runtime_schedule != ""


def test_build_heuristic_indoor_plan_fallback(
    sample_senior_request: AirQualityDefenseRequest,
) -> None:
    """Verify deterministic fallback creates comprehensive room containment protocols."""
    plan = _build_heuristic_indoor_defense(sample_senior_request)
    assert isinstance(plan, IndoorDefensePlan)
    assert len(plan.room_protocols) >= 3
    room_names = [r.room_name for r in plan.room_protocols]
    assert any("Bedroom" in name or "Sanctuary" in name for name in room_names)
    assert plan.overall_strategy != ""
