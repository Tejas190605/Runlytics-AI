import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  Activity,
  ArrowRight,
  CheckCircle2,
  Code2,
  Compass,
  ExternalLink,
  Gauge,
  Layers,
  Smartphone,
  Sparkles,
} from "lucide-react";
import PublicHeader from "@/components/PublicHeader";
import PublicFooter from "@/components/PublicFooter";

export const metadata: Metadata = {
  title: "UI/UX Case Study — Redesigning Runlytics AI V2",
  description:
    "Full UI/UX product redesign case study covering problem diagnosis, information architecture, visual system tokens, motion accessibility, and verified engineering.",
};

const DESIGN_PRINCIPLES = [
  {
    title: "Calm Technical Clarity",
    description:
      "Quiet dark-first surfaces (#090D14 canvas, #131B26 cards) paired with semantic electric lime (#C6FA49), signal orange (#FF7547), and analytics blue (#59AEFF) so color signals meaning rather than decoration.",
  },
  {
    title: "Progressive Disclosure Over Walls of Metrics",
    description:
      "Replace one overwhelming scrollable dump with 16 focused routes, limiting executive overviews to 6 primary indicators with drill-downs to 12 interactive Recharts visualizations.",
  },
  {
    title: "Immediate Unauthenticated Exploration",
    description:
      "Recruiters and runners enter the live 211-activity, 3-athlete, 25-scenario workspace with zero account barriers while keeping optional FastAPI personal workspace auth separate.",
  },
  {
    title: "Transparent Non-Clinical Modeling",
    description:
      "Every synthetic dataset disclosure, ACWR/TSB workload proxy, Riegel pacing assumption, and rule-based insight badge is surfaced directly alongside the numbers.",
  },
];

const IA_ROUTES = [
  { route: "/", role: "Cinematic editorial landing with live widget preview & story" },
  { route: "/dashboard", role: "Executive training overview (readiness, 6 KPIs, insights)" },
  { route: "/analytics", role: "12 interactive charts (7D/30D/90D/All, tooltips, CSV/SVG export, table view)" },
  { route: "/activities & /[id]", role: "Searchable explorer with grid/table toggle & split context" },
  { route: "/readiness", role: "Interactive gauge, ACWR/TSB workload modeling, formulas & disclaimers" },
  { route: "/scenarios & /[id]", role: "All 25 running scenarios categorized with Apply Context state" },
  { route: "/compare", role: "Distinct dual-athlete side-by-side comparison (self-compare blocked)" },
  { route: "/race-lab", role: "Live split calculator (5K–Marathon/Custom), Riegel equivalence & SVG track" },
  { route: "/coach", role: "Deterministic grounded insight assistant + optional API key backend route" },
  { route: "/goals, /settings, /auth", role: "Goal targets, CSV upload, theme/motion preferences & JWT workspace" },
];

