"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Activity,
  ArrowRight,
  BarChart3,
  BrainCircuit,
  FileSpreadsheet,
  FlaskConical,
  Gauge,
  GitCompare,
  Shield,
  Timer,
} from "lucide-react";
import PublicHeader from "@/components/PublicHeader";
import PublicFooter from "@/components/PublicFooter";
import { PageReveal, ScrollReveal } from "@/components/motion/MotionPrimitives";

const CAPABILITIES = [
  {
    title: "Executive Training Overview",
    route: "/dashboard",
    icon: Gauge,
    summary:
      "Glanceable readiness gauge, period-over-period distance and pace deltas, goal progress bars, and recent session takeaways without scroll fatigue.",
    highlights: ["Max 6 primary metrics above the fold", "Zero-login demo mode", "Period comparison deltas"],
  },
  {
    title: "12-Chart Performance Analytics",
    route: "/analytics",
    icon: BarChart3,
    summary:
      "Weekly mileage, cumulative distance, CTL/ATL/TSB kinetics, pace trend, HR vs pace scatter, 90-day consistency heatmap, elevation, surface mix, and duration histogram.",
    highlights: ["7D / 30D / 90D / Custom dates", "Accessible Table View toggle", "CSV & SVG export"],
  },
  {
    title: "Activity Explorer & Session Detail",
    route: "/activities",
    icon: Activity,
    summary:
      "Searchable, filterable run log with table and grid modes, slide-in inspection drawer, previous/next session navigation, and GPX/FIT/CSV import modal.",
    highlights: ["Search & multi-facet filters", "Slide-in telemetry drawer", "Dedicated /activities/[id] view"],
  },
  {
    title: "Readiness & Training Load Lab",
    route: "/readiness",
    icon: Shield,
    summary:
      "Demystifies ACWR, CTL, ATL, and TSB with plain-English interpretations, formula disclosures, biometric simulation controls, and non-medical boundaries.",
    highlights: ["Animated readiness gauge", "Plain-language ACWR translation", "Interactive biometric override"],
  },
  {
    title: "25-Scenario Training Laboratory",
    route: "/scenarios",
    icon: FlaskConical,
    summary:
      "Inspect 25 structured training scenarios across Volume Block, Race Prep, Workout Type, Progression, and Load Analytics—each with a dedicated analysis route.",
    highlights: ["All 25 scenarios testable", "One-click Apply Scenario", "Shareable /scenarios/[id] URLs"],
  },
  {
    title: "Distinct Athlete Comparison",
    route: "/compare",
    icon: GitCompare,
    summary:
      "Compare two distinct athletes side-by-side with automatic self-comparison prevention, overlaid trend charts, workout mix bars, and objective percentage deltas.",
    highlights: ["Colorblind-safe Lime vs Blue palette", "Overlaid weekly & pace charts", "Swap athletes in one click"],
  },
  {
    title: "Race Prediction & Pacing Lab",
    route: "/race-lab",
    icon: Timer,
    summary:
      "Interactive Riegel endurance equivalence calculator and km-by-km split simulator supporting Even, Negative, Positive, and Custom split skews.",
    highlights: ["5K / 10K / Half / Marathon / Custom", "Animated SVG pacing track", "Copy & CSV split export"],
  },
  {
    title: "Training Insight Assistant",
    route: "/coach",
    icon: BrainCircuit,
    summary:
      "Structured Q&A grounded in actual athlete metrics with direct links to supporting sessions. Uses FastAPI Gemini when authenticated or deterministic rules in demo.",
    highlights: ["Transparent AI vs Rule-Based badge", "Cited session links", "No medical claims"],
  },
  {
    title: "Full-Stack Ingestion & Strava Pipeline",
    route: "/settings",
    icon: FileSpreadsheet,
    summary:
      "Preserved FastAPI backend supporting JWT auth, GPX/FIT/CSV parsing with duplicate detection, goal CRUD, and Strava OAuth sync.",
    highlights: ["FastAPI + SQLAlchemy + Alembic", "Scikit-learn readiness models", "Isolated demo vs auth state"],
  },
];

export default function FeaturesPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <PublicHeader />

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-16">
        <PageReveal className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <span className="text-[11px] font-mono font-semibold uppercase tracking-wider text-[var(--accent-lime-ink)]">
              Platform Capabilities
            </span>
            <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight leading-[1.08]">
              Built for clear endurance decisions, not metric overload
            </h1>
            <p className="text-base text-[var(--text-secondary)] leading-relaxed max-w-2xl">
              Every route in Runlytics AI isolates a specific athletic question—daily readiness, multi-month volume kinetics, scenario diagnostics, athlete comparison, or race pacing.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#C6FA49] text-[#090D14] font-semibold text-sm hover:brightness-95 transition-all"
              >
                Explore Live Demo
                <ArrowRight size={16} />
              </Link>
              <Link
                href="/race-lab"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-strong)] text-sm font-semibold hover:border-[var(--accent-blue)] transition-colors"
              >
                Open Race Lab
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 relative h-64 sm:h-80 rounded-2xl overflow-hidden border border-[var(--border-subtle)]">
            <Image
              src="/media/track-sprint.webp"
              alt="Athletes accelerating on a running track"
              fill
              sizes="(max-width: 1024px) 100vw, 40vw"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#090D14]/80 via-transparent to-transparent" />
            <div className="absolute bottom-4 left-4 right-4 text-xs text-[#F4F7FA] font-mono">
              10 dedicated routes • 12 charts • 25 scenarios • Full backend API preserved
            </div>
          </div>
        </PageReveal>

        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {CAPABILITIES.map((cap, idx) => {
            const Icon = cap.icon;
            return (
              <ScrollReveal key={cap.route} delay={idx * 0.03}>
                <div className="surface-card p-6 h-full flex flex-col justify-between gap-4">
                  <div className="space-y-3">
                    <div className="w-10 h-10 rounded-xl bg-[var(--accent-lime-soft)] border border-[var(--border-lime)] text-[var(--accent-lime-ink)] inline-flex items-center justify-center">
                      <Icon size={19} />
                    </div>
                    <h2 className="font-display text-lg font-bold">{cap.title}</h2>
                    <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{cap.summary}</p>
                    <ul className="space-y-1.5 pt-1">
                      {cap.highlights.map((h) => (
                        <li key={h} className="text-xs text-[var(--text-muted)] flex items-center gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent-blue)] shrink-0" />
                          {h}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <Link
                    href={cap.route}
                    className="pt-3 border-t border-[var(--border-subtle)] inline-flex items-center justify-between text-xs font-semibold text-[var(--accent-lime-ink)] hover:underline"
                  >
                    <span>Open {cap.route}</span>
                    <ArrowRight size={14} />
                  </Link>
                </div>
              </ScrollReveal>
            );
          })}
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
