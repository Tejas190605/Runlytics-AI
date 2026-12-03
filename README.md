# Runlytics AI

An AI-powered running intelligence platform for athlete activity ingestion, CSV import, goal tracking, and training-volume analytics (`FastAPI` + `SQLAlchemy` + `Alembic` + `Next.js`).

> [!NOTE]
> **Metrics Disclaimer:** Training-load and readiness metrics (such as weekly volume, ACWR, and TSB) are informational analytics only and are **not** medical diagnoses or guaranteed performance predictions.

## Implemented Functionality (Phase 1 & Phase 2)
- **Backend (`services/api`):** FastAPI service with JWT authentication (`/api/v1/auth/register`, `/api/v1/auth/login`), athlete profile (`/api/v1/me`), manual activity logging & idempotent CSV import (`/api/v1/activities`, `/api/v1/activities/import/csv`), goal CRUD (`/api/v1/goals`), and tenant-scoped 7-day rolling dashboard (`/api/v1/dashboard`).
- **Frontend (`apps/web`):** Responsive Next.js/TypeScript dashboard shell.
- **Database & Migrations:** SQLAlchemy models + Alembic migrations (`alembic/`).

## Local Verification
```bash
cd services/api
pytest tests/ -q
```
All 5 automated API tests (health, auth, tenant-scoped dashboard, CSV import, goal CRUD) execute against an isolated test SQLite database.

See [architecture](docs/architecture.md), [roadmap](docs/roadmap.md), and [deployment guide](docs/deployment.md).
