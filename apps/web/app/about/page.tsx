"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Code2, Cpu, Database, HeartPulse, Scale } from "lucide-react";
import PublicHeader from "@/components/PublicHeader";
import PublicFooter from "@/components/PublicFooter";
import { PageReveal } from "@/components/motion/MotionPrimitives";

export default function AboutPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <PublicHeader />

      <main className="flex-1 max-w-5xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-12">
        <PageReveal className="space-y-4">
          <span className="text-[11px] font-mono font-semibold uppercase tracking-wider text-[var(--accent-blue)]">
            Project Story & Sports Science Methodology
          </span>
          <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight leading-[1.08]">
            Why Runlytics AI exists — and how its telemetry works
          </h1>
          <p className="text-base text-[var(--text-secondary)] leading-relaxed">
            Built by Tejas Sawant as a full-stack endurance intelligence product exploring how transparent sports-science calculations, thoughtful UX, and AI-assisted engineering can make training load understandable.
          </p>
        </PageReveal>

        <div className="relative h-64 sm:h-80 rounded-2xl overflow-hidden border border-[var(--border-subtle)]">
          <Image
            src="/media/trail-ridge.webp"
            alt="Runner on a mountain ridge trail"
            fill
            sizes="(max-width: 1024px) 100vw, 1024px"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#090D14]/80 via-[#090D14]/20 to-transparent" />
          <div className="absolute bottom-5 left-6 right-6 text-[#F4F7FA]">
            <p className="font-display text-lg sm:text-xl font-bold">
              “Runlytics was inspired by my interest in endurance running and my desire to understand training beyond basic pace and distance.”
            </p>
          </div>
        </div>

        <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="surface-card p-6 space-y-3">
            <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[var(--accent-lime-ink)]">
              <HeartPulse size={15} />
              Training Load & Workload Equations
            </div>
            <h2 className="font-display text-xl font-bold">CTL, ATL, TSB, and ACWR</h2>
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
              Session Training Stress proxy combines duration, speed, and heart-rate intensity relative to max heart rate. Daily loads roll into a 7-day Acute Training Load (ATL), a 28-day Chronic Training Load (CTL), Training Stress Balance (TSB = CTL − ATL), and Acute-to-Chronic Workload Ratio (ACWR = ATL / CTL).
            </p>
            <p className="text-xs text-[var(--text-muted)] font-mono bg-[var(--bg-surface)] p-3 rounded-xl border border-[var(--border-subtle)]">
              ACWR = ATL_7d / CTL_28d • TSB = CTL_28d - ATL_7d
            </p>
          </div>

          <div className="surface-card p-6 space-y-3">
            <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[var(--accent-orange)]">
              <Scale size={15} />
              Riegel Endurance Equivalence
            </div>
            <h2 className="font-display text-xl font-bold">Race Lab Pacing Model</h2>
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
              Race Lab estimates equivalent finish times across 5K, 10K, Half Marathon, Marathon, and custom distances using Peter Riegel’s endurance scaling equation, then distributes splits according to even, negative, positive, or custom pacing skews.
            </p>
            <p className="text-xs text-[var(--text-muted)] font-mono bg-[var(--bg-surface)] p-3 rounded-xl border border-[var(--border-subtle)]">
              T2 = T1 × (D2 / D1)^1.06 (illustrative model)
            </p>
          </div>
        </section>

        <section className="surface-card p-6 sm:p-8 space-y-4">
          <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[var(--accent-ai)]">
            <Code2 size={15} />
            Engineering Architecture
          </div>
          <h2 className="font-display text-xl sm:text-2xl font-bold">
            Dual-Mode Architecture: Zero-Login Demo + Full-Stack FastAPI
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
            <div className="p-4 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] space-y-1.5">
              <Cpu size={16} className="text-[var(--accent-lime-ink)]" />
              <h3 className="font-display text-sm font-bold">Next.js 16 + TypeScript</h3>
              <p className="text-xs text-[var(--text-muted)]">
                App Router multi-page architecture, Recharts data visualizations, Framer Motion, and Zustand state persistence.
              </p>
            </div>
            <div className="p-4 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] space-y-1.5">
              <Database size={16} className="text-[var(--accent-blue)]" />
              <h3 className="font-display text-sm font-bold">FastAPI + SQLAlchemy</h3>
              <p className="text-xs text-[var(--text-muted)]">
                JWT authentication, GPX/FIT/CSV telemetry parser, scikit-learn readiness estimator, Strava OAuth, and Gemini coach endpoint.
              </p>
            </div>
            <div className="p-4 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] space-y-1.5">
              <Scale size={16} className="text-[var(--accent-orange)]" />
              <h3 className="font-display text-sm font-bold">Honest Boundaries</h3>
              <p className="text-xs text-[var(--text-muted)]">
                No fake GPS maps, no invented testimonials, no clinical claims. Offline demo coaching is explicitly labeled as deterministic rule-based insights.
              </p>
            </div>
          </div>
          <div className="pt-4 flex flex-wrap gap-3">
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#C6FA49] text-[#090D14] font-semibold text-sm hover:brightness-95"
            >
              Open Live Demo
              <ArrowRight size={15} />
            </Link>
            <Link
              href="/scenarios"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[var(--bg-elevated-2)] border border-[var(--border-strong)] text-sm font-semibold"
            >
              Explore 25 Scenarios
            </Link>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
