# Contributing to AeroPulse AI

Thank you for your interest in improving AeroPulse AI! We welcome contributions that adhere to the code quality, security, and performance standards outlined below.

---

## Code Quality Standards

1. **Strict Type Annotations**:
   - Python code must feature 100% parameter and return type annotations on all functions and methods.
   - Pydantic models must be utilized for all structured data exchanges.

2. **Docstring Discipline (PEP 257)**:
   - Every module, class, and function must include an informative docstring summarizing its purpose and parameters.

3. **Zero Test Warnings & Failures**:
   - Before submitting changes, all automated tests must pass without warnings or failures.

---

## Running the Automated Test Suites

### Backend Test Suite
```bash
# Execute pytest with coverage verification
pytest --cov=backend/app --cov-report=term-missing
```
Ensure test coverage remains above 90%.

### Frontend Test Suite
```bash
cd frontend
npm test
```
All component unit tests and interaction suites must pass.

---

## Commit Guidelines
- Use clear, professional commit messages following the Conventional Commits specification (e.g., `feat: implement cors air quality route`, `test: add crisis scenario unit tests`).
- Keep repository size strictly under 10 MB. Never commit binary datasets, model weights, or generated virtual environments.
