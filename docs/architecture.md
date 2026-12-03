# System architecture

```mermaid
flowchart LR
  W[Next.js web] -->|HTTPS / JWT| A[FastAPI API]
  A --> P[(PostgreSQL)]
  A --> R[(Redis)]
  A --> O[Object storage]
  A --> Q[Task queue]
  Q --> I[Import & report workers]
  Q --> M[Model scoring workers]
  A --> C[Coach orchestration]
  C --> V[Vector retrieval]
  C --> L[LLM provider]
  X[Strava / Garmin / WHOOP] --> A
```

## Bounded contexts
- Identity & consent: auth provider, sessions, roles, consent ledger.
- Athlete data: profile, activities, streams, imports, records, goals and calendar.
- Intelligence: feature generation, model registry, scoring, explanations, coach retrieval.
- Engagement: reports, achievements, notifications and preferences.
- Operations: audit events, model operations, integration status and administrator tools.

## API design
The initial API is versioned at `/api/v1`. FastAPI is the OpenAPI authority; generated TypeScript contracts will replace duplicated client shapes once auth and activity endpoints arrive. Background work is queued, retryable, idempotent, and observable.

## Decision records
- ADR-001: modular monolith first. A FastAPI service plus workers reduces operational cost while bounded contexts preserve a later extraction path.
- ADR-002: metric canonical storage. It prevents conversion drift and makes analytics reproducible.
- ADR-003: model registry is mandatory. Every prediction stores model version, feature schema version, timestamp, inputs summary, score, confidence, and explanation.
