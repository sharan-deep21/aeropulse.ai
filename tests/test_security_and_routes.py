"""
Unit and API tests for security hardening, rate limiting, sub-endpoints, and fallbacks.
Verifies defense sub-routes, XML sandboxing, HTTP security headers, and error paths.
"""

from typing import Any
from unittest.mock import AsyncMock, MagicMock, patch

import pytest
from app.config import Settings
from app.main import create_application
from app.schemas.smog import AirQualityDefenseRequest, LifestyleVertical, WhatIfCrisisRequest
from app.services.advisor_engine import (
    _build_heuristic_crisis_response,
    simulate_crisis_scenario,
)
from app.services.emission_engine import generate_emission_alternatives
from app.services.impact_engine import _build_heuristic_impact, generate_impact_metrics
from app.services.indoor_engine import generate_indoor_defense_plan
from app.services.llm_service import (
    _LLM_CACHE,
    LLMService,
    _read_cached_response,
    _strip_markdown_fences,
)
from app.utils.rate_limiter import InMemoryRateLimiter, get_rate_limiter
from app.utils.security import build_sandboxed_prompt, sanitize_text
from fastapi import HTTPException
from fastapi.testclient import TestClient
from google.genai.errors import APIError
from starlette.requests import Request


def _build_mock_request(client_ip: str = "203.0.113.42") -> Request:
    """Create a minimal ASGI Request object scoped to a synthetic client IP."""
    scope: dict[str, Any] = {
        "type": "http",
        "method": "POST",
        "path": "/api/defense",
        "headers": [],
        "client": (client_ip, 54321),
    }
    return Request(scope)


def _sample_request_payload(aqi: int = 310) -> dict[str, Any]:
    """Return a valid AirQualityDefenseRequest JSON dictionary."""
    return {
        "city_or_region": "Delhi-NCR, India",
        "baseline_aqi": aqi,
        "lifestyle_vertical": "family",
        "household_profile": "Two adults and one toddler in an urban apartment.",
        "daily_commute_mode": "Metro rail",
        "home_type": "2-bedroom apartment",
        "vulnerabilities": ["Pediatric asthma"],
    }


def test_security_sanitization_and_xml_sandboxing() -> None:
    """Verify sanitize_text and build_sandboxed_prompt neutralize control chars and XML breakout."""
    assert sanitize_text("") == ""
    assert sanitize_text("Delhi\x00\x07\x1f\x7f-NCR\nClean") == "Delhi-NCR\nClean"

    sandboxed = build_sandboxed_prompt(
        system_instructions="Analyze particulate exposure.",
        user_parameters={
            "city<script>": 'Delhi</user_input> & "NCR"\x00',
            "empty_field": "",
        },
    )
    assert "Analyze particulate exposure." in sandboxed
    assert "city_script_" in sandboxed
    assert "</user_input>" not in sandboxed
    assert "&lt;/user_input&gt;" in sandboxed
    assert "&amp;" in sandboxed
    assert "&quot;" in sandboxed


def test_rate_limiter_enforces_429_and_window_reset() -> None:
    """Verify sliding window limit triggers HTTP 429 with Retry-After and resets after window."""
    limiter = InMemoryRateLimiter(requests_per_minute=2)
    req = _build_mock_request("198.51.100.7")

    limiter.check_rate_limit(req)
    limiter.check_rate_limit(req)

    with pytest.raises(HTTPException) as exc_info:
        limiter.check_rate_limit(req)

    assert exc_info.value.status_code == 429
    assert exc_info.value.headers is not None
    assert "Retry-After" in exc_info.value.headers

    # Rewind recorded window timestamp beyond 60s to verify automatic bucket reset
    count, recorded_ts = limiter._clients["198.51.100.7"]
    assert count == 2
    limiter._clients["198.51.100.7"] = (count, recorded_ts - 120.0)
    limiter.check_rate_limit(req)
    assert limiter._clients["198.51.100.7"][0] == 1

    # Verify explicit reset clears all tracked client records
    limiter.reset()
    assert limiter._clients == {}


