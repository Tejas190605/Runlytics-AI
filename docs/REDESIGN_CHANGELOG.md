# Redesign Changelog (`redesign/v2`)

## Architecture & Information Architecture
- Replaced single-page scrolling dashboard with 16 dedicated App Router routes (`/`, `/features`, `/about`, `/dashboard`, `/analytics`, `/activities`, `/activities/[id]`, `/readiness`, `/scenarios`, `/scenarios/[id]`, `/compare`, `/race-lab`, `/coach`, `/goals`, `/settings`, `/auth`).
- Added persistent collapsible `AppShell` sidebar for desktop/tablet and bottom tab bar + `"More"` sheet for mobile.
- Enabled immediate zero-login `"Explore Live Demo"` access across the entire product while preserving authenticated FastAPI backend integration.

## Visual Identity, Media & Motion
- Created Midnight (`#090D14` / `#131B26`) and Daylight (`#F5F7FA` / `#FFFFFF`) theme tokens with semantic Electric Lime (`#C6FA49`), Signal Orange (`#FF7547`), Analytics Blue (`#59AEFF`), and Soft Violet (`#A78BFA`).
- Self-hosted `@fontsource-variable/space-grotesk`, `inter`, and `jetbrains-mono` with `tabular-nums` metrics.
- Created custom geometric SVG brand symbol (`BrandMark.tsx`) and `/icon.svg` favicon (fixing the live site's `/favicon.ico` 404 error).
- Downloaded and locally optimized 6 Unsplash landscape running photos (`WebP`) and 1 Pexels looping road-runner hero video (`MP4` + `hero-poster.jpg` fallback + pause control + reduced-motion support).
- Added reusable Framer Motion primitives (`PageReveal`, `ScrollReveal`, `AnimatedNumber`, `ReadinessRing`, `TelemetryPathPulse`) respecting `prefers-reduced-motion`.

## Telemetry, Labs & Bug Fixes
- Fixed frozen `ACWR 1.00 / TSB +0.0 / Readiness 82` bug by adding 13-week periodized weekly scaling across all 3 synthetic athletes (211 total activities) and scenario-anchored inspection windows across all 25 scenarios (`RL-01`–`RL-25`).
- Built 12 interactive Recharts visualizations in `/analytics` with custom date range filtering, CSV/SVG export, click-through to activities, and accessible Table View toggles.
- Fixed Athlete Comparison self-comparison bug with automatic distinct fallback and athlete swap controls.
- Built Race Lab (`/race-lab`) with Riegel race equivalence, Even/Negative/Positive/Custom split strategies, exact half-distance split math, animated SVG pacing oval, and CSV/clipboard export.
- Replaced hard-capped 12-run feed with full Activity Explorer (`/activities`) featuring search, multi-facet filters, sorting, table/grid views, pagination, slide-in drawer, and `/activities/[id]` prev/next traversal.
- Built honest dual-mode Insight Coach (`/coach`) clearly distinguishing rule-based demo insights from authenticated backend Gemini calls.
