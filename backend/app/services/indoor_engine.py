"""
Indoor air defense and DIY filtration engineering engine for AeroPulse AI.
Provides room-by-room air containment, DIY cleaner construction guides, and ventilation schedules.
"""

import json
import logging

from app.schemas.smog import AirQualityDefenseRequest, IndoorDefensePlan, IndoorDefenseRoom
from app.services.llm_service import get_llm_service
from app.utils.security import build_sandboxed_prompt

logger = logging.getLogger(__name__)


def _build_heuristic_indoor_defense(request: AirQualityDefenseRequest) -> IndoorDefensePlan:
    """Deterministic fallback for indoor air quality mitigation."""
    rooms = [
        IndoorDefenseRoom(
            room_name="Primary Bedroom (Clean Air Sanctuary)",
            containment_protocol=(
                "Apply silicone weatherstrip sweeps along door thresholds. Keep windows closed "
                "with secondary magnetic acrylic glazing."
            ),
            diy_air_hack=(
                "Position DIY 20-inch box fan cleaner fitted with MERV-13 filter 1 meter from "
                "headboard, angled upward for laminar circular airflow."
            ),
            humidity_and_toxin_control=(
                "Maintain relative humidity between 40% and 50% using ultrasonic distilled "
                "mist to prevent mucosal membrane desiccation."
            ),
        ),
        IndoorDefenseRoom(
            room_name="Living & Dining Area (Main Gathering Zone)",
            containment_protocol=(
                "Create air-lock transition buffer at main entryway using a heavy drape or "
                "draft blocker to catch outdoor particulate drafts."
            ),
            diy_air_hack=(
                "Construct a 4-filter Corsi-Rosenthal cube with cardboard shroud to deliver "
                ">400 CFM clean air delivery rate (CADR) at 1/5th commercial purifier cost."
            ),
            humidity_and_toxin_control=(
                "Incorporate snake plants (Sansevieria) and spider plants for VOC absorption; "
                "wipe flat surfaces with microfiber damp cloth daily."
            ),
        ),
        IndoorDefenseRoom(
            room_name="Kitchen & Cooking Zone",
            containment_protocol=(
                "Operate high-efficiency ducted range hood on max speed 5 minutes prior to "
                "igniting burners until 15 minutes after cooking completes."
            ),
            diy_air_hack=(
                "Affix activated carbon pre-filter sheeting over secondary intake grilles to "
                "adsorb combustion VOCs and nitrogen oxides (NO2)."
            ),
            humidity_and_toxin_control=(
                "Isolate kitchen from rest of house with closed partition doors during frying, "
                "baking, or high-heat oil searing."
            ),
        ),
        IndoorDefenseRoom(
            room_name="Children / Study Space",
            containment_protocol=(
                "Seal exterior balcony door seams with painter tape during peak morning "
                "inversion (06:00 - 10:00)."
            ),
            diy_air_hack=(
                "Install compact desktop HEPA air purifier running continuous level 2 "
                "filtration with real-time laser particulate sensor monitoring."
            ),
            humidity_and_toxin_control=(
                "Avoid aerosol sprays, incense, scented candles, and harsh chemical cleaning "
                "agents completely during winter inversion months."
            ),
        ),
    ]

    return IndoorDefensePlan(
        overall_strategy=(
            f"Establish positive clean-air sanctuary zoning tailored for {request.home_type}. "
            "Prioritize overnight sleep recovery in bedrooms while maintaining continuous DIY "
            "filtration in common areas."
        ),
        room_protocols=rooms,
        diy_cleaner_guide=(
            "DIY Corsi-Rosenthal Box Cleaner Instructions:\n"
            "1. Procure one 20-inch box fan and four 20x20x2 inch MERV-13 furnace filters.\n"
            "2. Tape four filters into a cube base with airflow arrows pointing inward.\n"
            "3. Cut a cardboard base square for bottom seal and tape with duct tape.\n"
            "4. Mount the box fan on top facing upward, exhaust blowing toward ceiling.\n"
            "5. Cut a circular cardboard shroud matching blade diameter to prevent backflow.\n"
            "Result: Achieves 400-500 CFM clean air delivery at 90% lower operating cost."
        ),
        air_purifier_runtime_schedule=(
            "Run continuous high speed between 21:00 and 09:00 (peak ambient inversion). "
            "Drop to eco / medium speed between 11:00 and 16:00 to save energy during "
            "atmospheric boundary layer expansion."
        ),
    )


async def generate_indoor_defense_plan(request: AirQualityDefenseRequest) -> IndoorDefensePlan:
    """Synthesize room-by-room indoor mitigation protocols and DIY filtration plans."""
    llm = get_llm_service()

    system_instruction = (
        "You are an indoor environmental engineer and building sciences specialist. "
        "Formulate a complete indoor air defense plan tailored to the user's home type, "
        "household profile, and baseline AQI. Include practical room-by-room containment, "
        "step-by-step DIY Corsi-Rosenthal cleaner construction, and runtime schedules. "
        "Return strictly valid JSON matching the IndoorDefensePlan schema."
    )

    prompt = build_sandboxed_prompt(
        system_instructions="Formulate an indoor air defense and filtration plan.",
        user_parameters={
            "city_or_region": request.city_or_region,
            "baseline_aqi": request.baseline_aqi,
            "lifestyle_vertical": request.lifestyle_vertical.value,
            "home_type": request.home_type,
            "household_profile": request.household_profile,
            "vulnerabilities": ", ".join(request.vulnerabilities),
        },
    )

    try:
        raw_response = await llm.generate(
            prompt=prompt,
            system_instruction=system_instruction,
            json_mode=True,
            temperature=0.2,
            response_schema=IndoorDefensePlan,
        )
        parsed = json.loads(raw_response)
        return IndoorDefensePlan(**parsed)
    except Exception as exc:
        logger.warning(f"Indoor defense engine fallback activated due to: {exc}")
        return _build_heuristic_indoor_defense(request)


# Provide alias for test consistency
_build_heuristic_indoor_plan = _build_heuristic_indoor_defense
