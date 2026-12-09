"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Gauge, TrendingUp } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ATHLETE_PROFILES, RangeKey, SYNTHETIC_ACTIVITIES } from "@/lib/training-scenarios";
import { computeTrainingMetrics } from "@/lib/analytics";
import { ReadinessRing } from "./motion/MotionPrimitives";

export default function LandingInteractivePreview() {
  const [previewAthleteId, setPreviewAthleteId] = useState(ATHLETE_PROFILES[0].id);
  const [previewRange, setPreviewRange] = useState<Exclude<RangeKey, "CUSTOM">>("30D");

  const athlete = ATHLETE_PROFILES.find((a) => a.id === previewAthleteId) || ATHLETE_PROFILES[0];
  const runs = useMemo(
    () => SYNTHETIC_ACTIVITIES.filter((a) => a.athleteId === athlete.id),
    [athlete.id]
  );
  const metrics = useMemo(
    () =>
      computeTrainingMetrics(runs, previewRange, {
        weeklyTargetKm: athlete.weeklyTargetKm,
      }),
    [runs, previewRange, athlete.weeklyTargetKm]
  );

  return (
    <div className="surface-card p-5 sm:p-8 shadow-2xl">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[var(--border-subtle)]">
        <div>
          <span className="text-[11px] font-mono font-semibold uppercase tracking-wider text-[var(--accent-lime-ink)]">
            Interactive Telemetry Preview
          </span>
          <h2 className="font-display text-xl sm:text-2xl font-bold mt-1">
            Switch athletes or windows — every metric recalculates live
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] p-1">
            {ATHLETE_PROFILES.map((a) => {
              const active = a.id === athlete.id;
              return (
                <button
                  key={a.id}
                  type="button"
                  onClick={() => setPreviewAthleteId(a.id)}
                  aria-pressed={active}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    active
                      ? "bg-[var(--bg-elevated-2)] text-[var(--text-primary)] border border-[var(--border-strong)]"
                      : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  {a.shortName.split(" ")[0]}
                </button>
              );
            })}
          </div>

          <div className="inline-flex rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] p-1">
            {(["7D", "30D", "90D"] as Exclude<RangeKey, "CUSTOM">[]).map((r) => {
              const active = r === previewRange;
              return (
                <button
                  key={r}
                  type="button"
                  onClick={() => setPreviewRange(r)}
                  aria-pressed={active}
                  className={`px-2.5 py-1.5 rounded-lg font-mono text-xs font-semibold transition-colors cursor-pointer ${
                    active
                      ? "bg-[#C6FA49] text-[#090D14]"
                      : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  {r}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-6 items-center">
        <div className="lg:col-span-4 flex flex-col items-center text-center p-5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)]">
          <div className="flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] mb-3">
            <Gauge size={14} className="text-[var(--accent-lime-ink)]" />
            Readiness Proxy
          </div>
          <ReadinessRing score={metrics.readiness} band={metrics.readinessBand} size={144} />
          <p className="text-xs text-[var(--text-muted)] mt-3 max-w-xs">{metrics.acwrExplanation}</p>
          <div className="grid grid-cols-3 gap-2 w-full mt-4 pt-4 border-t border-[var(--border-subtle)] text-center">
            <div>
              <span className="text-[10px] font-mono uppercase text-[var(--text-muted)] block">ACWR</span>
              <strong className="font-mono text-sm tabular-nums">{metrics.acwr.toFixed(2)}</strong>
            </div>
            <div>
              <span className="text-[10px] font-mono uppercase text-[var(--text-muted)] block">TSB Form</span>
              <strong className="font-mono text-sm tabular-nums">
                {metrics.tsb >= 0 ? "+" : ""}
                {metrics.tsb.toFixed(1)}
              </strong>
            </div>
            <div>
              <span className="text-[10px] font-mono uppercase text-[var(--text-muted)] block">Avg Pace</span>
              <strong className="font-mono text-sm tabular-nums">{metrics.avgPaceText.replace(" /km", "")}</strong>
            </div>
          </div>
        </div>

        <div className="lg:col-span-8 space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)]">
              <span className="text-[10px] font-mono uppercase text-[var(--text-muted)] block">Distance</span>
              <strong className="font-display text-xl font-bold tabular-nums">{metrics.totalKm} km</strong>
            </div>
            <div className="p-3.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)]">
              <span className="text-[10px] font-mono uppercase text-[var(--text-muted)] block">Sessions</span>
              <strong className="font-display text-xl font-bold tabular-nums">{metrics.sessions} runs</strong>
            </div>
            <div className="p-3.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)]">
              <span className="text-[10px] font-mono uppercase text-[var(--text-muted)] block">Avg HR</span>
              <strong className="font-display text-xl font-bold tabular-nums">{metrics.avgHr} bpm</strong>
            </div>
            <div className="p-3.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)]">
              <span className="text-[10px] font-mono uppercase text-[var(--text-muted)] block">7D Acute</span>
              <strong className="font-display text-xl font-bold tabular-nums">{metrics.acuteLoad7d} TSS</strong>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)]">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-medium text-[var(--text-secondary)] inline-flex items-center gap-1.5">
                <TrendingUp size={14} className="text-[var(--accent-blue)]" />
                {athlete.shortName} — Volume Distribution ({previewRange})
              </span>
              <span className="text-[11px] font-mono text-[var(--text-muted)]">{athlete.focus}</span>
            </div>
            <div className="h-48 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={metrics.weeklyBuckets} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" vertical={false} />
                  <XAxis dataKey="label" stroke="var(--text-muted)" fontSize={11} tickLine={false} axisLine={false} />
                  <YAxis stroke="var(--text-muted)" fontSize={11} tickLine={false} axisLine={false} unit=" km" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "var(--tooltip-bg)",
                      border: "1px solid var(--border-strong)",
                      borderRadius: "10px",
                      fontSize: "12px",
                    }}
                    formatter={(val) => [`${val} km`, "Distance"]}
                  />
                  <Bar dataKey="km" fill="#59AEFF" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <p className="text-xs text-[var(--text-muted)]">
              Synthetic demonstration dataset — open the full workspace to inspect all 12 charts, 25 scenarios, and Race Lab.
            </p>
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--accent-lime-ink)] hover:underline"
            >
              Open Full Interactive Workspace
              <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
