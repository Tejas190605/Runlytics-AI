"use client";

import React, { useMemo, useState } from "react";
import { ArrowLeftRight, Info } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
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
import { ATHLETE_PROFILES } from "@/lib/training-scenarios";
import { useStore } from "@/store/useStore";

export default function ComparePage() {
  const { athlete, compareAthlete, metrics, compareMetrics, unitSystem } = useActiveTelemetry();
  const { setAthleteId, setCompareAthleteId } = useStore();
  const [duplicateNotice, setDuplicateNotice] = useState<string | null>(null);

  const handleSelectA = (id: string) => {
    if (id === compareAthlete.id) {
      setDuplicateNotice("Athletes cannot be compared against themselves — swapped Athlete B automatically.");
    } else {
      setDuplicateNotice(null);
    }
    setAthleteId(id);
  };

  const handleSelectB = (id: string) => {
    if (id === athlete.id) {
      setDuplicateNotice("Same athlete selected for both sides — switched Athlete B to a distinct profile.");
    } else {
      setDuplicateNotice(null);
    }
    setCompareAthleteId(id);
  };

  const handleSwap = () => {
    const oldA = athlete.id;
    const oldB = compareAthlete.id;
    setAthleteId(oldB);
    setCompareAthleteId(oldA);
    setDuplicateNotice(null);
  };

  const overlaidVolume = useMemo(() => {
    const len = Math.max(metrics.weeklyBuckets.length, compareMetrics.weeklyBuckets.length);
    return Array.from({ length: len }, (_, i) => ({
      label: metrics.weeklyBuckets[i]?.label || compareMetrics.weeklyBuckets[i]?.label || `B${i + 1}`,
      athleteAKm: metrics.weeklyBuckets[i]?.km ?? 0,
      athleteBKm: compareMetrics.weeklyBuckets[i]?.km ?? 0,
    }));
  }, [metrics.weeklyBuckets, compareMetrics.weeklyBuckets]);

  const overlaidWorkload = useMemo(() => {
    const len = Math.min(metrics.ctlAtlSeries.length, compareMetrics.ctlAtlSeries.length);
    return Array.from({ length: len }, (_, i) => ({
      dateLabel: metrics.ctlAtlSeries[i].dateLabel,
      athleteACtl: metrics.ctlAtlSeries[i].ctl,
      athleteBCtl: compareMetrics.ctlAtlSeries[i].ctl,
      athleteATsb: metrics.ctlAtlSeries[i].tsb,
      athleteBTsb: compareMetrics.ctlAtlSeries[i].tsb,
    }));
  }, [metrics.ctlAtlSeries, compareMetrics.ctlAtlSeries]);

  const workoutMixCompare = useMemo(() => {
    const types = ["Easy", "Long", "Tempo", "Intervals", "Recovery", "Race"] as const;
    return types
      .map((t) => {
        const a = metrics.workoutDistribution.find((x) => x.type === t)?.pct ?? 0;
        const b = compareMetrics.workoutDistribution.find((x) => x.type === t)?.pct ?? 0;
        return { type: t, athleteAPct: a, athleteBPct: b };
      })
      .filter((row) => row.athleteAPct > 0 || row.athleteBPct > 0);
  }, [metrics.workoutDistribution, compareMetrics.workoutDistribution]);

  const pctDiff = (a: number, b: number): string => {
    if (b <= 0) return "N/A";
    const diff = ((a - b) / b) * 100;
    return `${diff >= 0 ? "+" : ""}${diff.toFixed(1)}%`;
  };

  return (
    <AppShell
      title="Athlete Comparison"
      subtitle={`Side-by-side training volume, workload, and workout distribution across ${metrics.range}`}
    >
      <PageReveal className="space-y-6">
        {/* Fictional Athlete Disclosure */}
        <div className="surface-card p-4 flex items-start gap-3 text-xs text-[var(--text-secondary)]">
          <Info size={16} className="text-[var(--accent-blue)] shrink-0 mt-0.5" />
          <span>
            Comparing two <strong>fictional synthetic profiles</strong> across the selected {metrics.range} window. Higher mileage or faster pace reflects different race goals (Marathon vs 5K vs Half-Marathon), not overall athlete quality.
          </span>
        </div>

        {/* Distinct Selector Bar */}
        <div className="surface-card p-5 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-11 gap-4 items-center">
            <div className="md:col-span-5 space-y-1.5">
              <label htmlFor="compare-athlete-a" className="text-[11px] font-mono uppercase tracking-wider text-[var(--accent-lime-ink)] block">
                Athlete A (Primary • Lime)
              </label>
              <select
                id="compare-athlete-a"
                name="athleteA"
                value={athlete.id}
                onChange={(e) => handleSelectA(e.target.value)}
                className="w-full h-10 px-3 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-lime)] text-sm font-medium"
              >
                {ATHLETE_PROFILES.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
              <p className="text-xs text-[var(--text-muted)]">{athlete.focus} • {athlete.bio}</p>
            </div>

            <div className="md:col-span-1 flex justify-center">
              <button
                type="button"
                onClick={handleSwap}
                aria-label="Swap Athlete A and Athlete B"
                className="w-10 h-10 rounded-xl bg-[var(--bg-elevated-2)] border border-[var(--border-strong)] inline-flex items-center justify-center hover:border-[var(--accent-lime)] cursor-pointer"
              >
                <ArrowLeftRight size={16} />
              </button>
            </div>

            <div className="md:col-span-5 space-y-1.5">
              <label htmlFor="compare-athlete-b" className="text-[11px] font-mono uppercase tracking-wider text-[var(--accent-blue)] block">
                Athlete B (Comparison • Blue)
              </label>
              <select
                id="compare-athlete-b"
                name="athleteB"
                value={compareAthlete.id}
                onChange={(e) => handleSelectB(e.target.value)}
                className="w-full h-10 px-3 rounded-xl bg-[var(--bg-surface)] border border-[var(--accent-blue)]/40 text-sm font-medium"
              >
                {ATHLETE_PROFILES.map((p) => (
                  <option key={p.id} value={p.id} disabled={p.id === athlete.id}>
                    {p.name} {p.id === athlete.id ? "(Selected as A)" : ""}
                  </option>
                ))}
              </select>
              <p className="text-xs text-[var(--text-muted)]">{compareAthlete.focus} • {compareAthlete.bio}</p>
            </div>
          </div>

          {duplicateNotice && (
            <div className="p-3 rounded-xl bg-[var(--accent-blue-soft)] border border-[var(--accent-blue)]/30 text-xs text-[var(--accent-blue)]">
              {duplicateNotice}
            </div>
          )}
        </div>

        {/* Comparison Summary Table */}
        <div className="surface-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm tabular-nums">
              <thead className="bg-[var(--bg-surface)] border-b border-[var(--border-subtle)] text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)]">
                <tr>
                  <th className="py-3 px-3 sm:px-5">Metric ({metrics.range})</th>
                  <th className="py-3 px-3 sm:px-5 text-[var(--accent-lime-ink)]">{athlete.shortName}</th>
                  <th className="py-3 px-3 sm:px-5 text-[var(--accent-blue)]">{compareAthlete.shortName}</th>
                  <th className="py-3 px-3 sm:px-5">Diff (A vs B)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                <tr>
                  <td className="py-3.5 px-5 font-medium">Total Distance</td>
                  <td className="py-3.5 px-5 font-mono font-bold">{formatDistance(metrics.totalKm, unitSystem)}</td>
                  <td className="py-3.5 px-5 font-mono font-bold">{formatDistance(compareMetrics.totalKm, unitSystem)}</td>
                  <td className="py-3.5 px-5 font-mono text-[var(--text-secondary)]">
                    {pctDiff(metrics.totalKm, compareMetrics.totalKm)}
                  </td>
                </tr>
                <tr>
                  <td className="py-3.5 px-5 font-medium">Training Time</td>
                  <td className="py-3.5 px-5 font-mono">{formatDuration(metrics.totalMin)}</td>
                  <td className="py-3.5 px-5 font-mono">{formatDuration(compareMetrics.totalMin)}</td>
                  <td className="py-3.5 px-5 font-mono text-[var(--text-secondary)]">
                    {pctDiff(metrics.totalMin, compareMetrics.totalMin)}
                  </td>
                </tr>
                <tr>
                  <td className="py-3.5 px-5 font-medium">Sessions</td>
                  <td className="py-3.5 px-5 font-mono">{metrics.sessions} runs</td>
                  <td className="py-3.5 px-5 font-mono">{compareMetrics.sessions} runs</td>
                  <td className="py-3.5 px-5 font-mono text-[var(--text-secondary)]">
                    {metrics.sessions - compareMetrics.sessions >= 0 ? "+" : ""}
                    {metrics.sessions - compareMetrics.sessions} sessions
                  </td>
                </tr>
                <tr>
                  <td className="py-3.5 px-5 font-medium">Average Pace</td>
                  <td className="py-3.5 px-5 font-mono">{formatPaceFromSeconds(metrics.avgPaceSec, unitSystem)}</td>
                  <td className="py-3.5 px-5 font-mono">{formatPaceFromSeconds(compareMetrics.avgPaceSec, unitSystem)}</td>
                  <td className="py-3.5 px-5 font-mono text-[var(--text-secondary)]">
                    {metrics.avgPaceSec - compareMetrics.avgPaceSec <= 0 ? "" : "+"}
                    {metrics.avgPaceSec - compareMetrics.avgPaceSec} s/km
                  </td>
                </tr>
                <tr>
                  <td className="py-3.5 px-5 font-medium">7D Acute Load</td>
                  <td className="py-3.5 px-5 font-mono">{metrics.acuteLoad7d} TSS</td>
                  <td className="py-3.5 px-5 font-mono">{compareMetrics.acuteLoad7d} TSS</td>
                  <td className="py-3.5 px-5 font-mono text-[var(--text-secondary)]">
                    {pctDiff(metrics.acuteLoad7d, compareMetrics.acuteLoad7d)}
                  </td>
                </tr>
                <tr>
                  <td className="py-3.5 px-5 font-medium">ACWR / TSB Form</td>
                  <td className="py-3.5 px-5 font-mono">
                    {metrics.acwr.toFixed(2)} / {metrics.tsb >= 0 ? "+" : ""}
                    {metrics.tsb.toFixed(1)}
                  </td>
                  <td className="py-3.5 px-5 font-mono">
                    {compareMetrics.acwr.toFixed(2)} / {compareMetrics.tsb >= 0 ? "+" : ""}
                    {compareMetrics.tsb.toFixed(1)}
                  </td>
                  <td className="py-3.5 px-5 text-xs text-[var(--text-muted)]">Relative load alignment</td>
                </tr>
                <tr>
                  <td className="py-3.5 px-5 font-medium">Readiness Proxy</td>
                  <td className="py-3.5 px-5 font-mono font-bold">{metrics.readiness} / 100</td>
                  <td className="py-3.5 px-5 font-mono font-bold">{compareMetrics.readiness} / 100</td>
                  <td className="py-3.5 px-5 font-mono text-[var(--text-secondary)]">
                    {metrics.readiness - compareMetrics.readiness >= 0 ? "+" : ""}
                    {metrics.readiness - compareMetrics.readiness} pts
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Overlaid Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <ChartCard
            title="Overlaid Volume Distribution"
            subtitle={`${athlete.shortName} (Lime) vs ${compareAthlete.shortName} (Blue)`}
            badge={metrics.range}
            explanation="Overlays period volume side-by-side to highlight structural differences between marathon endurance volume, half-marathon builds, and 5K starter blocks."
            columns={[
              { key: "label", label: "Period" },
              { key: "athleteAKm", label: `${athlete.shortName} (km)` },
              { key: "athleteBKm", label: `${compareAthlete.shortName} (km)` },
            ]}
            rows={overlaidVolume}
          >
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={overlaidVolume} margin={{ top: 8, right: 10, left: -16, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" vertical={false} />
                  <XAxis dataKey="label" stroke="var(--text-muted)" fontSize={11} tickLine={false} />
                  <YAxis stroke="var(--text-muted)" fontSize={11} tickLine={false} unit=" km" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "var(--tooltip-bg)",
                      border: "1px solid var(--border-strong)",
                      borderRadius: "10px",
                      fontSize: "12px",
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: "11px" }} />
                  <Bar dataKey="athleteAKm" name={athlete.shortName} fill="#C6FA49" radius={[5, 5, 0, 0]} />
                  <Bar dataKey="athleteBKm" name={compareAthlete.shortName} fill="#59AEFF" radius={[5, 5, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>

          <ChartCard
            title="Chronic Fitness (CTL) Trajectory Comparison"
            subtitle="28-day rolling daily fitness index across both athletes"
            badge="CTL TSS/day"
            explanation="Shows how multi-week consistency builds higher baseline fitness (CTL) and how travel gaps or tapers create distinct curve shapes."
            columns={[
              { key: "dateLabel", label: "Date" },
              { key: "athleteACtl", label: `${athlete.shortName} CTL` },
              { key: "athleteBCtl", label: `${compareAthlete.shortName} CTL` },
            ]}
            rows={overlaidWorkload}
          >
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={overlaidWorkload} margin={{ top: 8, right: 10, left: -16, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" vertical={false} />
                  <XAxis dataKey="dateLabel" stroke="var(--text-muted)" fontSize={11} tickLine={false} minTickGap={18} />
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
                  <Line type="monotone" dataKey="athleteACtl" name={athlete.shortName} stroke="#C6FA49" strokeWidth={2.5} dot={false} />
                  <Line type="monotone" dataKey="athleteBCtl" name={compareAthlete.shortName} stroke="#59AEFF" strokeWidth={2.5} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>
        </div>

        {/* Workout Mix Comparison */}
        <ChartCard
          title="Workout Intensity Mix (% of Distance)"
          subtitle="Share of mileage spent in Easy, Long, Tempo, Intervals, and Recovery"
          badge="Polarization"
          explanation="Reveals how each athlete distributes mileage across intensities regardless of total weekly distance."
          columns={[
            { key: "type", label: "Workout Type" },
            { key: "athleteAPct", label: `${athlete.shortName} (%)` },
            { key: "athleteBPct", label: `${compareAthlete.shortName} (%)` },
          ]}
          rows={workoutMixCompare}
        >
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={workoutMixCompare} margin={{ top: 8, right: 10, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" vertical={false} />
                <XAxis dataKey="type" stroke="var(--text-muted)" fontSize={11} tickLine={false} />
                <YAxis stroke="var(--text-muted)" fontSize={11} tickLine={false} unit="%" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "var(--tooltip-bg)",
                    border: "1px solid var(--border-strong)",
                    borderRadius: "10px",
                    fontSize: "12px",
                  }}
                />
                <Legend wrapperStyle={{ fontSize: "11px" }} />
                <Bar dataKey="athleteAPct" name={athlete.shortName} fill="#C6FA49" radius={[5, 5, 0, 0]} />
                <Bar dataKey="athleteBPct" name={compareAthlete.shortName} fill="#59AEFF" radius={[5, 5, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>
      </PageReveal>
    </AppShell>
  );
}
