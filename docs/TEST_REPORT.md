# Verification & Test Report — Runlytics AI V2

## 1. Automated Verification Summary (`main`)

| Check | Command | Scope & Measured Result |
| --- | --- | --- |
| TypeScript check | `pnpm typecheck` (`apps/web`) | **Exit 0** — zero type errors across all routes & modules |
| ESLint check | `pnpm lint` (`apps/web`) | **Exit 0** — zero errors/warnings (`eslint-config-next` flat config) |
| Frontend unit tests | `pnpm test:unit` (`apps/web`) | **7/7 passed** — synthetic dataset/scenarios integrity, dynamic ACWR/TSB/Readiness, empty-range safety, Riegel splits, Coach determinism, CSV escaping |
| Backend API tests | `python -m pytest -q` (`services/api`) | **5/5 passed** — `/health`, `/auth/register` & `/auth/login`, tenant-scoped `/dashboard`, idempotent CSV import, `/goals` CRUD |
| Production build | `pnpm build` (`apps/web`) | **Exit 0** — Next.js 16.2.10 Turbopack generated all 22 static/metadata routes + dynamic routes (`/activities/[id]`, `/scenarios/[id]`) |
| Playwright E2E QA | `pnpm test:e2e` (`apps/web`) | **5/5 suites passed (28.3s)** — 17 routes, SEO endpoints (`/robots.txt`, `/sitemap.xml`, `/manifest.webmanifest`, `/og-preview.png`), athlete/window filters, chart table toggle, all 25 scenarios, Compare guardrails, Race Lab math, Coach rule mode, Daylight/Midnight + Reduced motion, mobile drawer, back/forward, and zero horizontal overflow across 7 viewports (`360×800`, `390×844`, `768×1024`, `1024×768`, `1366×768`, `1440×900`, `1920×1080`) |
| GitHub Actions CI | `.github/workflows/ci.yml` | **Success** (Run `48386060882` on `22249cdc`) |

## 2. Live Production Verification (`https://runlytics-ai.vercel.app`)

- **Anonymous Recruiter Flow (`recruiter_verify.mjs`):** Completed in `16.5s` in a fresh incognito browser context without cookies or credentials; zero console/page errors and zero HTTP `>=400` responses across `/`, `/dashboard`, `/analytics`, `/activities`, `/readiness`, `/scenarios`, `/compare`, `/race-lab`, `/coach`, and `/case-study`.
- **Live Visual Regression (`tests/visual_regression.py`):** Passed (`RUNLYTICS_V2_VISUAL_OK | routes=10 | viewports=7`).
- **Live Render FastAPI Health:** `GET https://runlytics-api.onrender.com/api/v1/health` returned HTTP `200` (`{"status":"ok","service":"api"}`).

## 3. Measured Lighthouse Audits (Production `https://runlytics-ai.vercel.app`)

| Audit Target | Perf | Accessibility | Best Practices | SEO | LCP | CLS | TBT |
| --- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `/` (Desktop) | **100** | **100** | **100** | **100** | `0.3 s` | `0.001` | `0 ms` |
| `/` (Mobile) | **78** | **100** | **100** | **100** | `3.3 s` | `0` | `580 ms` |
| `/dashboard` (Desktop) | **97** | **94** | **100** | **100** | `1.3 s` | `0.003` | `40 ms` |

*Notes:* Mobile Performance scored `78` (`LCP 3.3 s`, `TBT 580 ms`) under simulated slow-4G / 4x CPU throttling on headless Chromium (`81` in the preceding run with `LCP 3.2 s`, `TBT 480 ms`) due to Framer Motion + Tailwind runtime hydration while maintaining `100` Accessibility, `100` Best Practices, `100` SEO, and `0` CLS. Dashboard Accessibility (`94`) reflects compact header controls (`target-size`) paired with keyboard-navigable sidebar/drawer navigation.
