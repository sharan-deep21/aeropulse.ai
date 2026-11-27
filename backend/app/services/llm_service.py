"""
Enterprise Google GenAI wrapper for AeroPulse AI.
Includes SHA-256 in-memory caching, strict Pydantic response schema binding,
non-blocking async execution, 3-attempt exponential backoff, and error masking.
"""

import asyncio
import hashlib
import logging
import time
from functools import lru_cache
from typing import Any

from fastapi import HTTPException, status
from google import genai
from google.genai import types
from google.genai.errors import APIError
from pydantic import BaseModel

from app.config import get_settings

logger = logging.getLogger(__name__)

# In-memory prompt cache: hash -> (response_text, timestamp)
_LLM_CACHE: dict[str, tuple[str, float]] = {}
_CACHE_TTL_SECONDS: float = 600.0  # 10 minutes
_AUTH_ERROR_CODES = frozenset({400, 403, 404})
_RATE_LIMIT_CODES = frozenset({429, 503})
_MAX_ATTEMPTS = 3


def _strip_markdown_fences(raw_text: str) -> str:
    """Remove optional Markdown code fences around JSON payloads."""
    cleaned = raw_text.strip()
    if not cleaned.startswith("```"):
        return cleaned

    lines = cleaned.splitlines()
    if lines and lines[0].startswith("```"):
        lines = lines[1:]
    if lines and lines[-1].strip().startswith("```"):
        lines = lines[:-1]
    return "\n".join(lines).strip()


def _read_cached_response(cache_key: str) -> str | None:
    """Return valid cached completion if present and within TTL, else evict stale entries."""
    cached = _LLM_CACHE.get(cache_key)
    if cached is None:
        return None
    cached_text, timestamp = cached
    if time.time() - timestamp < _CACHE_TTL_SECONDS:
        logger.info("Cache hit for key %s", cache_key[:8])
        return cached_text
    del _LLM_CACHE[cache_key]
    return None


def _retry_delay_for_api_error(api_err: APIError, attempt: int) -> float:
    """Classify Google GenAI APIError and return backoff delay or raise fast HTTP error."""
    err_code = getattr(api_err, "code", None)
    if err_code in _AUTH_ERROR_CODES:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="The AI engine encountered an authentication or configuration error.",
        ) from api_err
    if err_code in _RATE_LIMIT_CODES:
        return min(4.0, 1.2 * attempt)
    return 0.8 * attempt


class LLMService:
    """Enterprise wrapper for Google GenAI with retries, caching, and error masking."""

    def __init__(self) -> None:
        """Initialize LLM service with model configuration and lazy client initialization."""
        settings = get_settings()
        self.api_key: str = settings.gemini_api_key.strip()
        self.model_name: str = settings.gemini_model
        self._client: genai.Client | None = None

    def _get_client(self) -> genai.Client:
        """Lazily initialize and return singleton GenAI client."""
        if not self.api_key or self.api_key == "your_gemini_api_key_here":
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail=(
                    "GEMINI_API_KEY is not configured on the server. "
                    "Please add your key to the .env file."
                ),
            )
        if self._client is None:
            self._client = genai.Client(api_key=self.api_key)
        return self._client

    def _compute_cache_key(
        self,
        prompt: str,
        system_instruction: str | None,
        json_mode: bool,
        schema_name: str = "",
    ) -> str:
        """Generate SHA-256 hash representing prompt inputs and target schema."""
        payload = f"{self.model_name}:{prompt}:{system_instruction or ''}:{json_mode}:{schema_name}"
        return hashlib.sha256(payload.encode("utf-8")).hexdigest()

    def _build_generate_config(
        self,
        system_instruction: str | None,
        json_mode: bool,
        temperature: float,
        response_schema: type[BaseModel] | None,
    ) -> types.GenerateContentConfig:
        """Build typed Google GenAI generation configuration."""
        config_kwargs: dict[str, Any] = {"temperature": temperature}
        if system_instruction:
            config_kwargs["system_instruction"] = system_instruction
        if json_mode or response_schema is not None:
            config_kwargs["response_mime_type"] = "application/json"
        if response_schema is not None:
            config_kwargs["response_schema"] = response_schema
        return types.GenerateContentConfig(**config_kwargs)

    async def generate(
        self,
        prompt: str,
        system_instruction: str | None = None,
        json_mode: bool = False,
        temperature: float = 0.2,
        response_schema: type[BaseModel] | None = None,
    ) -> str:
        """
        Execute an async non-blocking LLM call with 3-attempt backoff and 10-min TTL caching.

        Args:
            prompt: User/task prompt.
            system_instruction: System guidelines.
            json_mode: Enforce strict application/json response MIME type.
            temperature: Sampling temperature.
            response_schema: Optional Pydantic model class to enforce exact output keys.

        Returns:
            Generated text string from Gemini.
        """
        schema_name = response_schema.__name__ if response_schema else ""
        cache_key = self._compute_cache_key(prompt, system_instruction, json_mode, schema_name)
        cached = _read_cached_response(cache_key)
        if cached is not None:
            return cached

        client = self._get_client()
        config = self._build_generate_config(
            system_instruction,
            json_mode,
            temperature,
            response_schema,
        )
        last_exception: Exception | None = None

        for attempt in range(1, _MAX_ATTEMPTS + 1):
            try:
                response = await asyncio.wait_for(
                    asyncio.to_thread(
                        client.models.generate_content,
                        model=self.model_name,
                        contents=prompt,
                        config=config,
                    ),
                    timeout=18.0,
                )
                result_text = _strip_markdown_fences(response.text or "")
                _LLM_CACHE[cache_key] = (result_text, time.time())
                return result_text
            except APIError as api_err:
                last_exception = api_err
                logger.warning(
                    "Gemini API attempt %s/%s failed with APIError: %s",
                    attempt,
                    _MAX_ATTEMPTS,
                    api_err,
                )
                await asyncio.sleep(_retry_delay_for_api_error(api_err, attempt))
            except Exception as exc:
                last_exception = exc
                logger.warning(
                    "Gemini API unexpected failure on attempt %s/%s: %s",
                    attempt,
                    _MAX_ATTEMPTS,
                    exc,
                )
                await asyncio.sleep(0.8 * attempt)

        logger.error("LLM generation failed after %s attempts: %s", _MAX_ATTEMPTS, last_exception)
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=(
                "The AI planning engine is temporarily busy or unreachable. "
                "Please try again in a few moments."
            ),
        )


@lru_cache(maxsize=1)
def get_llm_service() -> LLMService:
    """Return cached singleton instance of LLMService."""
    return LLMService()
