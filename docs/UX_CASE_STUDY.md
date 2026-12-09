# UI/UX Case Study — Runlytics AI V2 Redesign

- **Role:** Product Designer & Full-Stack Engineer (Tejas Sawant)
- **Live Interactive Case Study:** [https://runlytics-ai.vercel.app/case-study](https://runlytics-ai.vercel.app/case-study)
- **Live Demo:** [https://runlytics-ai.vercel.app](https://runlytics-ai.vercel.app)

## 1. Personal Motivation
Runlytics AI began from my interest in endurance distance running and wanting a clearer way to interpret workload accumulation, recovery spacing, and race pacing strategy beyond raw pace and weekly distance totals.

## 2. Original V1 Problems Diagnosed
Auditing the live V1 deployment (`dpl_FymvpccjrnD51MxUCQcCf2Ec4xPB`) revealed concrete usability issues:
1. **Single-Page Scroll Wall:** Every panel—readiness, analytics charts, athlete comparisons, activity lists, and all 25 scenarios—was stacked linearly on `/`, creating heavy cognitive load.
2. **Weak Visual Entry:** First-time visitors encountered dense telemetry controls instead of a clear explanation of what Runlytics does.
3. **Decoupled Static Metrics:** Changing date windows did not dynamically drive ACWR, TSB, or readiness readouts across widgets.
4. **Comparison Self-Selection Bug:** Athlete comparison allowed selecting identical profiles on both sides with no guardrails or feedback.
5. **Limited Interactive Depth:** Missing interactive race-split pacing tools, CSV/table chart exports, and theme/reduced-motion controls.

## 3. Redesign Objectives & Architecture
I reorganized the application into **16 dedicated Next.js App Router pages** separating editorial onboarding from exploratory analytics and simulations:
- **Public Narrative Surfaces:** `/` (cinematic editorial landing), `/features`, `/about`, `/case-study`.
- **Interactive Telemetry Workspace (No Login Required):** `/dashboard`, `/analytics` (12 charts), `/activities` & `/activities/[id]`, `/readiness`, `/scenarios` & `/scenarios/[id]` (all 25 scenarios preserved), `/compare`, `/race-lab`, `/coach`.
- **Personal Account Surfaces (FastAPI Sync):** `/goals`, `/settings`, `/auth`.

## 4. Visual Identity & Design System
Detailed token definitions live in [`DESIGN_SYSTEM.md`](DESIGN_SYSTEM.md):
- **Palette:** Midnight Canvas (`#090D14`), Elevated Surface (`#131B26`), semantic Electric Lime (`#C6FA49`) for primary CTAs and readiness highs, Signal Orange (`#FF7547`) for overload/caution, Analytics Blue (`#59AEFF`) for baseline telemetry, plus a full Daylight Light theme (`[data-theme="light"]`).
- **Typography:** Self-hosted Space Grotesk (display headings), Inter (UI body), and JetBrains Mono (`tabular-nums` for pace, splits, and ACWR/TSB metrics).
- **Disclosure Discipline:** Synthetic datasets (211 activities, 3 fictional athletes, 25 scenarios) and non-clinical readiness proxies are explicitly labeled across every screen.

## 5. Before & After Visual Evidence
- **Before (V1 Live Desktop Hero):** [`docs/screenshots/before/live-desktop-hero.png`](screenshots/before/live-desktop-hero.png)
- **Before (V1 Scenarios Wall):** [`docs/screenshots/before/live-desktop-scenarios.png`](screenshots/before/live-desktop-scenarios.png)
- **After (V2 Landing Hero):** [`docs/screenshots/after/01-landing-hero.png`](screenshots/after/01-landing-hero.png)
- **After (V2 Executive Dashboard):** [`docs/screenshots/after/02-dashboard.png`](screenshots/after/02-dashboard.png)
- **After (V2 Analytics Studio):** [`docs/screenshots/after/03-analytics.png`](screenshots/after/03-analytics.png)
- **After (V2 Race Lab):** [`docs/screenshots/after/10-race-lab.png`](screenshots/after/10-race-lab.png)
- **After (V2 Mobile 390×844):** [`docs/screenshots/after/12-mobile-landing.png`](screenshots/after/12-mobile-landing.png)

## 6. Motion, Accessibility & Engineering Challenges
- **Deterministic Analytics Engine (`apps/web/lib/analytics.ts`):** Unified rolling 7D/30D/90D/All filtering, CTL/ATL exponential smoothing, TSB/ACWR proxies, and Riegel split simulation.
- **Reduced Motion & Video Controls:** Paired Framer Motion spring/reveal primitives with OS `prefers-reduced-motion`, a visible `Standard / Reduced` motion setting, and a pause button + poster fallback for the looping hero video.
- **Monorepo Alignment & Security:** Reconciled a diverging local `frontend/` directory back onto the upstream `apps/web/` + `services/api/` monorepo layout, rewired frontend API requests to the Render FastAPI deployment via `NEXT_PUBLIC_API_URL`, and maintained zero secrets in client bundles.

## 7. Honest Role & AI Tooling Process
No user interviews, external usability test cohorts, or Figma artifacts were fabricated. I directed the product architecture, domain constraints, aesthetic direction, and acceptance testing while using AI-assisted coding and Playwright headless browser agents to accelerate implementation, inspect responsive layouts across 7 viewports (`360×800` to `1920×1080`), and build automated regression checks.
