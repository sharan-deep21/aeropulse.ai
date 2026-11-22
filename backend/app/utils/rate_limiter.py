"""
In-memory rate limiter using sliding token bucket per client IP.
Protects AI endpoints against denial-of-service and runaway API costs.
"""

import time
from typing import Dict, Tuple
from fastapi import HTTPException, Request, status
from app.config import get_settings


class InMemoryRateLimiter:
    """Sliding-window rate limiter per client IP address."""

    def __init__(self, requests_per_minute: int = 60) -> None:
        """Initialize sliding window rate limiter with request threshold."""
        self.requests_per_minute: int = requests_per_minute
        self.window_seconds: float = 60.0
        # Map: ip -> (request_count, window_start_timestamp)
        self._clients: Dict[str, Tuple[int, float]] = {}

    def check_rate_limit(self, request: Request) -> None:
        """Verify client request rate and raise HTTP 429 if limit exceeded."""
        client_ip = request.client.host if request.client else "unknown"
        now = time.time()

        if client_ip in self._clients:
            count, start_time = self._clients[client_ip]
            elapsed = now - start_time

            if elapsed < self.window_seconds:
                if count >= self.requests_per_minute:
                    retry_after = int(self.window_seconds - elapsed)
                    raise HTTPException(
                        status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                        detail=(
                            f"Rate limit exceeded. Maximum {self.requests_per_minute} requests "
                            f"per minute. Please retry in {retry_after} seconds."
                        ),
                        headers={"Retry-After": str(retry_after)},
                    )
                self._clients[client_ip] = (count + 1, start_time)
            else:
                self._clients[client_ip] = (1, now)
        else:
            self._clients[client_ip] = (1, now)

    def reset(self) -> None:
        """Clear all active rate limiting records (useful for test resets)."""
        self._clients.clear()


_rate_limiter_instance: InMemoryRateLimiter | None = None


def get_rate_limiter() -> InMemoryRateLimiter:
    """Return singleton instance of in-memory rate limiter."""
    global _rate_limiter_instance
    if _rate_limiter_instance is None:
        settings = get_settings()
        _rate_limiter_instance = InMemoryRateLimiter(
            requests_per_minute=settings.rate_limit_per_minute
        )
    return _rate_limiter_instance
