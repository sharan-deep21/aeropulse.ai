"""
Unit tests for the Routine & Exposure Mitigation Engine in AeroPulse AI.
Verifies hour-by-hour scheduling, respirator specifications, and heuristic fallbacks.
"""

import pytest
from app.schemas.smog import AirQualityDefenseRequest, RoutineSchedule
from app.services.routine_engine import _build_heuristic_routine, generate_routine_schedule


@pytest.mark.asyncio
async def test_generate_routine_schedule_family(
    sample_family_request: AirQualityDefenseRequest,
) -> None:
    """Verify routine generation for family produces timeline and safe windows."""
    schedule = await generate_routine_schedule(sample_family_request)
    assert isinstance(schedule, RoutineSchedule)
    assert len(schedule.daily_routine_timeline) >= 3
    assert schedule.safe_exercise_window != ""
    assert schedule.optimal_commute_window != ""
    assert schedule.peak_smog_warning != ""


@pytest.mark.asyncio
async def test_generate_routine_schedule_commuter(
    sample_commuter_request: AirQualityDefenseRequest,
) -> None:
    """Verify routine generation for commuter provides commute window and protective actions."""
    schedule = await generate_routine_schedule(sample_commuter_request)
    assert isinstance(schedule, RoutineSchedule)
    assert len(schedule.daily_routine_timeline) >= 3
    assert any("commute" in item.activity_type.lower() for item in schedule.daily_routine_timeline)


def test_build_heuristic_routine_fallback(sample_senior_request: AirQualityDefenseRequest) -> None:
    """Verify deterministic fallback engine produces complete structured data without network."""
    schedule = _build_heuristic_routine(sample_senior_request)
    assert isinstance(schedule, RoutineSchedule)
    assert len(schedule.daily_routine_timeline) >= 4
    assert schedule.optimal_commute_window != ""
    assert len(schedule.peak_smog_warning) > 10