export default function CaseStudyPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <PublicHeader />

      <main className="flex-1">
        {/* Hero */}
        <section className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-xs font-mono text-[#C6FA49]">
              <Sparkles size={13} />
              UI/UX & Frontend Engineering Case Study
            </div>

            <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight max-w-4xl leading-[1.1]">
              Transforming a cluttered single-page prototype into Runlytics AI V2
            </h1>

            <p className="text-base sm:text-lg text-[var(--text-secondary)] max-w-3xl leading-relaxed">
              How I redesigned Runlytics AI from an undifferentiated single-column scrolling dashboard into a 16-route endurance intelligence platform—balancing visual craft, accessible data visualization, deterministic sports analytics, and AI-assisted full-stack execution.
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
              {[
                { label: "Designer & Engineer", value: "Tejas Sawant" },
                { label: "Functional Routes", value: "16 App Pages" },
                { label: "Interactive Charts", value: "12 Recharts Views" },
                { label: "Demo Dataset", value: "211 Runs · 25 Scenarios" },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="p-3.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]"
                >
                  <div className="text-[11px] font-mono uppercase tracking-wider text-[var(--text-muted)]">
                    {stat.label}
                  </div>
                  <div className="text-sm sm:text-base font-semibold mt-1">{stat.value}</div>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#C6FA49] text-[#090D14] font-semibold text-sm hover:brightness-95 transition-all"
              >
                Explore Live V2 Demo
                <ArrowRight size={16} />
              </Link>
              <Link
                href="/race-lab"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-sm font-medium hover:border-[#59AEFF] transition-colors"
              >
                Try Interactive Race Lab
              </Link>
              <a
                href="https://github.com/Tejas190605/Runlytics-AI"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[var(--border-subtle)] text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
              >
                <Code2 size={15} />
                Source on GitHub
                <ExternalLink size={13} />
              </a>
            </div>
          </div>
        </section>

        {/* 1. Motivation & Problem Diagnosis */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5 space-y-4">
              <span className="text-xs font-mono uppercase tracking-wider text-[#FF7547]">
                01 · Motivation & Diagnosis
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-bold">
                Why the original V1 interface failed first-time visitors
              </h2>
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                Runlytics started from my interest in distance running and wanting to understand workload accumulation beyond basic pace and weekly kilometers. While V1 had real data—211 activities, 3 athlete archetypes, and 25 scenarios—its presentation undermined the engineering:
              </p>
              <ul className="space-y-2.5 text-sm text-[var(--text-secondary)]">
                {[
                  "Monotonous vertical scrolling wall with weak contrast and uniform flat cards.",
                  "All 25 scenarios and raw tables rendered inline, burying key training takeaways.",
                  "Static ACWR and readiness values decoupled from filtered activity windows.",
                  "Athlete Comparison allowed comparing identical athletes (e.g., Alex vs. Alex) with zero guardrails.",
                  "No dedicated entry narrative—visitors landed straight on dense controls without context.",
                ].map((problem) => (
                  <li key={problem} className="flex items-start gap-2.5">
                    <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-[#FF7547] shrink-0" />
                    <span>{problem}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden">
                <div className="px-4 py-2.5 border-b border-[var(--border-subtle)] flex items-center justify-between text-xs font-mono">
                  <span className="text-[#FF7547]">BEFORE · V1 Production Snapshot</span>
                  <span className="text-[var(--text-muted)]">1440×900</span>
                </div>
                <div className="relative aspect-[16/10] bg-[#090D14]">
                  <Image
                    src="/case-study/before-hero.png"
                    alt="Runlytics V1 single-page dashboard before redesign"
                    fill
                    className="object-cover object-top"
                    sizes="(max-width: 768px) 100vw, 400px"
                  />
                </div>
                <p className="p-3 text-xs text-[var(--text-muted)]">
                  Dense stacked sections, repetitive card chrome, and no clear visual entry point.
                </p>
              </div>

              <div className="rounded-2xl border border-[#C6FA49]/40 bg-[var(--bg-surface)] overflow-hidden">
                <div className="px-4 py-2.5 border-b border-[var(--border-subtle)] flex items-center justify-between text-xs font-mono">
                  <span className="text-[#C6FA49]">AFTER · V2 Editorial Landing</span>
                  <span className="text-[var(--text-muted)]">1440×900</span>
                </div>
                <div className="relative aspect-[16/10] bg-[#090D14]">
                  <Image
                    src="/case-study/after-landing.png"
                    alt="Runlytics V2 editorial hero landing page after redesign"
                    fill
                    className="object-cover object-top"
                    sizes="(max-width: 768px) 100vw, 400px"
                  />
                </div>
                <p className="p-3 text-xs text-[var(--text-muted)]">
                  Immediate 5-second product framing, looping atmospheric video, and one-click demo access.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 2. Design Principles & Visual Identity */}
        <section className="border-y border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-8">
            <div className="max-w-3xl space-y-2">
              <span className="text-xs font-mono uppercase tracking-wider text-[#59AEFF]">
                02 · Visual Identity & Design System
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-bold">
                Semantic tokens built for endurance telemetry readability
              </h2>
              <p className="text-sm text-[var(--text-secondary)]">
                Inspired by clarity-first software like Linear and Vercel paired with sports telemetry platforms, Runlytics pairs Space Grotesk headings with Inter body copy and JetBrains Mono tabular numerals, supporting both Midnight Dark and Daylight Light themes.
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {[
                { name: "Midnight Canvas", hex: "#090D14", role: "Primary backdrop", textLight: true },
                { name: "Elevated Surface", hex: "#131B26", role: "Cards & panels", textLight: true },
                { name: "Electric Lime", hex: "#C6FA49", role: "Primary CTA & optimal state", textLight: false },
                { name: "Signal Orange", hex: "#FF7547", role: "Fatigue & load caution", textLight: false },
                { name: "Analytics Blue", hex: "#59AEFF", role: "Neutral telemetry & trends", textLight: false },
              ].map((swatch) => (
                <div
                  key={swatch.hex}
                  className="rounded-xl border border-[var(--border-subtle)] overflow-hidden bg-[var(--bg-canvas)]"
                >
                  <div
                    className="h-16 flex items-end p-2.5 text-xs font-mono font-semibold"
                    style={{
                      backgroundColor: swatch.hex,
                      color: swatch.textLight ? "#F4F7FA" : "#090D14",
                    }}
                  >
                    {swatch.hex}
                  </div>
                  <div className="p-3">
                    <div className="text-xs font-semibold">{swatch.name}</div>
                    <div className="text-[11px] text-[var(--text-muted)]">{swatch.role}</div>
                  </div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {DESIGN_PRINCIPLES.map((item) => (
                <div
                  key={item.title}
                  className="p-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] space-y-2"
                >
                  <h3 className="font-display text-base font-semibold">{item.title}</h3>
                  <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 3. Information Architecture & Product Surfaces */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5 space-y-4">
              <span className="text-xs font-mono uppercase tracking-wider text-[#C6FA49]">
                03 · Information Architecture & User Flow
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-bold">
                16 purpose-built routes grouped into clear mental models
              </h2>
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                Users enter via a public narrative landing page, step into the unauthenticated interactive workspace via a persistent collapsible shell (preserving athlete and 7D/30D/90D/All filter context across pages), or drill into Scenario & Race simulation tools.
              </p>

              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] divide-y divide-[var(--border-subtle)]">
                {IA_ROUTES.map((item) => (
                  <div key={item.route} className="px-4 py-2.5 flex items-baseline justify-between gap-3">
                    <code className="text-xs font-mono text-[#C6FA49] shrink-0">{item.route}</code>
                    <span className="text-xs text-[var(--text-secondary)] text-right">{item.role}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                {
                  src: "/case-study/after-dashboard.png",
                  label: "Executive Dashboard · 6 Core KPIs",
                  alt: "Runlytics V2 executive dashboard showing readiness ring and KPI cards",
                },
                {
                  src: "/case-study/after-analytics.png",
                  label: "Analytics Studio · 12 Charts & CSV Export",
                  alt: "Runlytics V2 advanced analytics suite with interactive Recharts graphs",
                },
                {
                  src: "/case-study/after-race-lab.png",
                  label: "Race Lab · Live Split & Riegel Simulator",
                  alt: "Runlytics V2 race pacing simulator with SVG oval track and km split chart",
                },
                {
                  src: "/case-study/after-mobile.png",
                  label: "Mobile Layout · 390×844 Zero Overflow",
                  alt: "Runlytics V2 responsive mobile landing layout at 390px viewport",
                },
              ].map((shot) => (
                <div
                  key={shot.src}
                  className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden"
                >
                  <div className="relative aspect-[16/10] bg-[#090D14]">
                    <Image
                      src={shot.src}
                      alt={shot.alt}
                      fill
                      className="object-cover object-top"
                      sizes="(max-width: 768px) 100vw, 400px"
                    />
                  </div>
                  <div className="px-4 py-2.5 text-xs font-medium text-[var(--text-secondary)] border-t border-[var(--border-subtle)]">
                    {shot.label}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 4. Engineering, Motion, Accessibility & Process Transparency */}
        <section className="border-y border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-8">
            <div className="max-w-3xl space-y-2">
              <span className="text-xs font-mono uppercase tracking-wider text-[#59AEFF]">
                04 · Craft, Challenges & AI-Assisted Engineering
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-bold">
                Solving real data bugs alongside UI polish
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div className="p-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] space-y-3">
                <div className="w-9 h-9 rounded-lg bg-[#C6FA49]/15 text-[#C6FA49] flex items-center justify-center">
                  <Gauge size={18} />
                </div>
                <h3 className="font-display text-base font-semibold">Unified Client Telemetry Engine</h3>
                <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                  Replaced disconnected static values with centralized ACWR, TSB, CTL/ATL exponential smoothing, and pace calculations derived dynamically from the active athlete and date filter.
                </p>
              </div>

              <div className="p-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] space-y-3">
                <div className="w-9 h-9 rounded-lg bg-[#59AEFF]/15 text-[#59AEFF] flex items-center justify-center">
                  <Activity size={18} />
                </div>
                <h3 className="font-display text-base font-semibold">Intentional Motion & Reduced Motion</h3>
                <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                  Used Framer Motion for animated counters, readiness ring sweeps, and modal/tab transitions while providing both OS prefers-reduced-motion compliance and an explicit hero video pause toggle.
                </p>
              </div>

              <div className="p-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] space-y-3">
                <div className="w-9 h-9 rounded-lg bg-[#FF7547]/15 text-[#FF7547] flex items-center justify-center">
                  <Smartphone size={18} />
                </div>
                <h3 className="font-display text-base font-semibold">Accessible Cross-Viewport Responsive Design</h3>
                <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                  Verified zero horizontal overflow across 7 viewports (360×800 to 1920×1080), collapsible sidebar + mobile drawer + compact bottom tab bar, plus accessible HTML table alternatives inside charts.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="p-6 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] space-y-3">
                <div className="flex items-center gap-2 text-sm font-semibold">
                  <Layers size={16} className="text-[#C6FA49]" />
                  Honest Role & AI Tooling Disclosure
                </div>
                <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                  Rather than fabricating Figma interview boards or fake usability participants, this case study documents an authentic AI-assisted software workflow: I defined the product goals, architectural constraints, brand direction, and sports-analytics domain checks, while collaborating with agentic coding and headless browser QA tools to iterate rapidly, resolve monorepo FastAPI/Next.js alignment, verify responsive screenshots across devices, and ship automated unit + Playwright regression suites.
                </p>
              </div>

              <div className="p-6 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] space-y-3">
                <div className="flex items-center gap-2 text-sm font-semibold">
                  <Compass size={16} className="text-[#59AEFF]" />
                  Verified Scope & Roadmap Next
                </div>
                <ul className="space-y-2 text-sm text-[var(--text-secondary)]">
                  {[
                    "All 25 training scenarios, 12 Recharts panels, and Race Lab verified end-to-end.",
                    "FastAPI + PostgreSQL backend deployed on Render with JWT auth, CSV upload, and goals.",
                    "Next milestone: FIT/GPX split-level telemetry charts, Strava OAuth token sync, and custom coach prompts.",
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <CheckCircle2 size={15} className="text-[#C6FA49] shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
