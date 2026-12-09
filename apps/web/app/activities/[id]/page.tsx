"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Clock,
  Flame,
  HeartPulse,
  Mountain,
  Route,
  Timer,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import AppShell from "@/components/AppShell";
import ChartCard from "@/components/charts/ChartCard";
import { PageReveal } from "@/components/motion/MotionPrimitives";
import { useActiveTelemetry } from "@/hooks/useActiveTelemetry";
import { formatDistance, formatDuration, formatPaceFromSeconds } from "@/lib/analytics";
import { ATHLETE_PROFILES, TRAINING_SCENARIOS } from "@/lib/training-scenarios";

export default function ActivityDetailPage() {
  const params = useParams<{ id: string }>();
  const { allActivities, unitSystem } = useActiveTelemetry();

  const activity = useMemo(
    () => allActivities.find((a) => a.id === params.id) || null,
    [allActivities, params.id]
  );

  const sameAthleteRuns = useMemo(() => {
    if (!activity) return [];
    return allActivities
      .filter((a) => a.athleteId === activity.athleteId)
      .sort((a, b) => a.dayOffset - b.dayOffset);
  }, [allActivities, activity]);

  const currentIdx = activity ? sameAthleteRuns.findIndex((a) => a.id === activity.id) : -1;
  const newerRun = currentIdx > 0 ? sameAthleteRuns[currentIdx - 1] : null;
  const olderRun =
    currentIdx >= 0 && currentIdx < sameAthleteRuns.length - 1 ? sameAthleteRuns[currentIdx + 1] : null;

  const owner = activity ? ATHLETE_PROFILES.find((p) => p.id === activity.athleteId) : null;
  const linkedScenario = activity
    ? TRAINING_SCENARIOS.find((s) => s.id === activity.scenarioId)
    : null;

  const peerBenchmark = useMemo(() => {
    if (!activity) return [];
    const sameType = sameAthleteRuns.filter((r) => r.workoutType === activity.workoutType);
    const avgKm =
      sameType.length > 0 ? Math.round((sameType.reduce((s, r) => s + r.km, 0) / sameType.length) * 10) / 10 : activity.km;
    const avgHr =
      sameType.length > 0 ? Math.round(sameType.reduce((s, r) => s + r.hr, 0) / sameType.length) : activity.hr;
    const avgLoad =
      sameType.length > 0
        ? Math.round((sameType.reduce((s, r) => s + r.loadTss, 0) / sameType.length) * 10) / 10
        : activity.loadTss;

    return [
      { metric: "Distance (km)", thisSession: activity.km, typeAverage: avgKm },
      { metric: "Load (TSS)", thisSession: activity.loadTss, typeAverage: avgLoad },
      { metric: "Avg HR (bpm)", thisSession: activity.hr, typeAverage: avgHr },
    ];
  }, [activity, sameAthleteRuns]);

  if (!activity) {
    return (
      <AppShell title="Activity Not Found">
        <div className="surface-card p-10 text-center space-y-4">
          <h2 className="font-display text-xl font-bold">Session &ldquo;{params.id}&rdquo; was not found</h2>
          <p className="text-sm text-[var(--text-secondary)]">
            Return to Activity Explorer to browse all recorded sessions.
          </p>
          <Link
            href="/activities"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#C6FA49] text-[#090D14] text-sm font-semibold"
          >
            <ArrowLeft size={15} /> Back to Activities
          </Link>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell
      title={activity.title}
      subtitle={`${owner?.name || ""} • ${activity.dateLabel} (${activity.isoDate}) • ${activity.workoutType} on ${activity.surface}`}
    >
      <PageReveal className="space-y-6">
        {/* Top Breadcrumb + Prev/Next */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/activities"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          >
            <ArrowLeft size={14} /> Back to Activity Explorer
          </Link>

          <div className="flex items-center gap-2">
            {olderRun && (
              <Link
                href={`/activities/${olderRun.id}`}
                className="px-3 py-1.5 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-xs font-medium inline-flex items-center gap-1.5 hover:border-[var(--border-strong)]"
              >
                <ArrowLeft size={13} /> Previous ({olderRun.dateLabel})
              </Link>
            )}
            {newerRun && (
              <Link
                href={`/activities/${newerRun.id}`}
                className="px-3 py-1.5 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-xs font-medium inline-flex items-center gap-1.5 hover:border-[var(--border-strong)]"
              >
                Next ({newerRun.dateLabel}) <ArrowRight size={13} />
              </Link>
            )}
          </div>
        </div>

        {/* Summary KPI Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          <div className="surface-card p-4 space-y-1">
            <span className="text-[10px] font-mono uppercase text-[var(--text-muted)] inline-flex items-center gap-1">
              <Route size={12} /> Distance
            </span>
            <div className="font-display text-2xl font-bold tabular-nums">
              {formatDistance(activity.km, unitSystem)}
            </div>
          </div>
          <div className="surface-card p-4 space-y-1">
            <span className="text-[10px] font-mono uppercase text-[var(--text-muted)] inline-flex items-center gap-1">
              <Clock size={12} /> Duration
            </span>
            <div className="font-display text-2xl font-bold tabular-nums">{formatDuration(activity.minutes)}</div>
          </div>
          <div className="surface-card p-4 space-y-1">
            <span className="text-[10px] font-mono uppercase text-[var(--text-muted)] inline-flex items-center gap-1">
              <Timer size={12} /> Avg Pace
            </span>
            <div className="font-display text-2xl font-bold tabular-nums">
              {formatPaceFromSeconds(activity.paceSecPerKm, unitSystem)}
            </div>
          </div>
          <div className="surface-card p-4 space-y-1">
            <span className="text-[10px] font-mono uppercase text-[var(--text-muted)] inline-flex items-center gap-1">
              <HeartPulse size={12} /> Heart Rate
            </span>
            <div className="font-display text-2xl font-bold tabular-nums">{activity.hr} bpm</div>
          </div>
          <div className="surface-card p-4 space-y-1">
            <span className="text-[10px] font-mono uppercase text-[var(--text-muted)] inline-flex items-center gap-1">
              <Mountain size={12} /> Elevation
            </span>
            <div className="font-display text-2xl font-bold tabular-nums">+{activity.elevationM} m</div>
          </div>
          <div className="surface-card p-4 space-y-1">
            <span className="text-[10px] font-mono uppercase text-[var(--text-muted)] inline-flex items-center gap-1">
              <Flame size={12} /> Training Load
            </span>
            <div className="font-display text-2xl font-bold tabular-nums">{activity.loadTss} TSS</div>
          </div>
        </div>

        {/* Comparison Chart + Contextual Interpretation */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7">
            <ChartCard
              title={`Session vs ${activity.workoutType} Baseline`}
              subtitle={`Compares this run against ${owner?.shortName}'s 90-day ${activity.workoutType} average`}
              badge={activity.surface}
              explanation="Comparing an individual workout against the athlete's own baseline for the same workout type highlights whether volume, heart rate, or strain stood out."
              columns={[
                { key: "metric", label: "Metric" },
                { key: "thisSession", label: "This Session" },
                { key: "typeAverage", label: `${activity.workoutType} Avg` },
              ]}
              rows={peerBenchmark}
            >
              <div className="h-60 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={peerBenchmark} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" vertical={false} />
                    <XAxis dataKey="metric" stroke="var(--text-muted)" fontSize={11} tickLine={false} />
                    <YAxis stroke="var(--text-muted)" fontSize={11} tickLine={false} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "var(--tooltip-bg)",
                        border: "1px solid var(--border-strong)",
                        borderRadius: "10px",
                        fontSize: "12px",
                      }}
                    />
                    <Bar dataKey="thisSession" name="This Session" fill="#C6FA49" radius={[6, 6, 0, 0]} />
                    <Bar dataKey="typeAverage" name={`${activity.workoutType} Avg`} fill="#59AEFF" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </ChartCard>
          </div>

          <div className="lg:col-span-5 space-y-5">
            <div className="surface-card p-6 space-y-3">
              <span className="text-[11px] font-mono uppercase tracking-wider text-[var(--accent-lime-ink)]">
                Contextual Interpretation
              </span>
              <h2 className="font-display text-lg font-bold">Session Breakdown</h2>
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{activity.notes}</p>
              {linkedScenario && (
                <div className="pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between gap-2">
                  <div className="text-xs text-[var(--text-muted)]">
                    Linked Scenario:{" "}
                    <strong className="text-[var(--text-primary)]">
                      {linkedScenario.id} — {linkedScenario.title}
                    </strong>
                  </div>
                  <Link
                    href={`/scenarios/${linkedScenario.id}`}
                    className="text-xs font-semibold text-[var(--accent-lime-ink)] hover:underline shrink-0"
                  >
                    Inspect
                  </Link>
                </div>
              )}
            </div>

            <div className="surface-card p-6 space-y-2">
              <span className="text-[11px] font-mono uppercase tracking-wider text-[var(--text-muted)]">
                Telemetry Scope Disclosure
              </span>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                This synthetic summary activity stores distance, duration, average pace, average heart rate, elevation gain, and surface metadata. Point-level GPS coordinates, cadence streams, and kilometer splits are intentionally omitted here rather than fabricated; upload a real GPX or FIT file in Settings to parse track coordinates.
              </p>
            </div>
          </div>
        </div>
      </PageReveal>
    </AppShell>
  );
}
