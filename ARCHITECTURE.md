# Architecture & System Design — AeroPulse AI

## High-Level Overview

AeroPulse AI is structured as a decoupled, multi-tier distributed architecture engineered for sub-second responsive interaction, dynamic concurrency, and high fault tolerance during external API degradation.

```mermaid
flowchart TD
    Client["React 18 + Canvas 2D UI<br/>(Vercel SPA)"] -->|HTTPS / JSON| Gateway["FastAPI Web Layer<br/>(Render / Python 3.11)"]
    Gateway --> RateLimit["Token-Bucket Rate Limiter"]
    RateLimit --> Orchestrator["Defense Orchestrator<br/>(asyncio.gather)"]
    
    subgraph EngineCluster["Domain Engineering Engines"]
        Orchestrator --> EngineRoutine["Routine & Inversion Engine"]
        Orchestrator --> EngineIndoor["Indoor Sanctuary & DIY Filter Engine"]
        Orchestrator --> EngineEmission["Low-Emission Alternatives Engine"]
        Orchestrator --> EngineImpact["Direct Impact Quantification Engine"]
    end

    subgraph Resilience["Enterprise LLM Layer"]
        EngineRoutine --> Runner["Shared engine_runner Pipeline"]
        EngineIndoor --> Runner
        EngineEmission --> Runner
        EngineImpact --> Runner
        Runner --> LLM["LLMService Wrapper"]
        
        LLM --> Cache["SHA-256 In-Memory Cache"]
        LLM --> Sandbox["XML Delimiter Sanitizer"]
        Sandbox --> Gemini["Google Gemini 3.1 Flash-Lite API"]
        
        EngineRoutine -.-> Fallback["Deterministic Fallback Heuristics"]
        EngineIndoor -.-> Fallback
        EngineEmission -.-> Fallback
        EngineImpact -.-> Fallback
    end
```

---

## Data Flow & Lifecycle

1. **User Parameter Ingestion**: The client provides the target city, baseline AQI, household lifestyle profile, commute mode, and home layout.
2. **Security & Validation Layer**:
   - Pydantic V2 schemas enforce strict types, trimming whitespace, and rejecting values outside operational parameters (e.g. AQI < 20 or > 999).
   - Inbound strings are scrubbed of malicious prompt injection vectors and wrapped inside `<air_quality_context>` XML enclosures.
3. **Concurrent Async Orchestration**:
   - The master orchestrator (`defense_orchestrator.py`) fans out 4 asynchronous tasks concurrently using Python's `asyncio.gather`:
     - Routine schedule calculation
     - Indoor defense & DIY Corsi-Rosenthal cleaner generation
     - Low-emission substitutions synthesis
     - Quantified direct epidemiological impact modeling
4. **Resilience & Fallback Mechanism**:
   - If Google Gemini experiences latency spikes or network timeouts, each domain engine catches the exception and falls back to a deterministic heuristic model without crashing the request.
   - Identical prompts are served directly from an in-memory SHA-256 cache with a 10-minute TTL.
5. **Client Presentation & State Transitions**:
   - The React frontend reveals the multi-tab workspace cleanly with spring motion, enlarging the interactive 2D Canvas particle globe during multi-stage agent telemetry before displaying the synthesized tabs.

---

## Crisis Simulation Architecture

```mermaid
sequenceDiagram
    autonumber
    actor User as Household / Community Member
    participant UI as React UI (Crisis Drawer)
    participant API as FastAPI /api/advisor/crisis
    participant Advisor as Advisor Engine
    participant Gemini as Gemini 3.1 Flash-Lite

    User->>UI: Selects or types sudden emergency (e.g. +150 AQI spike)
    UI->>API: POST /api/advisor/crisis
    API->>Advisor: simulate_crisis_scenario(request)
    Advisor->>Gemini: Async generate with JSON schema constraints
    alt Gemini Success
        Gemini-->>Advisor: JSON crisis response
    else Timeout / Failure
        Advisor-->>Advisor: _build_heuristic_crisis_response(request)
    end
    Advisor-->>API: WhatIfCrisisResponse
    API-->>UI: Immediate actions, routine pivot, indoor pivot, safety score
    UI-->>User: Renders high-priority emergency instructions
```
