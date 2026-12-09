# Runlytics AI — Design System & Visual Identity

## 1. Brand Essence & Creative Direction

Runlytics AI is positioned as an **editorial-precision endurance intelligence platform**: the analytical clarity of **Intervals.icu** and **TrainingPeaks**, the glanceable biometric hierarchy of **WHOOP** and **Apple Fitness+**, the speed and keyboard ergonomics of **Linear** and **Vercel**, and the athletic editorial presence of **Nike Running**.

Rather than a generic dark-green SaaS template or a single scrolling wall of identical cards, Runlytics AI pairs **atmospheric endurance photography and motion** on its public narrative pages with **high-contrast, clutter-free telemetry surfaces** inside the interactive workspace.

### Brand Mark & Wordmark
- **Symbol:** Custom geometric SVG telemetry crest combining an ascending split-route path with a pulse inflection node (rendered cleanly at 16px favicon through 64px brand header).
- **Wordmark:** `RUNLYTICS` in tight-tracked Space Grotesk (`font-weight: 700`, `-0.04em`) paired with an `AI` telemetry pill in JetBrains Mono.

---

## 2. Semantic Color System

Color is reserved strictly for meaning—never applied uniformly as decorative wash.

### Dark Theme (Default — Midnight Telemetry)
| Token | Hex | Role |
|---|---|---|
| `--bg-canvas` | `#090D14` | Primary midnight canvas (avoids `#000000` OLED halation) |
| `--bg-surface` | `#101722` | Secondary layout containers, sidebar, header bars |
| `--bg-elevated` | `#131B26` | Primary elevated cards, chart containers, panels |
| `--bg-elevated-2` | `#192333` | Hover states, nested summary tiles, active rows |
| `--border-subtle` | `rgba(148, 163, 184, 0.14)` | Crisp hairline card/panel separation |
| `--border-strong` | `rgba(148, 163, 184, 0.28)` | Interactive inputs, active selections, focus rings |
| `--text-primary` | `#F4F7FA` | Primary headings, KPI values, active labels |
| `--text-secondary` | `#B2C0D1` | Body copy, chart axis labels, table cells |
| `--text-muted` | `#7D8EA3` | Captions, metadata, unit labels (WCAG AA compliant on `#131B26`) |

### Light Theme (Daylight Studio)
| Token | Hex | Role |
|---|---|---|
| `--bg-canvas` | `#F5F7FA` | Clean daylight canvas |
| `--bg-surface` | `#FFFFFF` | Primary cards and elevated panels |
| `--bg-elevated` | `#EDF1F7` | Nested controls, secondary tiles |
| `--border-subtle` | `rgba(15, 23, 42, 0.10)` | Hairline borders |
| `--text-primary` | `#0B121D` | High-contrast ink |
| `--text-secondary` | `#334155` | Body copy |
| `--text-muted` | `#55657A` | Captions and units |

### Semantic Accents
| Token | Dark Hex | Light Hex | Semantic Meaning |
|---|---|---|---|
| `--accent-lime` | `#C6FA49` | `#4D7C0F` (badge bg `#ECFCCB`) | Primary CTAs, positive form/readiness, optimal targets |
| `--accent-orange` | `#FF7547` | `#C2410C` | Workload caution (ACWR > 1.3), acute fatigue (ATL), tempo strain |
| `--accent-blue` | `#59AEFF` | `#0369A1` | Neutral analytics, chronic fitness (CTL), comparison Athlete B |
| `--accent-ai` | `#A78BFA` | `#6D28D9` | AI / Training Insight Assistant, predictive models |
| `--accent-danger` | `#F43F5E` | `#BE123C` | High workload spike warning (ACWR > 1.5), validation errors |
| `--accent-success` | `#2DD4BF` | `#0F766E` | Completed goals, recovery equilibrium |

---

## 3. Typography System

All fonts are self-hosted via `@fontsource-variable` for zero external network latency and offline build reliability.

- **Display / Headings (`--font-display`):** `Space Grotesk Variable` — geometric precision with subtle athletic character (`-0.03em` to `-0.04em` tracking on display headings).
- **UI & Body (`--font-sans`):** `Inter Variable` — neutral, high x-height legibility for dense analytical prose, labels, and tables.
- **Metrics & Telemetry (`--font-mono`):** `JetBrains Mono Variable` + `font-variant-numeric: tabular-nums` on all numeric KPIs, pace splits, timestamps, and table columns so numbers never jitter when switching athletes or windows.