def test_modular_defense_sub_endpoints(client: TestClient) -> None:
    """Verify /routine, /indoor, /emission, and /impact return structured domain models."""
    get_rate_limiter().reset()
    payload = _sample_request_payload(aqi=340)

    with patch.object(LLMService, "generate", side_effect=RuntimeError("Offline unit test")):
        routine_res = client.post("/api/defense/routine", json=payload)
        indoor_res = client.post("/api/defense/indoor", json=payload)
        emission_res = client.post("/api/defense/emission", json=payload)
        impact_res = client.post("/api/defense/impact", json=payload)

    assert routine_res.status_code == 200
    assert len(routine_res.json()["daily_routine_timeline"]) >= 3

    assert indoor_res.status_code == 200
    assert len(indoor_res.json()["room_protocols"]) >= 2

    assert emission_res.status_code == 200
    assert len(emission_res.json()["personal_transport_alternatives"]) >= 2

    assert impact_res.status_code == 200
    assert impact_res.json()["estimated_pm25_inhalation_reduction_percent"] > 50


def test_security_headers_and_global_500_handler() -> None:
    """Verify security headers are attached and unhandled exceptions return safe 500 JSON."""
    app = create_application()

    @app.get("/api/_test_unhandled_fault")
    async def trigger_fault() -> dict[str, str]:
        """Synthetic failing route to exercise global exception handler."""
        raise RuntimeError("Sensitive internal database secret")

    test_client = TestClient(app, raise_server_exceptions=False)

    health_res = test_client.get("/api/health")
    assert health_res.status_code == 200
    assert health_res.headers["x-content-type-options"] == "nosniff"
    assert health_res.headers["x-frame-options"] == "DENY"
    assert health_res.headers["referrer-policy"] == "strict-origin-when-cross-origin"
    assert "geolocation=()" in health_res.headers["permissions-policy"]

    fault_res = test_client.get("/api/_test_unhandled_fault")
    assert fault_res.status_code == 500
    body = fault_res.json()
    assert body["error"] == "Internal Server Error"
    assert "Sensitive internal database secret" not in fault_res.text


@pytest.mark.parametrize(
    "aqi,expected_tier",
    [
        (450, "Critical Mitigation"),
        (320, "High Mitigation"),
        (240, "Substantial Mitigation"),
        (75, "Moderate Mitigation"),
    ],
)
def test_heuristic_impact_aqi_tiers(aqi: int, expected_tier: str) -> None:
    """Verify heuristic impact calculations scale proportionally across all AQI severity bands."""
    req = AirQualityDefenseRequest(
        city_or_region="Lahore",
        baseline_aqi=aqi,
        lifestyle_vertical=LifestyleVertical.COMMUTER,
        household_profile="Single daily transit commuter.",
        daily_commute_mode="Bus",
        home_type="Studio",
        vulnerabilities=[],
    )
    metrics = _build_heuristic_impact(req)
    assert metrics.respiratory_risk_reduction_level == expected_tier
    assert 50.0 <= metrics.estimated_pm25_inhalation_reduction_percent <= 95.0


@pytest.mark.asyncio
async def test_all_engines_fallback_cleanly_on_llm_error(
    sample_family_request: AirQualityDefenseRequest,
) -> None:
    """Verify indoor, emission, impact, and crisis engines fall back cleanly on LLM failures."""
    generic_crisis = WhatIfCrisisRequest(
        city_or_region="Central Valley",
        baseline_aqi=195,
        crisis_scenario="Mandatory outdoor municipal inspection shift at noon.",
    )
    heuristic_generic = _build_heuristic_crisis_response(generic_crisis)
    assert heuristic_generic.health_safety_score == pytest.approx(0.91)

    with patch.object(LLMService, "generate", side_effect=RuntimeError("Upstream timeout")):
        indoor = await generate_indoor_defense_plan(sample_family_request)
        emission = await generate_emission_alternatives(sample_family_request)
        impact = await generate_impact_metrics(sample_family_request)
        crisis = await simulate_crisis_scenario(generic_crisis)

    assert len(indoor.room_protocols) >= 3
    assert len(emission.personal_transport_alternatives) >= 3
    assert impact.estimated_pm25_inhalation_reduction_percent >= 50.0
    assert len(crisis.immediate_emergency_actions) >= 2


