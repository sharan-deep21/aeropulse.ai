"""
Tests for LLM failure resilience, fallback behaviors, and prompt caching in AeroPulse AI.
Verifies system reliability when external AI providers experience outages or latency spikes.
"""

from unittest.mock import patch, MagicMock
import pytest
from app.schemas.smog import AirQualityDefenseRequest
from app.services.llm_service import LLMService, get_llm_service, _LLM_CACHE
from app.services.routine_engine import generate_routine_schedule


@pytest.mark.asyncio
async def test_llm_cache_hit() -> None:
    """Verify identical prompts return cached response from LLMService without second call."""
    service = get_llm_service()
    mock_response = MagicMock()
    mock_response.text = '{"cached": true}'

    mock_client = MagicMock()
    mock_client.models.generate_content.return_value = mock_response

    with patch.object(service, "_get_client", return_value=mock_client):
        # Clear cache first for deterministic testing
        _LLM_CACHE.clear()

        prompt = "Unique test prompt for cache verification."
        res1 = await service.generate(prompt)
        res2 = await service.generate(prompt)

        assert res1 == '{"cached": true}'
        assert res2 == '{"cached": true}'
        # Should have called the API only once due to cache hit
        assert mock_client.models.generate_content.call_count == 1


@pytest.mark.asyncio
async def test_llm_failure_triggers_graceful_heuristic_fallback(sample_family_request: AirQualityDefenseRequest) -> None:
    """Verify that when LLM returns empty or fails, routine engine falls back gracefully without 500 error."""
    with patch.object(LLMService, "generate", side_effect=Exception("API connection timeout")):
        schedule = await generate_routine_schedule(sample_family_request)
        assert schedule is not None
        assert len(schedule.daily_routine_timeline) >= 3
        assert schedule.optimal_commute_window != ""
