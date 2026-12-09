"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AlertCircle, CheckCircle2, Info, Sliders } from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Legend,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import AppShell from "@/components/AppShell";
import ChartCard from "@/components/charts/ChartCard";
import { PageReveal, ReadinessRing } from "@/components/motion/MotionPrimitives";
import { useActiveTelemetry } from "@/hooks/useActiveTelemetry";
import { formatDistance } from "@/lib/analytics";
import { useStore } from "@/store/useStore";

export default function ReadinessPage() {
  const { athlete, metrics, biometrics, unitSystem } = useActiveTelemetry();
  const { logMetrics } = useStore();

  const [hrv, setHrv] = useState(biometrics?.hrv ?? 72);
  const [rhr, setRhr] = useState(biometrics?.rhr ?? athlete.restingHr);
  const [sleepScore, setSleepScore] = useState(biometrics?.sleepScore ?? 84);
  const [soreness, setSoreness] = useState(biometrics?.soreness ?? 2);
  const [savedNotice, setSavedNotice] = useState(false);

  const handleApplyBiometrics = async (e: React.FormEvent) => {
    e.preventDefault();
    await logMetrics(hrv, rhr, sleepScore, soreness);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 3000);
  };

  return (
    <AppShell
      title="Readiness & Training Load Lab"
      subtitle={`Workload kinetics, plain-English ACWR/TSB interpretation, and recovery proxy modeling for ${athlete.shortName}`}
    >
      <PageReveal className="space-y-6">
        {/* Non-Medical & Sufficiency Notice */}
        <div className="surface-card p-4 sm:p-5 flex items-start gap-3 border-l-4 border-l-[var(--accent-blue)]">
          <Info size={18} className="text-[var(--accent-blue)] shrink-0 mt-0.5" />
          <div className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
            <strong className="text-[var(--text-primary)]">Methodological Scope:</strong>{" "}
            Readiness ({metrics.readiness}/100) and ACWR ({metrics.acwr.toFixed(2)}) are informational training-load proxies computed from synthetic session volume and optional user-entered recovery inputs. They are <strong>not</strong> medical evaluations or deterministic injury predictors.
            {metrics.sessions < 4 && (
              <span className="block mt-1 text-[var(--accent-orange)] font-medium">
                Data sufficiency notice: Only {metrics.sessions} sessions appear in the active filter window; rolling 28-day baselines stabilize with 12+ sessions.
              </span>
            )}
          </div>
        </div>

        {/* Hero Gauge + Plain-English Workload Summary */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-5 surface-card p-6 sm:p-8 flex flex-col items-center justify-between text-center gap-5">
            <div className="w-full flex items-center justify-between">
              <span className="text-[11px] font-mono font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                Readiness Proxy Score
              </span>
              <span className="text-xs font-mono text-[var(--text-muted)]">Window: {metrics.range}</span>
            </div>

            <ReadinessRing score={metrics.readiness} band={metrics.readinessBand} size={184} />

            <div className="w-full p-4 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-left space-y-1.5">
              <div className="text-xs font-semibold text-[var(--text-primary)] flex items-center gap-1.5">
                {metrics.acwr > 1.3 ? (
                  <AlertCircle size={14} className="text-[var(--accent-orange)]" />
                ) : (
                  <CheckCircle2 size={14} className="text-[var(--accent-lime-ink)]" />
                )}
                {metrics.acwrLabel}
              </div>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{metrics.acwrExplanation}</p>
            </div>
          </div>

          <div className="lg:col-span-7 surface-card p-6 sm:p-8 flex flex-col justify-between gap-6">
            <div>
              <span className="text-[11px] font-mono uppercase tracking-wider text-[var(--text-muted)]">
                Workload Breakdown in Plain Language
              </span>
              <h2 className="font-display text-xl font-bold mt-1">How recent strain compares to baseline fitness</h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] space-y-1.5">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-mono uppercase text-[var(--text-muted)]">Acute (ATL • 7D)</span>
                  <strong className="font-mono text-sm sm:text-base text-[var(--accent-orange)] whitespace-nowrap">
                    {metrics.atl.toFixed(1)} TSS/d
                  </strong>
                </div>
                <p className="text-xs text-[var(--text-secondary)]">
                  Total 7-day load is <strong>{metrics.acuteLoad7d} TSS</strong>—reflects short-term muscular and cardiovascular fatigue.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] space-y-1.5">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-mono uppercase text-[var(--text-muted)]">Chronic (CTL • 28D)</span>
                  <strong className="font-mono text-sm sm:text-base text-[var(--accent-blue)] whitespace-nowrap">
                    {metrics.ctl.toFixed(1)} TSS/d
                  </strong>
                </div>
                <p className="text-xs text-[var(--text-secondary)]">
                  28-day weekly average is <strong>{metrics.chronicLoad28d} TSS</strong>—represents durable aerobic conditioning base.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-mono uppercase text-[var(--text-muted)]">ACWR Ratio</span>
                  <strong className="font-mono text-base text-[var(--accent-lime-ink)]">{metrics.acwr.toFixed(2)}</strong>
                </div>
                <p className="text-xs text-[var(--text-secondary)]">
                  Ratio of 7-day acute load to 28-day chronic load. Values near <strong>1.00</strong> mean recent volume matches baseline.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-mono uppercase text-[var(--text-muted)]">Form Balance (TSB)</span>
                  <strong className="font-mono text-base text-[var(--text-primary)]">
                    {metrics.tsb >= 0 ? "+" : ""}
                    {metrics.tsb.toFixed(1)}
                  </strong>
                </div>
                <p className="text-xs text-[var(--text-secondary)]">{metrics.tsbExplanation}</p>
              </div>
            </div>

            {/* Formulas */}
            <div className="p-4 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] grid grid-cols-1 sm:grid-cols-3 gap-3 text-[11px] font-mono text-[var(--text-muted)]">
              <div>
                <strong className="text-[var(--text-primary)] block">ATL (7D)</strong>
                mean(TSS over last 7d)
              </div>
              <div>
                <strong className="text-[var(--text-primary)] block">CTL (28D)</strong>
                mean(TSS over last 28d)
              </div>
              <div>
                <strong className="text-[var(--text-primary)] block">ACWR / TSB</strong>
                ATL / CTL &bull; CTL − ATL
              </div>
            </div>
          </div>
        </div>

        {/* Chart + Biometric Simulation Form */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8">
            <ChartCard
              title="Fitness (CTL), Fatigue (ATL) & Form (TSB) Timeline"
              subtitle={`Rolling workload balance across ${metrics.range}`}
              badge={`ACWR ${metrics.acwr.toFixed(2)}`}
              explanation="Watch how planned deloads pull ATL below CTL (lifting TSB positive), while rapid build weeks push ATL higher."
              columns={[
                { key: "dateLabel", label: "Date" },
                { key: "dailyKm", label: "Run (km)" },
                { key: "ctl", label: "CTL" },
                { key: "atl", label: "ATL" },
                { key: "tsb", label: "TSB" },
                { key: "acwr", label: "ACWR" },
              ]}
              rows={metrics.ctlAtlSeries}
              exportFilename={`readiness-kinetics-${athlete.id}`}
            >
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={metrics.ctlAtlSeries} margin={{ top: 10, right: 12, left: -16, bottom: 0 }}>
                    <defs>
                      <linearGradient id="readinessCtl" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#59AEFF" stopOpacity={0.28} />
                        <stop offset="95%" stopColor="#59AEFF" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" vertical={false} />
                    <XAxis dataKey="dateLabel" stroke="var(--text-muted)" fontSize={11} tickLine={false} minTickGap={20} />
                    <YAxis stroke="var(--text-muted)" fontSize={11} tickLine={false} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "var(--tooltip-bg)",
                        border: "1px solid var(--border-strong)",
                        borderRadius: "10px",
                        fontSize: "12px",
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: "11px" }} />
                    <ReferenceLine y={0} stroke="var(--border-strong)" />
                    <Area type="monotone" dataKey="ctl" name="CTL (Fitness)" stroke="#59AEFF" strokeWidth={2} fill="url(#readinessCtl)" />
                    <Area type="monotone" dataKey="atl" name="ATL (Fatigue)" stroke="#FF7547" strokeWidth={2} fill="transparent" />
                    <Area type="monotone" dataKey="tsb" name="TSB (Form)" stroke="#C6FA49" strokeWidth={2} fill="transparent" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </ChartCard>
          </div>

          <div className="lg:col-span-4 surface-card p-6 space-y-5">
            <div className="flex items-center gap-2">
              <Sliders size={16} className="text-[var(--accent-lime-ink)]" />
              <h2 className="font-display text-base font-bold">Biometric Input Simulator</h2>
            </div>
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
              Adjust morning HRV, resting heart rate, sleep score, and muscle soreness to test how subjective recovery interacts with training load.
            </p>

            <form onSubmit={handleApplyBiometrics} className="space-y-4">
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <label htmlFor="bio-hrv" className="text-[var(--text-muted)]">HRV (ms RMSSD)</label>
                  <span className="font-mono font-semibold">{hrv} ms</span>
                </div>
                <input
                  id="bio-hrv"
                  name="hrv"
                  type="range"
                  min={25}
                  max={120}
                  value={hrv}
                  onChange={(e) => setHrv(Number(e.target.value))}
                  className="w-full accent-[#C6FA49]"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <label htmlFor="bio-rhr" className="text-[var(--text-muted)]">Resting HR (bpm)</label>
                  <span className="font-mono font-semibold">{rhr} bpm</span>
                </div>
                <input
                  id="bio-rhr"
                  name="rhr"
                  type="range"
                  min={40}
                  max={85}
                  value={rhr}
                  onChange={(e) => setRhr(Number(e.target.value))}
                  className="w-full accent-[#59AEFF]"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <label htmlFor="bio-sleep" className="text-[var(--text-muted)]">Sleep Score (%)</label>
                  <span className="font-mono font-semibold">{sleepScore}%</span>
                </div>
                <input
                  id="bio-sleep"
                  name="sleepScore"
                  type="range"
                  min={40}
                  max={100}
                  value={sleepScore}
                  onChange={(e) => setSleepScore(Number(e.target.value))}
                  className="w-full accent-[#C6FA49]"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <label htmlFor="bio-soreness" className="text-[var(--text-muted)]">Soreness (1–10)</label>
                  <span className="font-mono font-semibold">{soreness}/10</span>
                </div>
                <input
                  id="bio-soreness"
                  name="soreness"
                  type="range"
                  min={1}
                  max={10}
                  value={soreness}
                  onChange={(e) => setSoreness(Number(e.target.value))}
                  className="w-full accent-[#FF7547]"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-[#C6FA49] text-[#090D14] font-semibold text-sm hover:brightness-95 cursor-pointer"
              >
                Update Readiness Proxy
              </button>

              {savedNotice && (
                <p className="text-xs text-[var(--accent-lime-ink)] font-medium text-center">
                  Readiness proxy recalculated from updated inputs.
                </p>
              )}
            </form>
          </div>
        </div>

        {/* Recent Contributing Runs */}
        <section className="surface-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-semibold">Recent Training Load Contributors</h2>
            <Link href="/activities" className="text-xs font-semibold text-[var(--accent-lime-ink)] hover:underline">
              Explore all runs
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {metrics.inRange.slice(0, 4).map((run) => (
              <Link
                key={run.id}
                href={`/activities/${run.id}`}
                className="p-4 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] space-y-1.5"
              >
                <div className="flex items-center justify-between text-[11px] font-mono text-[var(--text-muted)]">
                  <span>{run.dateLabel}</span>
                  <span>{run.loadTss} TSS</span>
                </div>
                <div className="font-semibold text-sm truncate">{run.title}</div>
                <div className="text-xs text-[var(--text-secondary)]">
                  {formatDistance(run.km, unitSystem)} • {run.hr} bpm
                </div>
              </Link>
            ))}
          </div>
        </section>
      </PageReveal>
    </AppShell>
  );
}