### Type Scale
- **Hero Display:** `clamp(2.5rem, 5.2vw, 4.5rem)`, line-height `1.02`, weight `700`
- **Page Title (`h1`):** `clamp(1.75rem, 2.6vw, 2.35rem)`, line-height `1.12`, weight `700`
- **Section Heading (`h2`):** `1.25rem` (`20px`), line-height `1.25`, weight `600`
- **Card Heading (`h3`):** `0.9375rem` (`15px`), line-height `1.35`, weight `600`
- **Body:** `0.9375rem` (`15px`) editorial / `0.875rem` (`14px`) app UI, line-height `1.6`
- **Micro Label / Eyebrow:** `0.6875rem` (`11px`), uppercase, letter-spacing `0.08em`, weight `600`
- **KPI Numerals:** `1.75rem` to `2.75rem`, tabular-nums, weight `700`

---

## 4. Layout, Spacing & Radii

- **Spacing Scale:** `4px` base unit (`4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 96`).
- **Border Radii:**
  - `8px` (`--radius-sm`): Segmented buttons, pills, inputs
  - `12px` (`--radius-md`): Metric sub-tiles, table wrappers, tooltips
  - `16px` (`--radius-lg`): Primary cards, chart containers, drawers
  - `24px` (`--radius-xl`): Feature showcases, modals
- **Responsive Breakpoints:**
  - Mobile: `360px`–`767px` (bottom tab bar + "More" sheet, single-column stacked cards, mobile-specific chart heights)
  - Tablet: `768px`–`1023px` (collapsible icon navigation rail, 2-column grids)
  - Desktop: `1024px`–`1920px+` (240px collapsible sidebar -> 76px collapsed rail, `max-w-[1440px]` workspace)

---

## 5. Chart Palette & Data Visualization Rules

- **Primary Series / Athlete A:** Electric Lime `#C6FA49` (or `#65A30D` in light mode)
- **Secondary Series / Athlete B:** Analytics Blue `#59AEFF`
- **Fatigue / Strain / Caution:** Signal Orange `#FF7547`
- **AI / Forecast Bounds:** Soft Violet `#A78BFA`
- **Threshold / Target Reference Lines:** Dashed slate (`rgba(148,163,184,0.45)`)
- **Mandatory Rules:**
  1. Every chart has explicit axis labels and units (`km`, `min/km`, `bpm`, `m`, `TSS`).
  2. Every chart includes a plain-English interpretation caption underneath.
  3. Every chart provides an accessible **Table View** toggle so screen-reader and keyboard users can inspect exact numbers.
  4. Hover/focus tooltips use high-contrast elevated cards with tabular numerals.
  5. No synthetic live-streaming tickers—charts strictly reflect underlying dataset filters.

---

## 6. Motion Design System

Powered by `framer-motion` (`MotionConfig reducedMotion="user"` + explicit workspace motion toggle):
- **Micro-interactions (hover, press, tab switch):** `140–200ms`, `cubic-bezier(0.22, 1, 0.36, 1)`
- **Component transitions (drawers, modals, filters):** `220–320ms`
- **Page / route reveals:** `280–400ms` staggered fade-up (`8px`–`14px` travel, no excessive bounce)
- **Ambient loops:** Restricted strictly to the landing hero video, subtle route-path SVG trace, and empty states; paused automatically under `prefers-reduced-motion` or user toggle.

---

## 7. Accessibility Targets (WCAG 2.2 AA)

- Visible `:focus-visible` `2px` `#C6FA49` (dark) / `#0369A1` (light) outline on all interactive elements.
- Every `<input>`, `<select>`, and `<textarea>` carries explicit `id`, `name`, and `<label>` / `aria-label`.
- Touch targets minimum `40px × 40px` on mobile controls.
- Full keyboard navigation for sidebar, tabs, drawers (`Escape` to close), and chart data-table toggles.
- Explicit non-medical, synthetic-data disclosures on readiness, ACWR, and race predictions.
