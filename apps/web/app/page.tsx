"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import dynamic from "next/dynamic";
import { motion, useReducedMotion } from "framer-motion";
import {
  Activity,
  ArrowRight,
  BarChart3,
  BrainCircuit,
  FlaskConical,
  Gauge,
  GitCompare,
  Pause,
  Play,
  ShieldCheck,
  Timer,
} from "lucide-react";
import PublicHeader from "@/components/PublicHeader";
import PublicFooter from "@/components/PublicFooter";

const LandingInteractivePreview = dynamic(
  () => import("@/components/LandingInteractivePreview"),
  {
    ssr: false,
    loading: () => (
      <div
        aria-label="Loading interactive telemetry preview"
        className="min-h-[440px] rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] animate-pulse"
      />
    ),
  }
);
import {
  AnimatedNumber,
  ScrollReveal,
  TelemetryPathPulse,
} from "@/components/motion/MotionPrimitives";
import {
  ATHLETE_PROFILES,
  SYNTHETIC_ACTIVITIES,
  TRAINING_SCENARIOS,
} from "@/lib/training-scenarios";
import { useStore } from "@/store/useStore";

const FEATURE_CARDS = [
  {
    title: "Readiness & Load Balance Lab",
    desc: "Translates 7-day acute fatigue, 28-day chronic fitness, ACWR, and TSB into clear non-medical guidance.",
    href: "/readiness",
    icon: Gauge,
    image: "/media/sunrise-trail.webp",
    alt: "Trail runner moving across sunlit rocky terrain at dawn",
  },
  {
    title: "12-Chart Performance Analytics",
    desc: "Interactive Recharts mileage, cumulative distance, pace progression, HR scatter, and 90-day consistency heatmaps.",
    href: "/analytics",
    icon: BarChart3,
    image: "/media/track-sprint.webp",
    alt: "Runners sprinting on a red athletics track oval",
  },
  {
    title: "25 Training Scenario Lab",
    desc: "Inspect and apply 25 structured running microcycles from deload weeks to heat drift and rapid ramp-ups.",
    href: "/scenarios",
    icon: FlaskConical,
    image: "/media/trail-ridge.webp",
    alt: "Endurance athlete running along an elevated mountain ridge trail",
  },
  {
    title: "Race Pacing & Riegel Simulator",
    desc: "Compute Riegel race equivalents, negative/positive split strategies, and km-by-km cumulative pacing.",
    href: "/race-lab",
    icon: Timer,
    image: "/media/road-endurance.webp",
    alt: "Distance runner pacing steadily along an open countryside road",
  },
  {
    title: "Distinct Athlete Comparison",
    desc: "Overlay training volume, pace, and workload mix across distinct synthetic profiles without self-comparison bugs.",
    href: "/compare",
    icon: GitCompare,
    image: "/media/stadium-runners.webp",
    alt: "Overhead view of runners training inside a stadium",
  },
  {
    title: "Deterministic & AI Insight Coach",
    desc: "Grounded Q&A citing exact session metrics and links, backed by Gemini when authenticated or deterministic rules in demo.",
    href: "/coach",
    icon: BrainCircuit,
    image: "/media/running-shoes.webp",
    alt: "Close-up of running shoes on dark asphalt path",
  },
];

