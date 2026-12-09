# Deployment Guide — Runlytics AI V2

Runlytics AI uses a split monorepo architecture:

- **Frontend (`apps/web`)**: Next.js 16 + TypeScript deployed to Vercel (`https://runlytics-ai.vercel.app`, project `runlytics-ai` / `prj_4kQ9ostfuXflAmdt6wp2OJ3xSyI6`).
- **Backend (`services/api`)**: FastAPI + SQLAlchemy + Alembic deployed on Render (`https://runlytics-api.onrender.com`), configured via `render.yaml`.
- **Database & Storage**: Managed PostgreSQL (Neon) and Redis (Upstash). Configure secrets only via platform environment panels—never commit `.env` files.

## Environment Variables

### Frontend (`apps/web`)
| Variable | Purpose | Production Value |
| --- | --- | --- |
| `NEXT_PUBLIC_API_URL` | FastAPI v1 base URL | `https://runlytics-api.onrender.com/api/v1` |

### Backend (`services/api`)
- `DATABASE_URL` — PostgreSQL connection string (`postgresql+psycopg://...`)
- `JWT_SECRET` — Strong signing secret for HS256 JWT tokens
- `CORS_ORIGINS` — Exact allowed origins (`https://runlytics-ai.vercel.app`)
- `STRAVA_CLIENT_ID` / `STRAVA_CLIENT_SECRET` — Optional Strava OAuth credentials
- `GEMINI_API_KEY` — Optional server-side LLM key (frontend Coach falls back to deterministic rule-based insights when absent)

## Verification & Rollback Checklist
1. Run `services/api` checks: `ruff check .` and `pytest -q`.
2. Run `apps/web` checks: `pnpm typecheck`, `pnpm lint`, `pnpm test:unit`, `pnpm build`, and `pnpm test:e2e`.
3. Deploy preview first from `apps/web`: `vercel deploy`.
4. Verify preview routes cleanly, then deploy/promote production: `vercel deploy --prod`.
5. Rollback reference: previous V1 production deployment `dpl_FymvpccjrnD51MxUCQcCf2Ec4xPB` (`https://runlytics-4h2h061m6-tejas-projects-cd7ea585.vercel.app`) can be re-aliased via `vercel rollback` if needed.