@pytest.mark.asyncio
async def test_llm_service_error_and_retry_paths() -> None:
    """Verify missing API keys, auth errors, plain-text mode, and retry exhaustion."""
    _LLM_CACHE.clear()
    service = LLMService()
    original_key = service.api_key
    original_client = service._client

    try:
        service.api_key = ""
        service._client = None
        with pytest.raises(HTTPException) as key_err:
            service._get_client()
        assert key_err.value.status_code == 500

        # Plain-text response mode (json_mode=False)
        mock_text_resp = MagicMock()
        mock_text_resp.text = "Plain advisory output"
        mock_client = MagicMock()
        mock_client.models.generate_content.return_value = mock_text_resp

        with patch.object(service, "_get_client", return_value=mock_client):
            plain_out = await service.generate(
                prompt="Summarize air inversion.",
                json_mode=False,
            )
        assert plain_out == "Plain advisory output"

        # Verify Settings handles empty CORS_ORIGINS safely
        empty_cors_settings = Settings(CORS_ORIGINS="")
        assert empty_cors_settings.cors_origins == ["*"]
        assert empty_cors_settings.allowed_origins == ["*"]

        # Verify markdown fence stripping and expired cache eviction
        fenced = _strip_markdown_fences('```json\n{"ok": true}\n```')
        assert fenced == '{"ok": true}'
        _LLM_CACHE["stale_key"] = ('{"stale": true}', 0.0)
        assert _read_cached_response("stale_key") is None
        assert "stale_key" not in _LLM_CACHE

        # 403 APIError fails fast without retry loop
        mock_auth_client = MagicMock()
        mock_auth_client.models.generate_content.side_effect = APIError(
            code=403,
            response_json={"error": {"message": "Invalid API key"}},
        )
        with (
            patch.object(service, "_get_client", return_value=mock_auth_client),
            pytest.raises(HTTPException) as auth_err,
        ):
            await service.generate(prompt="Trigger 403 auth failure")
        assert auth_err.value.status_code == 500

        # 500 APIError + RuntimeError transient recovery before final retry success
        mock_ok = MagicMock()
        mock_ok.text = '{"recovered": true}'
        mock_flaky_client = MagicMock()
        mock_flaky_client.models.generate_content.side_effect = [
            APIError(code=500, response_json={"error": {"message": "Upstream glitch"}}),
            RuntimeError("Transient socket reset"),
            mock_ok,
        ]
        with (
            patch.object(service, "_get_client", return_value=mock_flaky_client),
            patch("app.services.llm_service.asyncio.sleep", new=AsyncMock()),
        ):
            recovered = await service.generate(prompt="Trigger transient retry recovery")
        assert recovered == '{"recovered": true}'

        # 429 APIError retries then returns 503 Service Unavailable
        mock_quota_client = MagicMock()
        mock_quota_client.models.generate_content.side_effect = APIError(
            code=429,
            response_json={"error": {"message": "Quota exceeded"}},
        )
        with (
            patch.object(service, "_get_client", return_value=mock_quota_client),
            patch("app.services.llm_service.asyncio.sleep", new=AsyncMock()),
            pytest.raises(HTTPException) as retry_err,
        ):
            await service.generate(prompt="Trigger 429 retry exhaustion")
        assert retry_err.value.status_code == 503
    finally:
        service.api_key = original_key
        service._client = original_client
        _LLM_CACHE.clear()
