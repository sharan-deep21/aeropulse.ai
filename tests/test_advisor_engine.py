"""
Unit tests for the Crisis Advisor and Dynamic Simulation Engine in AeroPulse AI.
Verifies real-time scenario evaluations, emergency pivots, and heuristic fallbacks.
"""

import pytest
from app.schemas.smog import WhatIfCrisisRequest, WhatIfCrisisResponse
from app.services.advisor_engine import _build_heuristic_crisis_response, simulate_crisis_scenario


@pytest.mark.asyncio
async def test_simulate_crisis_scenario(sample_crisis_request: WhatIfCrisisRequest) -> None:
    """Verify crisis simulator produces rapid emergency protocols and pivots."""
    result = await simulate_crisis_scenario(sample_crisis_request)
    assert isinstance(result, WhatIfCrisisResponse)
    assert len(result.immediate_emergency_actions) >= 2
    assert result.routine_pivot != ""
    assert result.indoor_pivot != ""
    assert 0.0 <= result.health_safety_score <= 1.0


def test_build_heuristic_crisis_spike_fallback() -> None:
    """Verify fallback response for sudden severe pollution spike."""
    req = WhatIfCrisisRequest(
        city_or_region="Delhi-NCR",
        baseline_aqi=450,
        crisis_scenario="Sudden AQI spike to 550 due to stubble burning and wind stall.",
    )
    res = _build_heuristic_crisis_response(req)
    assert isinstance(res, WhatIfCrisisResponse)
    assert any("N95" in act or "seal" in act.lower() for act in res.immediate_emergency_actions)
    assert res.health_safety_score >= 0.85


def test_build_heuristic_crisis_power_outage_fallback() -> None:
    """Verify fallback response for purifier breakdown or power outage."""
    req = WhatIfCrisisRequest(
        city_or_region="Lahore",
        baseline_aqi=320,
        crisis_scenario="Rolling blackouts causing purifier outage for 6 hours.",
    )
    res = _build_heuristic_crisis_response(req)
    assert isinstance(res, WhatIfCrisisResponse)
    assert (
        "filtration" in res.scenario_analysis.lower() or "passive" in res.scenario_analysis.lower()
    )
    assert res.health_safety_score >= 0.80
