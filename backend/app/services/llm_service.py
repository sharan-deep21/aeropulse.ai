"""
Enterprise Google GenAI wrapper for AeroPulse AI.
Includes SHA-256 in-memory caching, 3-attempt exponential backoff, and error masking.
"""

import hashlib
import json
import logging
import time
from typing import Any, Dict, Optional, Tuple
from fastapi import HTTPException, status
from google import genai
from google.genai import types
from google.genai.errors import APIError

from app.config import get_settings

logger = logging.getLogger(__name__)

# In-memory prompt cache: hash -> (response_text, timestamp)
_LLM_CACHE: Dict[str, Tuple[str, float]] = {}
_CACHE_TTL_SECONDS: float = 600.0  # 10 minutes


class LLMService:
    """Enterprise wrapper for Google GenAI with retries, caching, and error masking."""

    def __init__(self) -> None:
        """Initialize LLM service with model configuration and lazy client initialization."""
        settings = get_settings()
        self.api_key: str = settings.gemini_api_key.strip()
        self.model_name: str = settings.gemini_model
        self._client: Optional[genai.Client] = None

    def _get_client(self) -> genai.Client:
        """Lazily initialize and return singleton GenAI client."""
        if not self.api_key or self.api_key == "your_gemini_api_key_here":
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="GEMINI_API_KEY is not configured on the server. Please add your key to the .env file.",
            )
        if self._client is None:
            self._client = genai.Client(api_key=self.api_key)
        return self._client

    def _compute_cache_key(
        self, prompt: str, system_instruction: Optional[str], json_mode: bool
    ) -> str:
        """Generate SHA-256 hash representing prompt inputs."""
        payload = f"{self.model_name}:{prompt}:{system_instruction or ''}:{json_mode}"
        return hashlib.sha256(payload.encode("utf-8")).hexdigest()

    async def generate(
        self,
        prompt: str,
        system_instruction: Optional[str] = None,
        json_mode: bool = False,
        temperature: float = 0.2,
    ) -> str:
        """
        Execute an LLM generation call with 3-attempt exponential backoff and 10-min TTL caching.

        Args:
            prompt: User/task prompt.
            system_instruction: System guidelines.
            json_mode: Enforce strict application/json response MIME type.
            temperature: Sampling temperature.

        Returns:
            Generated text string from Gemini.
        """
        cache_key = self._compute_cache_key(prompt, system_instruction, json_mode)
        now = time.time()

        if cache_key in _LLM_CACHE:
            cached_text, timestamp = _LLM_CACHE[cache_key]
            if now - timestamp < _CACHE_TTL_SECONDS:
                logger.info(f"Cache hit for key {cache_key[:8]}")
                return cached_text
            else:
                del _LLM_CACHE[cache_key]

        client = self._get_client()

        config_kwargs: Dict[str, Any] = {
            "temperature": temperature,
        }
        if system_instruction:
            config_kwargs["system_instruction"] = system_instruction
        if json_mode:
            config_kwargs["response_mime_type"] = "application/json"

        config = types.GenerateContentConfig(**config_kwargs)

        max_attempts = 3
        last_exception: Optional[Exception] = None

        for attempt in range(1, max_attempts + 1):
            try:
                response = client.models.generate_content(
                    model=self.model_name,
                    contents=prompt,
                    config=config,
                )
                result_text = response.text or ""
                _LLM_CACHE[cache_key] = (result_text, now)
                return result_text

            except APIError as api_err:
                last_exception = api_err
                err_code = getattr(api_err, "code", None)
                err_msg = str(api_err)
                logger.warning(
                    f"Gemini API attempt {attempt}/{max_attempts} failed with APIError: {err_msg}"
                )

                if err_code == 429:
                    sleep_time = 2.0 ** attempt
                    time.sleep(sleep_time)
                    continue
                elif err_code in (400, 403, 404):
                    raise HTTPException(
                        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                        detail="The AI engine encountered an authentication or configuration error.",
                    )
                else:
                    time.sleep(1.0 * attempt)

            except Exception as exc:
                last_exception = exc
                logger.warning(
                    f"Gemini API unexpected failure on attempt {attempt}/{max_attempts}: {exc}"
                )
                time.sleep(1.0 * attempt)

        logger.error(f"LLM generation failed after {max_attempts} attempts: {last_exception}")
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="The AI planning engine is temporarily busy or unreachable. Please try again in a few moments.",
        )


_llm_service: Optional[LLMService] = None


def get_llm_service() -> LLMService:
    """Return singleton instance of LLMService."""
    global _llm_service
    if _llm_service is None:
        _llm_service = LLMService()
    return _llm_service
