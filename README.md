# AeroPulse AI

> **Autonomous Urban Air Quality & Smog Defense Orchestrator**  
> *Submission for Hack2Skill [Challenge 6] Urban Air Quality Assistant*

AeroPulse AI is an enterprise-grade, GenAI-driven atmospheric navigation and smog defense platform designed to protect families and urban communities during severe winter smog episodes and industrial inversions. Combining real-time boundary layer inversion modeling with Google Gemini 3.1 Flash-Lite, AeroPulse AI synthesizes hour-by-hour exposure mitigation routines, indoor sanctuary engineering protocols (including DIY Corsi-Rosenthal box fan filtration), accessible low-emission substitutions, and real-time emergency crisis simulations.

---

## Key Capabilities

1. **Diurnal Temperature Inversion & Routine Engine**  
   Navigates nocturnal boundary layer inversions by identifying diurnal safe exercise windows and lowest-emission commute slots, complete with respirator specifications (N95/FFP2) and cabin recirculation protocols.

2. **Indoor Sanctuary Zoning & DIY Filtration Engineering**  
   Delivers room-specific air containment measures and a full engineering specification for 4-filter Corsi-Rosenthal box fan air cleaners (>400 CFM Clean Air Delivery Rate at ~\$65 vs. commercial \$450 units).

3. **Low-Emission Daily Substitutions & Community Action**  
   Provides tangible baseline-versus-alternative pairings for transport, heating, and waste management, paired with neighborhood coalition programs like anti-idling school zones and cooperative carpooling.

4. **Quantified Direct Impact Modeling**  
   Calculates exact physiological and environmental dividends: estimated personal PM2.5 alveolar lung intake reductions (typically -75% to -92%), daily household carbon offsets (kg CO2e), clean-air hours secured, and respiratory risk classification.

5. **Real-Time 'What-If' Crisis Advisor**  
   Simulates abrupt atmospheric surges (+150 AQI spikes), power brownouts, and primary filter burnouts, delivering instant operational pivots and emergency action checklists.

6. **Interactive 3D Atmospheric Particle Globe Orb**  
   Custom HTML5 2D Canvas Fibonacci particle globe (`GlobeOrb3D`) paired with a reactive ambient particle wave field (`OrbFlowBackground`) that dynamically responds to keystrokes, lifestyle contexts, and multi-stage agent reasoning telemetry (`scanning` &rarr; `modeling` &rarr; `purifying` &rarr; `quantifying` &rarr; `synthesizing`), with built-in `prefers-reduced-motion` support.

---

## Problem Statement Alignment

| Challenge Requirement | Implementation in AeroPulse AI | Source Reference |
| :--- | :--- | :--- |
| **Low-emission daily routines** | Diurnal inversion schedule mapping safe travel & exercise windows | `backend/app/services/routine_engine.py`<br>`frontend/src/components/RoutineView.jsx` |
| **Indoor air quality hacks** | Room-by-room positive pressure zoning & DIY Corsi-Rosenthal cleaner | `backend/app/services/indoor_engine.py`<br>`frontend/src/components/IndoorDefenseView.jsx` |
| **Sustainable alternatives** | Baseline vs. low-emission substitutions & community coalition actions | `backend/app/services/emission_engine.py`<br>`frontend/src/components/EmissionAlternativesView.jsx` |
| **Explaining direct impact of choices** | Quantified PM2.5 alveolar lung intake cut (-84%), carbon saved, clean hours | `backend/app/services/impact_engine.py`<br>`frontend/src/components/ImpactMetricsView.jsx` |
| **Real-time adaptability** | Dynamic crisis simulator evaluating sudden AQI spikes and equipment failures | `backend/app/services/advisor_engine.py`<br>`frontend/src/components/WhatIfCrisisDrawer.jsx` |

---

## Architectural Stack

- **Backend Framework**: Python 3.11 + FastAPI with Pydantic V2 schemas
- **AI Engine**: Google Gemini 3.1 Flash-Lite via Google GenAI SDK (`google-genai`)
- **Resilience**: Shared structured engine pipeline (`engine_runner.py`), in-memory SHA-256 prompt caching, sliding token-bucket rate limiter, 3-tier exponential backoff, and deterministic heuristic fallbacks
- **Frontend Framework**: React 18 + Vite 6 + Tailwind CSS
- **Visualization**: Custom 2D HTML5 Canvas particle globe (`GlobeOrb3D`) & orbital flow canvas (`OrbFlowBackground`) with `prefers-reduced-motion` support
- **Quality Assurance & CI**: Ruff (strict formatting + complexity rules), Pytest (`>= 98%` statement coverage), ESLint 9 + `jsx-a11y`, Vitest + Testing Library, and GitHub Actions CI

---

## Directory Structure

```
aeropulse-ai/
├── .github/workflows/ci.yml       # Automated backend & frontend CI pipeline
├── backend/
│   ├── app/
│   │   ├── config.py              # Pydantic Settings singleton with CORS
│   │   ├── main.py                # FastAPI factory, security headers, GZip, CORS
│   │   ├── routes/                # Defense, Advisor, and Health routers
│   │   ├── schemas/               # Strict Pydantic V2 request & response models
│   │   ├── services/              # Shared runner, GenAI wrapper, orchestrator & domain engines
│   │   └── utils/                 # Token-bucket rate limiter, prompt security
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── components/            # GlobeOrb3D, BlueprintWorkspace, Input, Views
│   │   ├── utils/                 # Canvas math/renderers, defense API helpers, state hook
│   │   ├── test/                  # Vitest + WCAG accessibility test suite
│   │   ├── App.jsx                # Application shell and layout
│   │   ├── App.css                # Monochrome styling system
│   │   └── main.jsx
│   ├── eslint.config.js           # ESLint 9 + react-hooks + jsx-a11y + complexity rules
│   ├── package.json
│   ├── tailwind.config.js
│   └── vite.config.js
├── tests/                         # Pytest suite (unit, security, integration)
├── pyproject.toml
├── render.yaml                    # Render Web Service blueprint
└── vercel.json                    # Vercel SPA configuration
```

---

## Getting Started

### Prerequisites
- Python 3.11+
- Node.js 18+ and npm
- Valid Google Gemini API Key

### 1. Backend Setup
```bash
cd backend
python -m venv .venv
# On Windows:
.\.venv\Scripts\activate
# On Unix:
source .venv/bin/activate

pip install -r requirements.txt
cp .env.example .env # Add your GEMINI_API_KEY
uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```
API Documentation will be available at `http://127.0.0.1:8000/docs`.

### 2. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```
The interface will be live at `http://localhost:5173`.

---

## Verification & Testing

### Backend Test Suite
```bash
# Run pytest with code coverage
pytest --cov=backend/app --cov-report=term-missing
```
*Result: 32 passed with >= 98% statement coverage and zero warnings.*

### Frontend Test Suite
```bash
cd frontend
npm run lint
npm test
```
*Result: 0 ESLint errors/warnings (`jsx-a11y` + complexity rules); 28 passed across 8 Vitest suites.*

---

## Security & Compliance
- **Prompt Injection Defense**: All user parameters are isolated inside `<air_quality_context>` XML delimiter sandboxes before reaching the LLM.
- **Client IP Rate Limiting**: Sliding token-bucket rate limiter guards all POST endpoints against automated scraping and denial-of-service abuse.
- **Error Shielding**: Global exception filters intercept system faults, logging stack traces internally while returning sanitized HTTP 500 error envelopes to clients.

---

## License
MIT License. Created for the Hack2Skill GenAI Hackathon.
