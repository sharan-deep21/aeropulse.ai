"""
API Route definitions for AeroPulse AI.
Includes Defense Orchestration, Crisis Advisor, and System Health.
"""

from app.routes.advisor import router as advisor_router
from app.routes.defense import router as defense_router
from app.routes.health import router as health_router

__all__ = ["advisor_router", "defense_router", "health_router"]
