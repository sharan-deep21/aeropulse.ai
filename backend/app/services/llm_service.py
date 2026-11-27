"""
Enterprise Google GenAI wrapper for AeroPulse AI.
Includes SHA-256 in-memory caching, strict Pydantic response schema binding,
non-blocking async execution, 3-attempt exponential backoff, and error masking.
"""

import asyncio
import hashlib
import logging
import time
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


def _strip_markdown_fences(raw_text: str) -> str:
    """Remove optional Markdown code fences around JSON payloads."""
    cleaned = raw_text.strip()
    if cleaned.startswith("```"):
        lines = cleaned.splitlines()
        if lines and lines[0].startswith("```"):
            lines = lines[1:]
        if lines and lines[-1].strip().startswith("```"):
            lines = lines[:-1]
        cleaned = "\n".join(lines).strip()
    return cleaned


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
        now = time.time()

        if cache_key in _LLM_CACHE:
            cached_text, timestamp = _LLM_CACHE[cache_key]
            if now - timestamp < _CACHE_TTL_SECONDS:
                logger.info(f"Cache hit for key {cache_key[:8]}")
                return cached_text
            del _LLM_CACHE[cache_key]

        client = self._get_client()

        config_kwargs: dict[str, Any] = {
            "temperature": temperature,
        }
        if system_instruction:
            config_kwargs["system_instruction"] = system_instruction
        if json_mode or response_schema is not None:
            config_kwargs["response_mime_type"] = "application/json"
        if response_schema is not None:
            config_kwargs["response_schema"] = response_schema

        config = types.GenerateContentConfig(**config_kwargs)

        max_attempts = 3
        last_exception: Exception | None = None

        for attempt in range(1, max_attempts + 1):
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
                err_code = getattr(api_err, "code", None)
                err_msg = str(api_err)
                logger.warning(
                    f"Gemini API attempt {attempt}/{max_attempts} failed with APIError: {err_msg}"
                )

                if err_code in (429, 503):
                    sleep_time = min(4.0, 1.2 * attempt)
                    await asyncio.sleep(sleep_time)
                    continue
                if err_code in (400, 403, 404):
                    raise HTTPException(
                        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                        detail=(
                            "The AI engine encountered an authentication or configuration error."
                        ),
                    ) from api_err
                await asyncio.sleep(0.8 * attempt)

            except Exception as exc:
                last_exception = exc
                logger.warning(
                    f"Gemini API unexpected failure on attempt {attempt}/{max_attempts}: {exc}"
                )
                await asyncio.sleep(0.8 * attempt)

        logger.error(f"LLM generation failed after {max_attempts} attempts: {last_exception}")
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=(
                "The AI planning engine is temporarily busy or unreachable. "
                "Please try again in a few moments."
            ),
        )


_llm_service: LLMService | None = None


def get_llm_service() -> LLMService:
    """Return singleton instance of LLMService."""
    global _llm_service
    if _llm_service is None:
        _llm_service = LLMService()
    return _llm_service
