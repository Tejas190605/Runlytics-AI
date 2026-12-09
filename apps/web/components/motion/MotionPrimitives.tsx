"use client";

import React, { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { useStore } from "@/store/useStore";

export function PageReveal({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function ScrollReveal({
  children,
  delay = 0,
  className = "",
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.35, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function AnimatedNumber({
  value,
  decimals = 0,
  suffix = "",
  prefix = "",
}: {
  value: number;
  decimals?: number;
  suffix?: string;
  prefix?: string;
}) {
  const prefersReduced = useReducedMotion();
  const userReduced = useStore((s) => s.reducedMotion);
  const [display, setDisplay] = useState(value);

  useEffect(() => {
    if (prefersReduced || userReduced) {
      return;
    }
    const startVal = display;
    const diff = value - startVal;
    if (Math.abs(diff) < 0.001) return;

    const duration = 380;
    const startTime = performance.now();
    let raf = 0;

    const tick = (now: number) => {
      const t = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplay(startVal + diff * eased);
      if (t < 1) {
        raf = requestAnimationFrame(tick);
      } else {
        setDisplay(value);
      }
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, prefersReduced, userReduced]);

  const shown = prefersReduced || userReduced ? value : display;

  return (
    <span className="tabular-nums">
      {prefix}
      {shown.toFixed(decimals)}
      {suffix}
    </span>
  );
}

export function ReadinessRing({
  score,
  band,
  size = 156,
}: {
  score: number;
  band: "Primed" | "Balanced" | "Fatigued";
  size?: number;
}) {
  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, score));
  const strokeDashoffset = circumference - (circumference * clamped) / 100;

  const strokeColor =
    band === "Primed"
      ? "var(--accent-lime)"
      : band === "Balanced"
      ? "var(--accent-blue)"
      : "var(--accent-orange)";

  return (
    <div
      className="relative inline-flex items-center justify-center shrink-0"
      style={{ width: size, height: size }}
      role="img"
      aria-label={`Readiness proxy score ${clamped} out of 100, status ${band}`}
    >
      <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
        <circle
          cx="50"
          cy="50"
          r={radius}
          stroke="var(--border-subtle)"
          strokeWidth="7"
          fill="transparent"
        />
        <motion.circle
          cx="50"
          cy="50"
          r={radius}
          stroke={strokeColor}
          strokeWidth="7.5"
          fill="transparent"
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="font-display text-3xl sm:text-4xl font-bold tracking-tight tabular-nums text-[var(--text-primary)]">
          {Math.round(clamped)}
        </span>
        <span
          className="mt-0.5 text-[11px] font-mono font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full"
          style={{
            color: strokeColor,
            backgroundColor:
              band === "Primed"
                ? "var(--accent-lime-soft)"
                : band === "Balanced"
                ? "var(--accent-blue-soft)"
                : "var(--accent-orange-soft)",
          }}
        >
          {band}
        </span>
      </div>
    </div>
  );
}

export function TelemetryPathPulse({ className = "" }: { className?: string }) {
  const prefersReduced = useReducedMotion();
  const userReduced = useStore((s) => s.reducedMotion);
  const noAnim = prefersReduced || userReduced;

  return (
    <svg
      viewBox="0 0 360 90"
      fill="none"
      className={`w-full h-auto ${className}`}
      aria-hidden="true"
    >
      <path
        d="M8 68 C 46 68, 56 26, 98 34 C 138 42, 150 64, 188 46 C 224 28, 248 16, 286 30 C 314 40, 334 20, 352 14"
        stroke="var(--border-strong)"
        strokeWidth="2"
        strokeDasharray="4 4"
      />
      <motion.path
        d="M8 68 C 46 68, 56 26, 98 34 C 138 42, 150 64, 188 46 C 224 28, 248 16, 286 30 C 314 40, 334 20, 352 14"
        stroke="var(--accent-lime)"
        strokeWidth="2.5"
        strokeLinecap="round"
        initial={noAnim ? { pathLength: 1 } : { pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={noAnim ? { duration: 0 } : { duration: 1.6, ease: [0.22, 1, 0.36, 1] }}
      />
      <circle cx="98" cy="34" r="3.5" fill="var(--accent-blue)" />
      <circle cx="188" cy="46" r="3.5" fill="var(--accent-orange)" />
      <circle cx="286" cy="30" r="3.5" fill="var(--accent-lime)" />
    </svg>
  );
}

export function SkeletonBlock({ className = "h-24 w-full" }: { className?: string }) {
  return (
    <div
      className={`animate-pulse rounded-xl bg-[var(--bg-elevated-2)] border border-[var(--border-subtle)] ${className}`}
      aria-hidden="true"
    />
  );
}
