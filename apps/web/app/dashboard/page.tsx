"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import {
  Activity,
  ArrowRight,
  Clock,
  FlaskConical,
  Gauge,
  Route,
  Target,
  Timer,
  TrendingUp,
} from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import AppShell from "@/components/AppShell";
import MetricCard from "@/components/MetricCard";
import ChartCard from "@/components/charts/ChartCard";
import { PageReveal, ReadinessRing } from "@/components/motion/MotionPrimitives";
import { useActiveTelemetry } from "@/hooks/useActiveTelemetry";
import { formatDistance, formatDuration, formatPaceFromSeconds } from "@/lib/analytics";
import { useStore } from "@/store/useStore";

export default function DashboardPage() {
  const { athlete, metrics, unitSystem } = useActiveTelemetry();
  const { demoGoals, backendGoals, isAuthenticated, tourDismissed, openTour } = useStore();

  useEffect(() => {
    if (!tourDismissed) {
      const timer = setTimeout(() => {
        openTour();
      }, 650);
      return () => clearTimeout(timer);
    }
  }, [tourDismissed, openTour]);

  const activeGoals = isAuthenticated && backendGoals.length > 0
    ? backendGoals.map((g) => ({
        id: g.id,
        title: g.title,
        completed: g.current_value >= g.target_value,
        progress_percent: g.target_value > 0 ? Math.min(100, (g.current_value / g.target_value) * 100) : 0,
      }))
    : demoGoals;

  const distDeltaStr =
    metrics.delta.hasComparison && metrics.delta.distanceDeltaPct !== null
      ? `${metrics.delta.distanceDeltaPct >= 0 ? "+" : ""}${metrics.delta.distanceDeltaPct}% vs prior`
      : null;

  const paceDeltaStr =
    metrics.delta.hasComparison && metrics.delta.paceDeltaSec !== null
      ? `${metrics.delta.paceDeltaSec <= 0 ? "" : "+"}${metrics.delta.paceDeltaSec}s/km`
      : null;

  return (
    <AppShell
      title={`Training Overview — ${athlete.shortName}`}
      subtitle={`${athlete.focus} • ${metrics.range} window • Synthetic demonstration dataset`}
    >
      <PageReveal className="space-y-6">
        {/* Executive Top Band: Readiness Ring + 5 Core KPIs (<= 6 above the fold) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <div className="lg:col-span-4 surface-card p-6 flex flex-col justify-between gap-4">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-mono font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                Readiness Proxy
              </span>
              <Link
                href="/readiness"
                className="text-xs font-medium text-[var(--accent-lime-ink)] hover:underline inline-flex items-center gap-1"
              >
                Readiness Lab <ArrowRight size={13} />
              </Link>
            </div>

            <div className="flex items-center gap-5">
              <ReadinessRing score={metrics.readiness} band={metrics.readinessBand} size={132} />
              <div className="space-y-2 min-w-0">
                <div className="text-sm font-semibold text-[var(--text-primary)]">{metrics.acwrLabel}</div>
                <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{metrics.acwrExplanation}</p>
                <p className="text-[10px] text-[var(--text-muted)]">
                  Training load proxy only — non-medical indicator.
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
            <MetricCard
              label={`Distance (${metrics.range})`}
              value={formatDistance(metrics.totalKm, unitSystem)}
              subtext={`${metrics.sessions} sessions • +${metrics.totalElevationM} m elev`}
              delta={distDeltaStr}
              deltaPositive={
                metrics.delta.distanceDeltaPct !== null ? metrics.delta.distanceDeltaPct >= 0 : null
              }
              icon={<Route size={17} />}
              accent="lime"
              href="/analytics"
            />
            <MetricCard
              label="Training Time"
              value={formatDuration(metrics.totalMin)}
              subtext={`Avg ${Math.round(metrics.totalMin / Math.max(1, metrics.sessions))}m per session`}
              delta={
                metrics.delta.hasComparison && metrics.delta.sessionsDelta !== null
                  ? `${metrics.delta.sessionsDelta >= 0 ? "+" : ""}${metrics.delta.sessionsDelta} runs`
                  : null
              }
              deltaPositive={
                metrics.delta.sessionsDelta !== null ? metrics.delta.sessionsDelta >= 0 : null
              }
              icon={<Clock size={17} />}
              accent="blue"
              href="/activities"
            />
            <MetricCard
              label="Average Pace"
              value={formatPaceFromSeconds(metrics.avgPaceSec, unitSystem)}
              subtext={`Avg HR ${metrics.avgHr} bpm`}
              delta={paceDeltaStr}
              deltaPositive={metrics.delta.paceDeltaSec !== null ? metrics.delta.paceDeltaSec <= 0 : null}
              icon={<Timer size={17} />}
              accent="ai"
              href="/race-lab"
            />
            <MetricCard
              label="Workload Ratio (ACWR)"
              value={metrics.acwr.toFixed(2)}
              subtext={`7D ${metrics.acuteLoad7d} vs 28D ${metrics.chronicLoad28d} TSS`}
              delta={metrics.acwr > 1.3 ? "Elevated" : metrics.acwr < 0.8 ? "Deload" : "Balanced"}
              deltaPositive={metrics.acwr >= 0.8 && metrics.acwr <= 1.3}
              icon={<Gauge size={17} />}
              accent={metrics.acwr > 1.3 ? "orange" : "lime"}
              href="/readiness"
            />
            <MetricCard
              label="Form Balance (TSB)"
              value={`${metrics.tsb >= 0 ? "+" : ""}${metrics.tsb.toFixed(1)}`}
              subtext={`CTL ${metrics.ctl.toFixed(1)} • ATL ${metrics.atl.toFixed(1)}`}
              delta={metrics.tsb >= 0 ? "Fresh" : "Loaded"}
              deltaPositive={metrics.tsb >= 0}
              icon={<TrendingUp size={17} />}
              accent={metrics.tsb >= 0 ? "lime" : "orange"}
              href="/scenarios"
            />
            <MetricCard
              label="Logged Sessions"
              value={`${metrics.sessions}`}
              subtext={`Target ${athlete.weeklyTargetKm} km/wk`}
              icon={<Activity size={17} />}
              accent="blue"
              href="/activities"
            />
          </div>
        </div>

        {/* Charts Row: Weekly Mileage + CTL/ATL/TSB */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <ChartCard
            title="Volume Distribution"
            subtitle={`${athlete.shortName} • ${metrics.range} buckets`}
            badge={`${metrics.totalKm} km total`}
            explanation={`Shows how running volume was distributed across ${metrics.range}. Comparing bucket peaks helps spot rapid mileage spikes versus steady aerobic progression.`}
            columns={[
              { key: "label", label: "Bucket" },
              { key: "km", label: "Distance (km)" },
              { key: "loadTss", label: "Load (TSS)" },
              { key: "sessions", label: "Runs" },
            ]}
            rows={metrics.weeklyBuckets.map((b) => ({
              label: b.label,
              km: b.km,
              loadTss: b.loadTss,
              sessions: b.sessions,
            }))}
            exportFilename={`runlytics-volume-${athlete.id}-${metrics.range}`}
          >
            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={metrics.weeklyBuckets} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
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
                  <Bar dataKey="km" fill="#C6FA49" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>

          <ChartCard
            title="Fitness (CTL) vs Fatigue (ATL)"
            subtitle="Rolling 28-day chronic fitness and 7-day acute fatigue"
            badge={`TSB ${metrics.tsb >= 0 ? "+" : ""}${metrics.tsb.toFixed(1)}`}
            explanation={metrics.tsbExplanation}
            columns={[
              { key: "dateLabel", label: "Date" },
              { key: "ctl", label: "CTL (Fitness)" },
              { key: "atl", label: "ATL (Fatigue)" },
              { key: "tsb", label: "TSB (Form)" },
            ]}
            rows={metrics.ctlAtlSeries.slice(-14).map((d) => ({
              dateLabel: d.dateLabel,
              ctl: d.ctl,
              atl: d.atl,
              tsb: d.tsb,
            }))}
            exportFilename={`runlytics-workload-${athlete.id}-${metrics.range}`}
          >
            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={metrics.ctlAtlSeries} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                  <defs>
                    <linearGradient id="ctlGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#59AEFF" stopOpacity={0.25} />
                      <stop offset="95%" stopColor="#59AEFF" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" vertical={false} />
                  <XAxis
                    dataKey="dateLabel"
                    stroke="var(--text-muted)"
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                    minTickGap={20}
                  />
                  <YAxis stroke="var(--text-muted)" fontSize={11} tickLine={false} axisLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "var(--tooltip-bg)",
                      border: "1px solid var(--border-strong)",
                      borderRadius: "10px",
                      fontSize: "12px",
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="ctl"
                    name="CTL (Fitness)"
                    stroke="#59AEFF"
                    strokeWidth={2}
                    fill="url(#ctlGrad)"
                  />
                  <Area
                    type="monotone"
                    dataKey="atl"
                    name="ATL (Fatigue)"
                    stroke="#FF7547"
                    strokeWidth={2}
                    fill="transparent"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>
        </div>

        {/* Bottom Split: Recent Runs + Contextual Insights + Goal Progress */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Recent Activities */}
          <section className="lg:col-span-5 surface-card p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-semibold">Recent Sessions</h2>
              <Link href="/activities" className="text-xs font-medium text-[var(--accent-lime-ink)] hover:underline">
                View all ({metrics.inRange.length})
              </Link>
            </div>

            <div className="space-y-2.5">
              {metrics.inRange.slice(0, 5).map((run) => (
                <Link
                  key={run.id}
                  href={`/activities/${run.id}`}
                  className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] transition-colors"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-[var(--text-primary)] truncate">{run.title}</div>
                    <div className="text-[11px] font-mono text-[var(--text-muted)]">
                      {run.dateLabel} • {run.workoutType} • {run.surface}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-sm font-mono font-semibold tabular-nums text-[var(--text-primary)]">
                      {formatDistance(run.km, unitSystem)}
                    </div>
                    <div className="text-[11px] font-mono tabular-nums text-[var(--text-muted)]">
                      {formatPaceFromSeconds(run.paceSecPerKm, unitSystem)}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </section>

          {/* Contextual Insights */}
          <section className="lg:col-span-4 surface-card p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-semibold">Contextual Insights</h2>
              <Link href="/coach" className="text-xs font-medium text-[var(--accent-ai)] hover:underline">
                Ask Coach
              </Link>
            </div>

            <div className="space-y-3">
              {metrics.insights.map((ins, i) => (
                <div
                  key={i}
                  className="p-3.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[var(--text-primary)]">{ins.title}</span>
                    <span
                      className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full shrink-0"
                      style={{
                        backgroundColor:
                          ins.category === "caution"
                            ? "var(--accent-orange-soft)"
                            : ins.category === "recovery"
                            ? "var(--accent-blue-soft)"
                            : "var(--accent-lime-soft)",
                        color:
                          ins.category === "caution"
                            ? "var(--accent-orange)"
                            : ins.category === "recovery"
                            ? "var(--accent-blue)"
                            : "var(--accent-lime-ink)",
                      }}
                    >
                      {ins.metricTag}
                    </span>
                  </div>
                  <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{ins.summary}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Goals & Quick Labs */}
          <section className="lg:col-span-3 surface-card p-5 sm:p-6 flex flex-col justify-between gap-5">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-base font-semibold inline-flex items-center gap-1.5">
                  <Target size={16} className="text-[var(--accent-lime-ink)]" />
                  Goals
                </h2>
                <Link href="/goals" className="text-xs font-medium text-[var(--accent-lime-ink)] hover:underline">
                  Manage
                </Link>
              </div>

              <div className="space-y-3">
                {activeGoals.slice(0, 3).map((g) => (
                  <div key={g.id} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-[var(--text-primary)] truncate">{g.title}</span>
                      <span className="font-mono tabular-nums text-[var(--text-muted)]">
                        {Math.round(g.progress_percent)}%
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-[var(--bg-surface)] overflow-hidden border border-[var(--border-subtle)]">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{
                          width: `${Math.min(100, g.progress_percent)}%`,
                          backgroundColor: g.completed ? "var(--accent-lime)" : "var(--accent-blue)",
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-4 border-t border-[var(--border-subtle)] space-y-2">
              <p className="text-[11px] font-mono uppercase tracking-wider text-[var(--text-muted)]">
                Quick Labs
              </p>
              <div className="grid grid-cols-2 gap-2">
                <Link
                  href="/scenarios"
                  className="p-2.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] text-xs font-medium inline-flex items-center gap-1.5"
                >
                  <FlaskConical size={14} className="text-[var(--accent-orange)]" />
                  Scenarios
                </Link>
                <Link
                  href="/race-lab"
                  className="p-2.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] text-xs font-medium inline-flex items-center gap-1.5"
                >
                  <Timer size={14} className="text-[var(--accent-blue)]" />
                  Race Lab
                </Link>
              </div>
            </div>
          </section>
        </div>
      </PageReveal>
    </AppShell>
  );
}
