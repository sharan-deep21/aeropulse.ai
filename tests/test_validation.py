"""
Validation and error handling tests for AeroPulse AI API.
Verifies Pydantic v2 schemas reject malformed inputs with 422 Unprocessable Entity.
"""

from fastapi.testclient import TestClient


def test_reject_empty_payload(client: TestClient) -> None:
    """Verify empty POST request returns 422 validation error."""
    response = client.post("/api/defense", json={})
    assert response.status_code == 422
    data = response.json()
    assert data["error"] == "Unprocessable Entity"


def test_reject_invalid_aqi_range(client: TestClient) -> None:
    """Verify AQI values outside 20-999 are rejected."""
    # AQI too low
    res_low = client.post(
        "/api/defense",
        json={
            "city_or_region": "Delhi",
            "baseline_aqi": 5,
            "lifestyle_vertical": "family",
            "household_profile": "Family with baby",
            "daily_commute_mode": "Car",
            "home_type": "Apartment",
        },
    )
    assert res_low.status_code == 422

    # AQI too high
    res_high = client.post(
        "/api/defense",
        json={
            "city_or_region": "Delhi",
            "baseline_aqi": 1500,
            "lifestyle_vertical": "family",
            "household_profile": "Family with baby",
            "daily_commute_mode": "Car",
            "home_type": "Apartment",
        },
    )
    assert res_high.status_code == 422


def test_reject_invalid_lifestyle_vertical(client: TestClient) -> None:
    """Verify undefined lifestyle verticals are rejected by schema validator."""
    res = client.post(
        "/api/defense",
        json={
            "city_or_region": "Salt Lake City",
            "baseline_aqi": 150,
            "lifestyle_vertical": "invalid_unknown_vertical",
            "household_profile": "Individual resident",
            "daily_commute_mode": "Walking",
            "home_type": "Condo",
        },
    )
    assert res.status_code == 422


def test_reject_short_crisis_scenario(client: TestClient) -> None:
    """Verify crisis scenario under minimum characters is rejected."""
    res = client.post(
        "/api/advisor/crisis",
        json={
            "city_or_region": "Delhi",
            "baseline_aqi": 300,
            "crisis_scenario": "bad",  # less than 5 characters
        },
    )
    assert res.status_code == 422
