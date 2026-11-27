"""
Low-emission and sustainable community initiatives engine for AeroPulse AI.
Suggests accessible alternatives across transit, domestic energy, and waste management.
"""

import json
import logging

from app.schemas.smog import (
    AirQualityDefenseRequest,
    EmissionAlternativeItem,
    EmissionAlternatives,
)
from app.services.llm_service import get_llm_service
from app.utils.security import build_sandboxed_prompt

logger = logging.getLogger(__name__)


def _build_heuristic_emission_alternatives(
    request: AirQualityDefenseRequest,
) -> EmissionAlternatives:
    """Deterministic fallback for low-emission lifestyle substitutions."""
    items = [
        EmissionAlternativeItem(
            category="Daily Urban Transit",
            conventional_practice=(
                "Single-occupant gasoline vehicle trips in slow rush-hour congestion."
            ),
            sustainable_alternative=(
                "Switch to electrified mass transit paired with low-exposure micro-mobility."
            ),
            carbon_and_particulate_savings=(
                "Reduces tailpipe particulates by 92% and prevents 4.2 kg CO2e daily."
            ),
            community_action=(
                "Organize school and workplace carpool clusters with shared EV or clean vehicles."
            ),
        ),
        EmissionAlternativeItem(
            category="Home Heating & Energy Consumption",
            conventional_practice=(
                "Running resistive heating units during peak evening grid hours (18:00 - 21:00)."
            ),
            sustainable_alternative=(
                "Pre-heat rooms during sunny midday hours (12:00 - 15:00) with thermal drapes."
            ),
            carbon_and_particulate_savings=(
                "Cuts peak grid demand by 28%, lowering local peaker plant particulate output."
            ),
            community_action=(
                "Advocate for neighborhood rooftop solar and collective energy-efficiency audits."
            ),
        ),
        EmissionAlternativeItem(
            category="Biomass & Solid Waste Management",
            conventional_practice=(
                "Open-air burning of yard trimmings, dry leaves, or packaging trash."
            ),
            sustainable_alternative=(
                "Community municipal composting bins and aerated mulching for park beds."
            ),
            carbon_and_particulate_savings=(
                "Eliminates up to 15 kg of black carbon and ultra-fine ash per suburban hectare."
            ),
            community_action=(
                "Report illegal open burning to green helplines and set up shared drop-offs."
            ),
        ),
        EmissionAlternativeItem(
            category="Culinary & Domestic Combustion",
            conventional_practice=(
                "Unvented biomass, charcoal tandoor, or high-smoke oil frying inside closed rooms."
            ),
            sustainable_alternative=(
                "Induction cooktops, enclosed air fryers, and continuous ducted ventilation."
            ),
            carbon_and_particulate_savings=(
                "Cuts indoor PM2.5 generation by up to 85% and eliminates carbon monoxide risk."
            ),
            community_action=(
                "Promote apartment complex transition to clean induction communal kitchen guides."
            ),
        ),
    ]

    return EmissionAlternatives(
        personal_transport_alternatives=items,
        energy_conservation_actions=[
            (
                "Shift laundry, water heating, and EV charging to off-peak solar hours "
                "(11:00 - 15:00)."
            ),
            ("Seal window perimeters and balcony doors with silicone strips to cut heater draw."),
            ("Turn off idle electronics to lower base load on regional fossil power stations."),
        ],
        neighborhood_collective_impact=(
            f"If 150 households in your {request.city_or_region} neighborhood adopt these "
            "staggered transit windows and composting rules, ground-level PM2.5 drops 14%-18%."
        ),
    )


async def generate_emission_alternatives(
    request: AirQualityDefenseRequest,
) -> EmissionAlternatives:
    """Generate accessible low-emission alternatives tailored to lifestyle and location."""
    llm = get_llm_service()

    system_instruction = (
        "You are an environmental policy analyst and sustainable urban mobility consultant. "
        "Recommend actionable, high-impact low-emission alternatives for the user's specific "
        "lifestyle, city, and daily routine. Cover transit, energy, waste, and community. "
        "Return strictly valid JSON matching the EmissionAlternatives schema."
    )

    prompt = build_sandboxed_prompt(
        system_instructions="Formulate low-emission sustainable alternatives.",
        user_parameters={
            "city_or_region": request.city_or_region,
            "baseline_aqi": request.baseline_aqi,
            "lifestyle_vertical": request.lifestyle_vertical.value,
            "household_profile": request.household_profile,
            "daily_commute_mode": request.daily_commute_mode,
        },
    )

    try:
        raw_response = await llm.generate(
            prompt=prompt,
            system_instruction=system_instruction,
            json_mode=True,
            temperature=0.2,
            response_schema=EmissionAlternatives,
        )
        parsed = json.loads(raw_response)
        return EmissionAlternatives(**parsed)
    except Exception as exc:
        logger.warning(f"Emission engine fallback activated due to: {exc}")
        return _build_heuristic_emission_alternatives(request)
