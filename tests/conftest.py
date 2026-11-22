"""
Pytest test fixtures and configuration for AeroPulse AI.
Provides FastAPI TestClient, mocked and live request fixtures, and lifestyle vertical payloads.
"""

import sys
from pathlib import Path
from typing import Generator

import pytest
from fastapi.testclient import TestClient

# Ensure backend directory is in sys.path for test execution
BACKEND_DIR = Path(__file__).resolve().parent.parent / "backend"
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

from app.main import create_application
from app.schemas.smog import (
    AirQualityDefenseRequest,
    LifestyleVertical,
    WhatIfCrisisRequest,
)


@pytest.fixture(scope="session")
def client() -> Generator[TestClient, None, None]:
    """Provide a thread-safe FastAPI TestClient fixture."""
    application = create_application()
    with TestClient(application) as test_client:
        yield test_client


@pytest.fixture
def sample_family_request() -> AirQualityDefenseRequest:
    """Sample payload representing a family with young children in severe Delhi smog."""
    return AirQualityDefenseRequest(
        city_or_region="Delhi-NCR, India",
        baseline_aqi=425,
        lifestyle_vertical=LifestyleVertical.FAMILY,
        household_profile="Two adults, a 2-year-old toddler, and a grandmother with asthma.",
        daily_commute_mode="School bus and personal vehicle",
        home_type="3-bedroom apartment with balcony",
        vulnerabilities=["Toddler respiratory vulnerability", "Senior chronic asthma"],
    )


@pytest.fixture
def sample_commuter_request() -> AirQualityDefenseRequest:
    """Sample payload representing a daily commuter in Lahore smog."""
    return AirQualityDefenseRequest(
        city_or_region="Lahore, Pakistan",
        baseline_aqi=380,
        lifestyle_vertical=LifestyleVertical.COMMUTER,
        household_profile="Daily office worker commuting 25 km each way.",
        daily_commute_mode="Motorcycle and public transit",
        home_type="Townhouse near main arterial road",
        vulnerabilities=["Frequent eye irritation", "Cardiovascular risk"],
    )


@pytest.fixture
def sample_senior_request() -> AirQualityDefenseRequest:
    """Sample payload representing a senior resident in Salt Lake City winter inversion."""
    return AirQualityDefenseRequest(
        city_or_region="Salt Lake City, Utah",
        baseline_aqi=165,
        lifestyle_vertical=LifestyleVertical.SENIOR,
        household_profile="Elderly retired couple spending 90% time indoors.",
        daily_commute_mode="Occasional car trips for groceries and medical appointments",
        home_type="Single-family detached home with central HVAC",
        vulnerabilities=["Mild COPD", "Hypertension"],
    )


@pytest.fixture
def sample_community_request() -> AirQualityDefenseRequest:
    """Sample payload representing a community leader or neighborhood coordinator."""
    return AirQualityDefenseRequest(
        city_or_region="Central Valley, California",
        baseline_aqi=190,
        lifestyle_vertical=LifestyleVertical.COMMUNITY,
        household_profile="Suburban neighborhood residential block organizer.",
        daily_commute_mode="Carpool and neighborhood cycling",
        home_type="Multi-family residential complex",
        vulnerabilities=["Children school exposure"],
    )


@pytest.fixture
def sample_crisis_request() -> WhatIfCrisisRequest:
    """Sample What-If scenario request for real-time emergency simulation."""
    return WhatIfCrisisRequest(
        city_or_region="Delhi-NCR, India",
        baseline_aqi=460,
        crisis_scenario="Sudden temperature inversion spike: AQI surged from 350 to 520, and the primary HEPA filter burned out.",
    )
