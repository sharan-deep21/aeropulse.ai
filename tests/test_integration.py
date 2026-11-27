"""
End-to-End integration tests for AeroPulse AI FastAPI service.
Verifies system health, complete defense orchestration, sub-endpoints, and root metadata.
"""

from fastapi.testclient import TestClient


def test_root_endpoint(client: TestClient) -> None:
    """Verify root endpoint returns operational metadata."""
    response = client.get("/")
    assert response.status_code == 200
    data = response.json()
    assert data["service"] == "AeroPulse AI"
    assert data["status"] == "operational"
    assert "version" in data


def test_health_check_endpoint(client: TestClient) -> None:
    """Verify /api/health returns healthy system status."""
    response = client.get("/api/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "healthy"
    assert "gemini_model" in data


def test_complete_defense_orchestration_endpoint(client: TestClient) -> None:
    """Verify POST /api/defense produces complete synthesized multi-engine blueprint."""
    payload = {
        "city_or_region": "Delhi-NCR",
        "baseline_aqi": 395,
        "lifestyle_vertical": "family",
        "household_profile": "Family with 1-year-old child living in a 3-bedroom apartment.",
        "daily_commute_mode": "School bus and metro rail",
        "home_type": "3-bedroom apartment",
        "vulnerabilities": ["Toddler asthma"],
    }
    response = client.post("/api/defense", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert data["city_or_region"] == "Delhi-NCR"
    assert data["baseline_aqi"] == 395
    assert "routine" in data
    assert "indoor_defense" in data
    assert "emission_alternatives" in data
    assert "impact_metrics" in data
    assert data["impact_metrics"]["estimated_pm25_inhalation_reduction_percent"] > 0


def test_crisis_advisor_endpoint(client: TestClient) -> None:
    """Verify POST /api/advisor/crisis returns structured emergency pivots."""
    payload = {
        "city_or_region": "Salt Lake City",
        "baseline_aqi": 180,
        "crisis_scenario": (
            "Sudden inversion layer trapped wood smoke; "
            "PM2.5 jumped to 280 µg/m³ during work hours."
        ),
    }
    response = client.post("/api/advisor/crisis", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert "immediate_emergency_actions" in data
    assert len(data["immediate_emergency_actions"]) >= 2
    assert "routine_pivot" in data
    assert "indoor_pivot" in data
