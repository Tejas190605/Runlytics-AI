"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Check, Copy, Play, ShieldAlert } from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import AppShell from "@/components/AppShell";
import ChartCard from "@/components/charts/ChartCard";
import { PageReveal } from "@/components/motion/MotionPrimitives";
import { computeTrainingMetrics, formatDistance, formatPaceFromSeconds } from "@/lib/analytics";
import {
  ATHLETE_PROFILES,
  SYNTHETIC_ACTIVITIES,
  TRAINING_SCENARIOS,
} from "@/lib/training-scenarios";
import { useStore } from "@/store/useStore";

export default function ScenarioDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { applyScenario, unitSystem } = useStore();
  const [copied, setCopied] = useState(false);

  const scenario = useMemo(
    () => TRAINING_SCENARIOS.find((s) => s.id.toLowerCase() === String(params.id).toLowerCase()) || null,
    [params.id]
  );

  const athlete = scenario
    ? ATHLETE_PROFILES.find((a) => a.id === scenario.athleteId) || ATHLETE_PROFILES[0]
    : ATHLETE_PROFILES[0];

  const athleteRuns = useMemo(
    () => SYNTHETIC_ACTIVITIES.filter((a) => a.athleteId === athlete.id),
    [athlete.id]
  );

  const scenarioMetrics = useMemo(() => {
    if (!scenario) return null;
    return computeTrainingMetrics(athleteRuns, scenario.recommendedRange, {
      anchorEndOffset: scenario.focusEndDayOffset,
      weeklyTargetKm: athlete.weeklyTargetKm,
    });
  }, [scenario, athleteRuns, athlete.weeklyTargetKm]);

  const priorWindowMetrics = useMemo(() => {
    if (!scenario) return null;
    const span = scenario.recommendedRange === "7D" ? 7 : scenario.recommendedRange === "30D" ? 30 : 90;
    const priorAnchor = scenario.focusEndDayOffset + span;
    if (priorAnchor >= 85) return null;
    return computeTrainingMetrics(athleteRuns, scenario.recommendedRange, {
      anchorEndOffset: priorAnchor,
      weeklyTargetKm: athlete.weeklyTargetKm,
    });
  }, [scenario, athleteRuns, athlete.weeklyTargetKm]);

  if (!scenario || !scenarioMetrics) {
    return (
      <AppShell title="Scenario Not Found">
        <div className="surface-card p-10 text-center space-y-4">
          <h2 className="font-display text-xl font-bold">Scenario &ldquo;{params.id}&rdquo; does not exist</h2>
          <Link
            href="/scenarios"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#C6FA49] text-[#090D14] text-sm font-semibold"
          >
            <ArrowLeft size={15} /> Back to 25 Scenarios
          </Link>
        </div>
      </AppShell>
    );
  }

  const related = TRAINING_SCENARIOS.filter((s) => scenario.relatedIds.includes(s.id));

  const handleCopyShareLink = async () => {
    if (typeof window === "undefined") return;
    await navigator.clipboard?.writeText(window.location.href).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <AppShell
      title={`${scenario.id}: ${scenario.title}`}
      subtitle={`${scenario.category} • ${athlete.name} • ${scenario.recommendedRange} reference window`}
    >
      <PageReveal className="space-y-6">
        {/* Top Action Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/scenarios"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          >
            <ArrowLeft size={14} /> All 25 Scenarios
          </Link>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleCopyShareLink}
              className="px-3.5 py-2 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-xs font-semibold inline-flex items-center gap-1.5 hover:border-[var(--border-strong)] cursor-pointer"
            >
              {copied ? <Check size={14} className="text-[var(--accent-lime-ink)]" /> : <Copy size={14} />}
              {copied ? "Link Copied" : "Share Deep Link"}
            </button>

            <button
              type="button"
              onClick={() => {
                applyScenario(scenario.id);
                router.push("/dashboard");
              }}
              className="px-4 py-2 rounded-xl bg-[#C6FA49] text-[#090D14] text-xs font-semibold inline-flex items-center gap-1.5 hover:brightness-95 cursor-pointer"
            >
              <Play size={14} />
              Apply Scenario to Dashboard
            </button>
          </div>
        </div>

        {/* Scenario Brief & Measured Signals */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 surface-card p-6 space-y-4">
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono">
              <span className="px-2.5 py-0.5 rounded-full bg-[var(--accent-lime-soft)] text-[var(--accent-lime-ink)] border border-[var(--border-lime)] font-semibold">
                {scenario.category}
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-[var(--bg-surface)] border border-[var(--border-subtle)]">
                {scenario.difficulty}
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-[var(--bg-surface)] border border-[var(--border-subtle)]">
                Window: {scenario.recommendedRange} (offset {scenario.focusEndDayOffset}d)
              </span>
            </div>

            <h2 className="font-display text-xl font-bold">What this scenario demonstrates</h2>
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{scenario.description}</p>

            <div className="p-4 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] space-y-1.5">
              <span className="text-[11px] font-mono uppercase text-[var(--accent-lime-ink)] block">
                Expected Physiological Signal
              </span>
              <p className="text-sm font-medium text-[var(--text-primary)]">{scenario.expectedSignal}</p>
            </div>

            <div className="space-y-1.5">
              <h3 className="font-display text-sm font-bold">Training Interpretation</h3>
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{scenario.interpretation}</p>
            </div>

            <div className="p-3.5 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] flex items-start gap-2.5 text-xs text-[var(--text-muted)]">
              <ShieldAlert size={15} className="shrink-0 mt-0.5 text-[var(--accent-orange)]" />
              <span>
                <strong className="text-[var(--text-secondary)]">Methodological Limitation:</strong> {scenario.limitation}
              </span>
            </div>
          </div>

          <div className="lg:col-span-5 surface-card p-6 space-y-4">
            <span className="text-[11px] font-mono uppercase tracking-wider text-[var(--text-muted)]">
              Calculated Window Telemetry ({athlete.shortName})
            </span>

            <div className="grid grid-cols-2 gap-3">
              <div className="p-3.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)]">
                <span className="text-[10px] font-mono uppercase text-[var(--text-muted)] block">Distance</span>
                <strong className="font-display text-xl font-bold tabular-nums">
                  {formatDistance(scenarioMetrics.totalKm, unitSystem)}
                </strong>
              </div>
              <div className="p-3.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)]">
                <span className="text-[10px] font-mono uppercase text-[var(--text-muted)] block">Sessions</span>
                <strong className="font-display text-xl font-bold tabular-nums">{scenarioMetrics.sessions}</strong>
              </div>
              <div className="p-3.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)]">
                <span className="text-[10px] font-mono uppercase text-[var(--text-muted)] block">ACWR Ratio</span>
                <strong className="font-display text-xl font-bold tabular-nums text-[var(--accent-lime-ink)]">
                  {scenarioMetrics.acwr.toFixed(2)}
                </strong>
              </div>
              <div className="p-3.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)]">
                <span className="text-[10px] font-mono uppercase text-[var(--text-muted)] block">TSB Balance</span>
                <strong className="font-display text-xl font-bold tabular-nums">
                  {scenarioMetrics.tsb >= 0 ? "+" : ""}
                  {scenarioMetrics.tsb.toFixed(1)}
                </strong>
              </div>
              <div className="p-3.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)]">
                <span className="text-[10px] font-mono uppercase text-[var(--text-muted)] block">Avg Pace</span>
                <strong className="font-display text-lg font-bold tabular-nums">
                  {formatPaceFromSeconds(scenarioMetrics.avgPaceSec, unitSystem)}
                </strong>
              </div>
              <div className="p-3.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)]">
                <span className="text-[10px] font-mono uppercase text-[var(--text-muted)] block">Readiness Proxy</span>
                <strong className="font-display text-xl font-bold tabular-nums">{scenarioMetrics.readiness}/100</strong>
              </div>
            </div>

            {priorWindowMetrics && (
              <div className="p-4 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] space-y-2">
                <span className="text-[11px] font-mono uppercase text-[var(--text-muted)] block">
                  Before vs Scenario Block Comparison
                </span>
                <div className="grid grid-cols-3 gap-2 text-xs font-mono tabular-nums">
                  <div>
                    <span className="text-[10px] text-[var(--text-muted)] block">Metric</span>
                    <span>Volume</span>
                    <span className="block">ACWR</span>
                    <span className="block">TSB</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-[var(--text-muted)] block">Prior Block</span>
                    <span>{priorWindowMetrics.totalKm} km</span>
                    <span className="block">{priorWindowMetrics.acwr.toFixed(2)}</span>
                    <span className="block">
                      {priorWindowMetrics.tsb >= 0 ? "+" : ""}
                      {priorWindowMetrics.tsb.toFixed(1)}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-[var(--accent-lime-ink)] block">Scenario Block</span>
                    <strong>{scenarioMetrics.totalKm} km</strong>
                    <strong className="block">{scenarioMetrics.acwr.toFixed(2)}</strong>
                    <strong className="block">
                      {scenarioMetrics.tsb >= 0 ? "+" : ""}
                      {scenarioMetrics.tsb.toFixed(1)}
                    </strong>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Scenario Kinetics Chart */}
        <ChartCard
          title="Scenario Workload Kinetics (CTL vs ATL)"
          subtitle="Rolling fitness and fatigue trajectories inside this scenario's reference window"
          badge={`${scenario.recommendedRange} window`}
          explanation={scenarioMetrics.acwrExplanation}
          columns={[
            { key: "dateLabel", label: "Date" },
            { key: "dailyKm", label: "Run (km)" },
            { key: "ctl", label: "CTL" },
            { key: "atl", label: "ATL" },
            { key: "tsb", label: "TSB" },
          ]}
          rows={scenarioMetrics.ctlAtlSeries}
        >
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={scenarioMetrics.ctlAtlSeries} margin={{ top: 8, right: 10, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" vertical={false} />
                <XAxis dataKey="dateLabel" stroke="var(--text-muted)" fontSize={11} tickLine={false} minTickGap={16} />
                <YAxis stroke="var(--text-muted)" fontSize={11} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "var(--tooltip-bg)",
                    border: "1px solid var(--border-strong)",
                    borderRadius: "10px",
                    fontSize: "12px",
                  }}
                />
                <Area type="monotone" dataKey="ctl" name="CTL (Fitness)" stroke="#59AEFF" strokeWidth={2} fill="rgba(89,174,255,0.16)" />
                <Area type="monotone" dataKey="atl" name="ATL (Fatigue)" stroke="#FF7547" strokeWidth={2} fill="transparent" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        {/* Supporting Activities & Related Scenarios */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 surface-card p-6 space-y-4">
            <h2 className="font-display text-base font-semibold">
              Supporting Sessions in Window ({scenarioMetrics.inRange.length})
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {scenarioMetrics.inRange.slice(0, 8).map((run) => (
                <Link
                  key={run.id}
                  href={`/activities/${run.id}`}
                  className="p-3.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-semibold truncate">{run.title}</div>
                    <div className="text-[11px] font-mono text-[var(--text-muted)]">
                      {run.dateLabel} • {run.workoutType} • {run.surface}
                    </div>
                  </div>
                  <div className="text-right font-mono text-xs shrink-0">
                    <strong className="block">{formatDistance(run.km, unitSystem)}</strong>
                    <span className="text-[var(--text-muted)]">{run.hr} bpm</span>
                  </div>
                </Link>
              ))}
            </div>
          </div>

          <div className="lg:col-span-4 surface-card p-6 space-y-4">
            <h2 className="font-display text-base font-semibold">Related Scenarios</h2>
            <div className="space-y-3">
              {related.map((rel) => (
                <Link
                  key={rel.id}
                  href={`/scenarios/${rel.id}`}
                  className="block p-3.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] space-y-1"
                >
                  <div className="flex items-center justify-between text-[11px] font-mono text-[var(--accent-lime-ink)]">
                    <span>{rel.id}</span>
                    <ArrowRight size={13} />
                  </div>
                  <div className="text-sm font-semibold">{rel.title}</div>
                  <div className="text-xs text-[var(--text-muted)]">{rel.expectedSignal}</div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </PageReveal>
    </AppShell>
  );
}
