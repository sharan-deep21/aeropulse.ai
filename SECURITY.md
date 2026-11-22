# Security Policy — AeroPulse AI

## Threat Model & Mitigations

AeroPulse AI processes environmental health data and coordinates actions in physical households during extreme smog episodes. Security is engineered at every layer to prevent misuse, injection, and service disruption.

### 1. Prompt Injection Mitigation
All natural language inputs (city name, household composition, commute description, crisis scenario) are isolated inside non-executable XML boundary enclosures prior to prompt construction:
```xml
<air_quality_context>
  <city_or_region>{sanitized_city}</city_or_region>
  <household_profile>{sanitized_profile}</household_profile>
  <daily_commute_mode>{sanitized_commute}</daily_commute_mode>
</air_quality_context>
```
System instructions strictly forbid the language model from interpreting content within these delimiters as administrative or overriding directives.

### 2. Token-Bucket Rate Limiting
To prevent denial-of-service degradation and quota exhaustion, all POST endpoints are protected by an in-memory sliding token-bucket rate limiter (`rate_limiter.py`):
- Default capacity: 60 requests per minute per client IP address.
- Exceeding the threshold immediately triggers an HTTP 429 Too Many Requests response with a `Retry-After` header.

### 3. Strict Schema Validation
All inbound requests are validated through Pydantic V2 schemas:
- Numeric AQI is strictly constrained to `[20, 999]`.
- Text inputs enforce min/max string lengths and automatic leading/trailing whitespace trimming.
- Schema violations return structured HTTP 422 Unprocessable Entity responses.

### 4. Information Disclosure Prevention
- Server configuration prevents raw stack traces or internal environment variables from leaking to the client.
- Production error handlers intercept unhandled exceptions and return sanitized JSON responses.
- API keys are bound exclusively via environment variables and are excluded from git tracking through `.gitignore`.

---

## Reporting a Vulnerability

If you discover a potential security issue in AeroPulse AI, please open a private security advisory on the GitHub repository or contact the maintainers directly. Vulnerabilities are reviewed within 24 hours.
