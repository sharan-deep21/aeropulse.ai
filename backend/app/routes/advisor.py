"""
Dynamic Crisis Advisor endpoints for AeroPulse AI.
Enables real-time What-If scenario simulations, emergency pivots, and equipment failure defenses.
"""

from fastapi import APIRouter, Depends, Request

from app.schemas.smog import WhatIfCrisisRequest, WhatIfCrisisResponse
from app.services.advisor_engine import simulate_crisis_scenario
from app.utils.rate_limiter import get_rate_limiter

router = APIRouter(prefix="/advisor", tags=["Crisis Advisor"])


def rate_limit_dependency(request: Request) -> None:
    """Enforce per-IP sliding window rate limiting."""
    limiter = get_rate_limiter()
    limiter.check_rate_limit(request)


@router.post(
    "/crisis",
    response_model=WhatIfCrisisResponse,
    summary="Simulate Real-Time Air Quality Crisis Scenario",
    dependencies=[Depends(rate_limit_dependency)],
)
async def simulate_crisis(request: WhatIfCrisisRequest) -> WhatIfCrisisResponse:
    """
    Simulate sudden air quality surges, power disruptions, or mandatory transit scenarios.
    Returns targeted emergency protocols and tactical routine pivots.
    """
    return await simulate_crisis_scenario(request)
