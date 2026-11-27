"""
Daily routine and outdoor exposure optimization engine for AeroPulse AI.
Calculates safe travel and exercise windows based on diurnal inversion dynamics.
"""

from app.schemas.smog import AirQualityDefenseRequest, RoutineSchedule
from app.services.engine_runner import build_defense_parameters, run_structured_engine

_HIGH_SMOG_AQI = 300
_MODERATE_VENTILATION_AQI = 250
_FILTERED_OPEN_AQI = 200


def _build_heuristic_routine(request: AirQualityDefenseRequest) -> RoutineSchedule:
    """Deterministic fallback routine schedule based on inversion kinetics."""
    is_high_smog = request.baseline_aqi >= _HIGH_SMOG_AQI

    slots = [
        {
            "time_window": "06:00 - 08:30",
            "activity_type": "Morning Commute / School Departure",
            "exposure_risk": "SEVERE" if is_high_smog else "MODERATE",
            "actionable_guidance": (
                "Severe boundary layer inversion traps toxic particulates near surface. "
                "Keep vehicle windows sealed on AC recirculate and wear a fitted N95."
            ),
            "ventilation_status": "SEALED",
        },
        {
            "time_window": "08:30 - 11:30",
            "activity_type": "Work / Study Core Focus",
            "exposure_risk": "MODERATE",
            "actionable_guidance": (
                "Run indoor purifiers on high speed. Ensure weatherstripping on perimeter "
                "doors prevents ambient particulate infiltration."
            ),
            "ventilation_status": "SEALED",
        },
        {
            "time_window": "11:30 - 15:30",
            "activity_type": "Midday Transition & Safe Window",
            "exposure_risk": "LOW"
            if request.baseline_aqi < _MODERATE_VENTILATION_AQI
            else "MODERATE",
            "actionable_guidance": (
                "Solar warming disperses ground-level inversion. Optimal window for essential "
                "errands and brief filtered cross-ventilation if indoor CO2 rises."
            ),
            "ventilation_status": (
                "FILTERED_OPEN" if request.baseline_aqi < _FILTERED_OPEN_AQI else "CIRCULATE"
            ),
        },
        {
            "time_window": "15:30 - 18:30",
            "activity_type": "Evening Return Commute",
            "exposure_risk": "MODERATE",
            "actionable_guidance": (
                "Pre-cool or pre-warm interior spaces. Avoid open two-wheeler transit; "
                "select electrified rail or carpools equipped with HEPA cabin filters."
            ),
            "ventilation_status": "SEALED",
        },
        {
            "time_window": "18:30 - 22:00",
            "activity_type": "Home Evening & Dinner Preparation",
            "exposure_risk": "MODERATE",
            "actionable_guidance": (
                "Surface cooling traps evening emissions. Run kitchen range hood continuously "
                "and isolate bedrooms to preserve clean-air sleeping zones."
            ),
            "ventilation_status": "SEALED",
        },
        {
            "time_window": "22:00 - 06:00",
            "activity_type": "Overnight Sleep Recovery",
            "exposure_risk": "SEVERE",
            "actionable_guidance": (
                "Overnight inversion layer reaches minimum altitude. Keep purifiers in sleep "
                "mode at bedside within 1.5 meters of breathing zone."
            ),
            "ventilation_status": "CIRCULATE",
        },
    ]

    return RoutineSchedule(
        safe_exercise_window=(
            "12:30 - 14:30 (Indoor sheltered workouts only during peak winter smog)"
        ),
        optimal_commute_window="10:00 - 11:00 or transit staggered after 09:30",
        daily_routine_timeline=slots,
        peak_smog_warning=(
            "Severe ground level inversion locks particulate matter between 22:00 and 08:30. "
            "Outdoor physical exertion strictly discouraged."
        ),
    )


async def generate_routine_schedule(request: AirQualityDefenseRequest) -> RoutineSchedule:
    """Generate optimized daily schedule mitigating particulate exposure."""
    system_instruction = (
        "You are an expert environmental health epidemiologist and urban planning scientist. "
        "Analyze the user's city, current AQI, and lifestyle profile to create an hour-by-hour "
        "daily routine schedule that minimizes particulate matter (PM2.5/PM10) exposure. "
        "Factor in diurnal meteorological temperature inversions (smog is worst at dawn/night, "
        "disperses mid-day). Return strictly valid JSON matching the RoutineSchedule schema."
    )

    return await run_structured_engine(
        engine_name="Routine engine",
        system_instruction=system_instruction,
        task_summary="Formulate a daily air quality navigation schedule.",
        user_parameters=build_defense_parameters(request),
        response_model=RoutineSchedule,
        fallback_builder=_build_heuristic_routine,
        request=request,
    )
