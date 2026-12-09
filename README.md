# Runlytics AI — Endurance Intelligence & Running Analytics

An endurance analytics and running intelligence platform engineered by **Tejas Sawant**, combining a 16-route Next.js V2 product frontend with a tenant-scoped FastAPI + PostgreSQL telemetry backend.

- **Live Production Application:** [https://runlytics-ai.vercel.app](https://runlytics-ai.vercel.app)
- **Live UI/UX Case Study:** [https://runlytics-ai.vercel.app/case-study](https://runlytics-ai.vercel.app/case-study)
- **Product Walkthrough Video (MP4):** [`docs/media/runlytics-v2-walkthrough.mp4`](docs/media/runlytics-v2-walkthrough.mp4)
- **Hosted FastAPI Health:** [https://runlytics-api.onrender.com/api/v1/health](https://runlytics-api.onrender.com/api/v1/health)

---

## Preview

![Runlytics AI V2 Editorial Landing](docs/screenshots/after/01-landing-hero.png)

| Executive Dashboard | Analytics Studio (12 Charts) | Race Pacing Lab |
| :---: | :---: | :---: |
| ![Dashboard](docs/screenshots/after/02-dashboard.png) | ![Analytics](docs/screenshots/after/03-analytics.png) | ![Race Lab](docs/screenshots/after/10-race-lab.png) |

<details>
<summary>Mobile Responsive Experience (390×844)</summary>

![Runlytics AI Mobile Landing](docs/screenshots/after/12-mobile-landing.png)

</details>

---

## Personal Motivation

Runlytics AI started from my interest in endurance running and wanting to understand training load, recovery spacing, and race pacing strategy beyond raw pace and weekly kilometer totals. The V2 redesign transforms an earlier dense single-page dashboard into a calm, legible, multi-route product built for immediate unauthenticated exploration alongside persistent backend workflows.

## Key Capabilities

- **Zero-Login Interactive Demo:** Opens directly into 211 synthetic running activities, 3 fictional athlete profiles, and 25 training scenarios (`RL-01` through `RL-25`).
- **12 Interactive Analytics Charts:** Weekly mileage vs. targets, cumulative volume, CTL/ATL/TSB load curves, pace progression, HR vs. pace scatter, intensity & surface splits, workout calendar heatmap, and accessible data-table + CSV/SVG exports.
- **Readiness & Workload Lab (`/readiness`):** Dynamic ACWR, TSB, and readiness score computation tied directly to the selected athlete and date filter (`7D`, `30D`, `90D`, `All`).
- **25-Scenario Laboratory (`/scenarios` & `/scenarios/[id]`):** Searchable, categorized training regimes with before/after context, supporting runs, and one-click dashboard application.
- **Athlete Comparison (`/compare`):** Dual-athlete side-by-side comparison with duplicate self-compare prevention and overlaid trend visuals.
- **Race Pacing Lab (`/race-lab`):** Interactive 5K, 10K, Half Marathon, Marathon, and Custom distance pacing simulator supporting Even, Negative, Positive, and Custom splits, Riegel projections, animated SVG track preview, and CSV export.
- **Training Insight Coach (`/coach`):** Grounded rule-based deterministic insights using live athlete metrics (plus optional server-side LLM integration when configured).
- **Personal Account Sync (`/auth`, `/goals`, `/activities`, `/settings`):** FastAPI JWT registration/login, manual workout logging, idempotent CSV import, and goal tracking against Render + Neon PostgreSQL.

## Technology Stack & Architecture

```text
Runlytics-AI/
├── apps/web/               # Next.js 16 (App Router, React 19, TypeScript, Tailwind CSS v4)
│   ├── app/                # 16 functional pages + /case-study + SEO metadata routes
│   ├── components/         # AppShell, Recharts containers, Framer Motion primitives, drawers
│   ├── lib/                # Centralized analytics engine (ACWR/TSB/Riegel) & 25 scenarios
│   ├── store/              # Zustand persisted athlete/filter/theme/scenario/JWT workspace state
│   └── tests/              # Node unit tests & Playwright E2E multi-viewport QA suite
├── services/api/           # FastAPI + SQLAlchemy + Alembic backend service (Render)
├── docs/                   # Design system, UX case study, asset credits, screenshots & guides
└── .github/workflows/ci.yml
```

## UI/UX & Motion Approach

- **Semantic Telemetry Palette:** Midnight Canvas (`#090D14`), Elevated Surface (`#131B26`), Electric Lime (`#C6FA49`) for positive states & primary actions, Signal Orange (`#FF7547`) for overload caution, and Analytics Blue (`#59AEFF`) for baseline telemetry, paired with a full Daylight Light theme.
- **Accessible Typography & Motion:** Self-hosted Space Grotesk, Inter, and JetBrains Mono (`tabular-nums`), explicit hero video pause toggle, OS `prefers-reduced-motion` support, and user-selectable `Standard / Reduced` motion controls.

## Local Development

### Frontend (`apps/web`)
```bash
cd apps/web
pnpm install
pnpm dev
```

Run checks:
```bash
pnpm typecheck
pnpm lint
pnpm test:unit
pnpm build
pnpm test:e2e
```

### Backend (`services/api`)
```bash
cd services/api
python -m pytest -q
```

## Data Methodology & Limitations

> [!NOTE]
> All preloaded profiles (`Aarav Deshmukh`, `Maya Iyer`, `Dev Kapoor`), 211 activities, and 25 scenarios are **synthetic demonstration datasets**. ACWR, TSB, CTL/ATL, readiness indicators, and Riegel race pacing projections are informational analytics approximations—**not** medical diagnoses or guaranteed race results. Recorded activities do not include point-level GPS coordinates; any route track visualizations on `/race-lab` are clearly labeled schematic pace animations.

## Verified Test Results

- `pnpm typecheck` (`apps/web`): 0 errors.
- `pnpm lint` (`apps/web`): 0 errors/warnings.
- `pnpm test:unit` (`apps/web`): 7/7 passed.
- `pnpm test:e2e` (`apps/web`): 5/5 Playwright suites passed across 17 routes & 7 viewports (`360×800` through `1920×1080`) with zero horizontal overflow.
- `python -m pytest -q` (`services/api`): 5/5 passed.
- Production live regression (`tests/visual_regression.py` against `https://runlytics-ai.vercel.app`): passed across 10 routes & 7 viewports.

## Documentation

- [UI/UX Case Study (`docs/UX_CASE_STUDY.md`)](docs/UX_CASE_STUDY.md)
- [Product Walkthrough Video (`docs/media/runlytics-v2-walkthrough.mp4`)](docs/media/runlytics-v2-walkthrough.mp4)
- [Design System (`docs/DESIGN_SYSTEM.md`)](docs/DESIGN_SYSTEM.md)
- [Asset & Media Credits (`docs/ASSET_CREDITS.md`)](docs/ASSET_CREDITS.md)
- [Deployment Guide (`docs/deployment.md`)](docs/deployment.md)
- [Test Report (`docs/TEST_REPORT.md`)](docs/TEST_REPORT.md)
- [Redesign Changelog (`docs/REDESIGN_CHANGELOG.md`)](docs/REDESIGN_CHANGELOG.md)

## Roadmap

- Point-level GPX/FIT split ingestion and route telemetry maps.
- Strava OAuth activity synchronization connected to user accounts.
- Custom training block planner and week-by-week target adjustments.
