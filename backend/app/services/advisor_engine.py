"""
Dynamic What-If crisis simulation and emergency advisor engine for AeroPulse AI.
Evaluates sudden air quality spikes, equipment failures, or mandatory transit scenarios.
"""

import json
import logging

from app.schemas.smog import WhatIfCrisisRequest, WhatIfCrisisResponse
from app.services.llm_service import get_llm_service
from app.utils.security import build_sandboxed_prompt

logger = logging.getLogger(__name__)


def _build_heuristic_crisis_response(request: WhatIfCrisisRequest) -> WhatIfCrisisResponse:
    """Deterministic fallback crisis simulation response."""
    scenario_lower = request.crisis_scenario.lower()

    if "spike" in scenario_lower or "450" in scenario_lower or "hazardous" in scenario_lower:
        analysis = (
            f"Hazardous pollution surge in {request.city_or_region} creates an acute health "
            "hazard. Fine particulates penetrate ordinary non-certified masks within minutes."
        )
        actions = [
            "Mandate certified N95 or FFP2 respirators with complete facial seal outdoors.",
            "Seal all exterior fresh air intake dampers and window frames with masking tape.",
            "Cluster all household members inside the primary bedroom clean sanctuary.",
            "Set DIY box fan filters and purifiers to maximum continuous throughput.",
        ]
        routine_pivot = (
            "Cancel all non-essential outdoor transit, sports, and commutes; "
            "switch to remote work and home study."
        )
        indoor_pivot = (
            "Create double air-lock at entryways using hung damp towels to trap incoming drafts."
        )
        safety_score = 0.94

    elif "power" in scenario_lower or "outage" in scenario_lower or "purifier" in scenario_lower:
        analysis = (
            "Electricity or purifier disruption eliminates active mechanical filtration. Focus "
            "must pivot immediately to passive structural containment and respiration shields."
        )
        actions = [
            "Wear high-filtration respirators indoors if particulate ingress begins to elevate.",
            "Keep all windows, interior doors, and exhaust vents sealed to trap clean air.",
            "Extinguish candles, gas stoves, and combustion sources to stop indoor particles.",
            "Deploy battery-operated particle monitors to verify clean sanctuary integrity.",
        ]
        routine_pivot = (
            "Limit interior physical exertion to keep respiratory volume and inhalation rate low."
        )
        indoor_pivot = (
            "Isolate into the smallest interior room with minimal exterior wall exposure."
        )
        safety_score = 0.89

    else:
        analysis = (
            f"Scenario shift '{request.crisis_scenario}' requires rapid reallocation of "
            f"protective barriers and timeline adjustments in {request.city_or_region}."
        )
        actions = [
            (
                "Equip vulnerable family members with sealed N95 respirators before opening "
                "perimeter doors."
            ),
            "Stagger travel until solar midday (12:00 - 14:00) when inversion boundaries lift.",
            (
                "Activate high-throughput DIY Corsi-Rosenthal cleaner in high-traffic "
                "transition zones."
            ),
        ]
        routine_pivot = (
            "Postpone morning departure by 90 minutes to bypass nocturnal inversion peaks."
        )
        indoor_pivot = "Run supplementary activated carbon pre-filtration in common living spaces."
        safety_score = 0.91

    return WhatIfCrisisResponse(
        crisis_scenario=request.crisis_scenario,
        scenario_analysis=analysis,
        immediate_emergency_actions=actions,
        routine_pivot=routine_pivot,
        indoor_pivot=indoor_pivot,
        health_safety_score=safety_score,
    )


async def simulate_crisis_pivot(request: WhatIfCrisisRequest) -> WhatIfCrisisResponse:
    """Evaluate sudden air quality scenario change and generate crisis mitigation blueprint."""
    llm = get_llm_service()

    system_instruction = (
        "You are an emergency environmental health incident commander and air quality scientist. "
        "Evaluate the user's sudden crisis scenario (e.g. severe smog surge, power outage, "
        "mandatory commute) against baseline AQI and location. Provide concrete immediate actions, "
        "routine pivots, indoor defense pivots, and health_safety_score: a float strictly between "
        "0.82 and 0.97 representing protective mitigation effectiveness of these emergency pivots. "
        "Return strictly valid JSON matching the WhatIfCrisisResponse schema."
    )

    prompt = build_sandboxed_prompt(
        system_instructions="Evaluate crisis scenario and generate operational pivot.",
        user_parameters={
            "city_or_region": request.city_or_region,
            "baseline_aqi": request.baseline_aqi,
            "crisis_scenario": request.crisis_scenario,
        },
    )

    try:
        raw_response = await llm.generate(
            prompt=prompt,
            system_instruction=system_instruction,
            json_mode=True,
            temperature=0.2,
            response_schema=WhatIfCrisisResponse,
        )
        parsed = json.loads(raw_response)
        return WhatIfCrisisResponse(**parsed)
    except Exception as exc:
        logger.warning(f"Crisis advisor engine fallback activated due to: {exc}")
        return _build_heuristic_crisis_response(request)


# Provide alias for backward compatibility and test consistency
simulate_crisis_scenario = simulate_crisis_pivot