export default function LandingPage() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [videoPaused, setVideoPaused] = useState(false);
  const [mountVideo, setMountVideo] = useState(false);
  const prefersReduced = useReducedMotion();
  const userReduced = useStore((s) => s.reducedMotion);
  const disableVideo = prefersReduced || userReduced;

  useEffect(() => {
    if (disableVideo) return;
    const timer = window.setTimeout(() => setMountVideo(true), 1200);
    return () => window.clearTimeout(timer);
  }, [disableVideo]);

  const toggleVideo = () => {
    const nextPaused = !videoPaused;
    setVideoPaused(nextPaused);
    const vid = videoRef.current;
    if (!vid) return;
    if (nextPaused) {
      vid.pause();
    } else {
      vid.play().catch(() => { });
    }
  };

  const featuredScenarios = [
    TRAINING_SCENARIOS[1], // RL-02 Deload
    TRAINING_SCENARIOS[5], // RL-06 Ramp-up
    TRAINING_SCENARIOS[6], // RL-07 Taper
    TRAINING_SCENARIOS[18], // RL-19 90-Day Pace Improvement
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <PublicHeader />

      <main className="flex-1">
        {/* 1. Cinematic Full-Width Hero */}
        <section className="relative min-h-[600px] lg:min-h-[680px] flex items-center overflow-hidden border-b border-[var(--border-subtle)] bg-[#090D14]">
          {/* Background media: static poster fallback + muted looping video */}
          <Image
            src="/media/hero-poster.jpg"
            alt="Endurance athlete running uphill on a scenic road"
            fill
            priority
            sizes="100vw"
            className="object-cover object-center opacity-70"
          />

          {!disableVideo && mountVideo && !videoPaused && (
            <video
              ref={videoRef}
              autoPlay
              muted
              loop
              playsInline
              poster="/media/hero-poster.jpg"
              preload="none"
              aria-hidden="true"
              className="absolute inset-0 w-full h-full object-cover object-center opacity-70"
            >
              <source src="/media/hero-run.mp4" type="video/mp4" />
            </video>
          )}

          {/* High-contrast directional scrim for effortless typography readability */}
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(105deg, rgba(9,13,20,0.92) 0%, rgba(9,13,20,0.68) 52%, rgba(9,13,20,0.40) 100%)",
            }}
          />

          <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-end">
              <motion.div
                initial={false}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                className="lg:col-span-8 space-y-6"
              >
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#131B26]/85 border border-[rgba(198,250,73,0.32)] text-[#C6FA49] font-mono text-[11px] uppercase tracking-wider">
                  <Activity size={13} />
                  Endurance Telemetry & Pacing Intelligence
                </div>

                <h1 className="font-display text-4xl sm:text-5xl lg:text-[64px] font-bold tracking-tight leading-[1.03] text-[#F4F7FA]">
                  Every run tells a story.
                  <br />
                  <span className="text-[#C6FA49]">Make yours count.</span>
                </h1>

                <p className="text-base sm:text-lg text-[#CBD5E1] max-w-2xl leading-relaxed">
                  Runlytics AI transforms training data into clearer insights, smarter workload decisions, and more confident running—open the interactive workspace immediately with zero login required.
                </p>

                <div className="flex flex-wrap items-center gap-3.5 pt-2">
                  <Link
                    href="/dashboard"
                    className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#C6FA49] text-[#090D14] font-semibold text-sm sm:text-base hover:brightness-95 transition-all shadow-lg"
                  >
                    Explore Live Demo
                    <ArrowRight size={17} />
                  </Link>
                  <Link
                    href="/features"
                    className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#131B26]/90 border border-white/20 text-[#F4F7FA] font-semibold text-sm sm:text-base hover:bg-[#192333] transition-colors"
                  >
                    Discover Runlytics
                  </Link>
                  {!disableVideo && (
                    <button
                      type="button"
                      onClick={toggleVideo}
                      aria-label={videoPaused ? "Play background video" : "Pause background video"}
                      className="inline-flex items-center gap-1.5 px-3.5 py-3.5 rounded-xl bg-[#131B26]/80 border border-white/15 text-[#CBD5E1] hover:text-white text-xs font-mono cursor-pointer"
                    >
                      {videoPaused ? <Play size={14} /> : <Pause size={14} />}
                      {videoPaused ? "Play" : "Pause"}
                    </button>
                  )}
                </div>
              </motion.div>

              <motion.div
                initial={false}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.12 }}
                className="lg:col-span-4 bg-[#101722]/90 backdrop-blur-md border border-white/15 rounded-2xl p-5 space-y-3"
              >
                <div className="flex items-center justify-between text-[11px] font-mono uppercase tracking-wider text-[#94A3B8]">
                  <span>Telemetry Curve</span>
                  <span className="text-[#C6FA49]">90-Day Synthetic Suite</span>
                </div>
                <TelemetryPathPulse />
                <p className="text-xs text-[#CBD5E1] leading-relaxed">
                  Explore {SYNTHETIC_ACTIVITIES.length} synthetic runs across {ATHLETE_PROFILES.length} athlete profiles and {TRAINING_SCENARIOS.length} physiological scenarios—or connect your own CSV, GPX, or FIT logs.
                </p>
              </motion.div>
            </div>
          </div>
        </section>

        {/* 2. Animated Dataset Metrics Strip */}
        <section className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center md:text-left">
              <div>
                <div className="font-display text-3xl sm:text-4xl font-bold text-[var(--accent-lime-ink)]">
                  <AnimatedNumber value={SYNTHETIC_ACTIVITIES.length} />
                </div>
                <p className="text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] mt-1">
                  Synthetic Activities (90D)
                </p>
              </div>
              <div>
                <div className="font-display text-3xl sm:text-4xl font-bold text-[var(--text-primary)]">
                  <AnimatedNumber value={ATHLETE_PROFILES.length} />
                </div>
                <p className="text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] mt-1">
                  Fictional Athlete Profiles
                </p>
              </div>
              <div>
                <div className="font-display text-3xl sm:text-4xl font-bold text-[var(--accent-blue)]">
                  <AnimatedNumber value={TRAINING_SCENARIOS.length} />
                </div>
                <p className="text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] mt-1">
                  Training Scenarios (RL-01–25)
                </p>
              </div>
              <div>
                <div className="font-display text-3xl sm:text-4xl font-bold text-[var(--accent-orange)]">
                  <AnimatedNumber value={12} />
                </div>
                <p className="text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] mt-1">
                  Interactive Analytics Charts
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 3. Live Interactive Preview */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
          <ScrollReveal>
            <LandingInteractivePreview />
          </ScrollReveal>
        </section>

        {/* 4. Visual Feature Showcase */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2 max-w-2xl">
              <span className="text-[11px] font-mono font-semibold uppercase tracking-wider text-[var(--accent-blue)]">
                Dedicated Analytical Workspaces
              </span>
              <h2 className="font-display text-2xl sm:text-4xl font-bold tracking-tight">
                Structured around how runners actually analyze training
              </h2>
            </div>
            <Link
              href="/features"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--accent-lime-ink)] hover:underline"
            >
              Explore all capabilities
              <ArrowRight size={15} />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURE_CARDS.map((feat, idx) => {
              const Icon = feat.icon;
              return (
                <ScrollReveal key={feat.href} delay={idx * 0.04}>
                  <Link
                    href={feat.href}
                    className="group surface-card overflow-hidden h-full flex flex-col hover:border-[var(--border-strong)] transition-colors"
                  >
                    <div className="relative h-44 w-full overflow-hidden bg-[var(--bg-surface)]">
                      <Image
                        src={feat.image}
                        alt={feat.alt}
                        fill
                        sizes="(max-width: 768px) 100vw, 33vw"
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#090D14]/85 via-[#090D14]/25 to-transparent" />
                      <span className="absolute bottom-3 left-4 w-9 h-9 rounded-xl bg-[#131B26]/90 border border-white/15 text-[#C6FA49] inline-flex items-center justify-center">
                        <Icon size={18} />
                      </span>
                    </div>
                    <div className="p-5 flex-1 flex flex-col justify-between gap-3">
                      <div>
                        <h3 className="font-display text-lg font-bold text-[var(--text-primary)]">
                          {feat.title}
                        </h3>
                        <p className="text-sm text-[var(--text-secondary)] mt-1.5 leading-relaxed">
                          {feat.desc}
                        </p>
                      </div>
                      <span className="text-xs font-semibold text-[var(--accent-lime-ink)] inline-flex items-center gap-1 pt-1">
                        Open workspace
                        <ArrowRight size={13} className="transition-transform group-hover:translate-x-1" />
                      </span>
                    </div>
                  </Link>
                </ScrollReveal>
              );
            })}
          </div>
        </section>

        {/* 5. Featured Training Scenarios & Race Lab Spotlight */}
        <section className="border-y border-[var(--border-subtle)] bg-[var(--bg-surface)] py-16 sm:py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div className="space-y-2 max-w-2xl">
                <span className="text-[11px] font-mono font-semibold uppercase tracking-wider text-[var(--accent-orange)]">
                  Scenario Laboratory
                </span>
                <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
                  25 curated endurance microcycles ready to inspect
                </h2>
                <p className="text-sm text-[var(--text-secondary)]">
                  Apply any scenario to switch athlete, training window, and analytical focus automatically.
                </p>
              </div>
              <Link
                href="/scenarios"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-strong)] text-sm font-semibold hover:border-[var(--accent-lime)] transition-colors"
              >
                Browse All 25 Scenarios
                <ArrowRight size={15} />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {featuredScenarios.map((sc) => (
                <Link
                  key={sc.id}
                  href={`/scenarios/${sc.id}`}
                  className="surface-card p-5 flex flex-col justify-between gap-4 hover:border-[var(--border-strong)] transition-colors"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-[11px] font-mono">
                      <span className="text-[var(--accent-lime-ink)] font-semibold">{sc.id}</span>
                      <span className="text-[var(--text-muted)]">{sc.recommendedRange}</span>
                    </div>
                    <h3 className="font-display text-base font-bold">{sc.title}</h3>
                    <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{sc.description}</p>
                  </div>
                  <div className="pt-3 border-t border-[var(--border-subtle)] text-[11px] text-[var(--text-muted)]">
                    <strong className="text-[var(--text-primary)]">Signal:</strong> {sc.expectedSignal}
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* 6. Personal Motivation & Transparent Data Disclosure */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            <div className="lg:col-span-7 surface-card p-6 sm:p-8 space-y-4">
              <span className="text-[11px] font-mono font-semibold uppercase tracking-wider text-[var(--accent-lime-ink)]">
                Why I Built Runlytics AI
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
                Understanding endurance training beyond raw pace and distance
              </h2>
              <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
                Runlytics AI was inspired by my interest in endurance running and my desire to understand training beyond basic pace and weekly distance. Raw splits rarely tell you whether fatigue is compounding faster than fitness, why a humid loop felt harder at the same pace, or how a planned deload restores freshness.
              </p>
              <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
                I designed and built this platform to pair transparent sports-science workload models with clean, responsive software engineering—making complex concepts like ACWR, TSB, and Riegel pacing intuitive for everyday runners.
              </p>
              <div className="pt-2 flex flex-wrap gap-3">
                <Link
                  href="/about"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--accent-lime-ink)] hover:underline"
                >
                  Read Methodology & Story
                  <ArrowRight size={14} />
                </Link>
                <Link
                  href="/race-lab"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--accent-blue)] hover:underline"
                >
                  Try Race Pacing Simulator
                  <ArrowRight size={14} />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5 surface-card p-6 sm:p-8 flex flex-col justify-between gap-5">
              <div className="space-y-3">
                <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[var(--accent-blue)]">
                  <ShieldCheck size={16} />
                  Transparent Data Disclosure
                </div>
                <h3 className="font-display text-xl font-bold">
                  Honest synthetic telemetry & non-medical scope
                </h3>
                <ul className="space-y-2.5 text-sm text-[var(--text-secondary)] leading-relaxed">
                  <li>• Public demo sessions come from a deterministic 90-day synthetic dataset across three fictional runners—not real user or Strava accounts.</li>
                  <li>• Readiness, ACWR, and TSB are training-load proxies for educational exploration, never clinical or medical advice.</li>
                  <li>• When connected to the FastAPI backend, authenticated users can import real GPX, FIT, or CSV files and track personal goals.</li>
                </ul>
              </div>

              <Link
                href="/dashboard"
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#C6FA49] text-[#090D14] font-semibold text-sm hover:brightness-95 transition-all"
              >
                Launch Interactive Demo
                <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
