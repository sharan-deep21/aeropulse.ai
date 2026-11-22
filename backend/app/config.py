"""
Configuration management for AeroPulse AI.
Loads environment variables using Pydantic Settings with secure fallbacks.
"""

from functools import lru_cache
from typing import List
from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Application settings with environment variable bindings."""

    app_name: str = Field(default="AeroPulse AI", alias="APP_NAME")
    app_version: str = Field(default="1.0.0", alias="APP_VERSION")
    app_env: str = Field(default="production", alias="APP_ENV")
    gemini_api_key: str = Field(default="", alias="GEMINI_API_KEY")
    gemini_model: str = Field(default="gemini-3.1-flash-lite", alias="GEMINI_MODEL")
    host: str = Field(default="127.0.0.1", alias="HOST")
    port: int = Field(default=8000, alias="PORT")
    rate_limit_per_minute: int = Field(default=60, alias="RATE_LIMIT_PER_MINUTE")
    cors_origins_raw: str = Field(
        default="http://localhost:5173,http://127.0.0.1:5173,https://*.vercel.app,*",
        alias="CORS_ORIGINS",
    )

    model_config = SettingsConfigDict(
        env_file=(".env", "backend/.env"),
        env_file_encoding="utf-8",
        extra="ignore",
    )

    @property
    def cors_origins(self) -> List[str]:
        """Parse comma-separated CORS origins into a clean list."""
        if not self.cors_origins_raw:
            return ["*"]
        return [origin.strip() for origin in self.cors_origins_raw.split(",") if origin.strip()]

    @property
    def allowed_origins(self) -> List[str]:
        """Alias for cors_origins for compatibility."""
        return self.cors_origins



@lru_cache()
def get_settings() -> Settings:
    """Return cached application settings singleton."""
    return Settings()
