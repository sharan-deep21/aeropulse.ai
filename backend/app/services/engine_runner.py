"""
Shared async LLM execution pipeline for AeroPulse AI domain engines.
Centralizes sandboxed prompt construction, structured JSON validation, and fallback handling.
"""

import json
import logging
from collections.abc import Callable
from typing import Any, TypeVar

from pydantic import BaseModel

from app.schemas.smog import AirQualityDefenseRequest
from app.services.llm_service import get_llm_service
from app.utils.security import build_sandboxed_prompt

logger = logging.getLogger(__name__)

RequestT = TypeVar("RequestT")
ResponseT = TypeVar("ResponseT", bound=BaseModel)


def build_defense_parameters(
    request: AirQualityDefenseRequest,
    *,
    include_commute: bool = True,
    include_home_type: bool = False,
    include_vulnerabilities: bool = True,
) -> dict[str, Any]:
    """Build standardized user parameter dictionary for defense engine prompts."""
    params: dict[str, Any] = {
        "city_or_region": request.city_or_region,
        "baseline_aqi": request.baseline_aqi,
        "lifestyle_vertical": request.lifestyle_vertical.value,
        "household_profile": request.household_profile,
    }
    if include_commute:
        params["daily_commute_mode"] = request.daily_commute_mode
    if include_home_type:
        params["home_type"] = request.home_type
    if include_vulnerabilities:
        params["vulnerabilities"] = ", ".join(request.vulnerabilities)
    return params


async def run_structured_engine(
    *,
    engine_name: str,
    system_instruction: str,
    task_summary: str,
    user_parameters: dict[str, Any],
    response_model: type[ResponseT],
    fallback_builder: Callable[[RequestT], ResponseT],
    request: RequestT,
    temperature: float = 0.2,
) -> ResponseT:
    """Execute a sandboxed structured Gemini call with deterministic fallback resilience."""
    llm = get_llm_service()
    prompt = build_sandboxed_prompt(
        system_instructions=task_summary,
        user_parameters=user_parameters,
    )

    try:
        raw_response = await llm.generate(
            prompt=prompt,
            system_instruction=system_instruction,
            json_mode=True,
            temperature=temperature,
            response_schema=response_model,
        )
        parsed = json.loads(raw_response)
        return response_model(**parsed)
    except Exception as exc:
        logger.warning("%s fallback activated due to: %s", engine_name, exc)
        return fallback_builder(request)
