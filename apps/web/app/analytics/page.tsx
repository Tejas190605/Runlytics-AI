"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
  ZAxis,
} from "recharts";
import { Calendar, Download } from "lucide-react";
import AppShell from "@/components/AppShell";
import ChartCard from "@/components/charts/ChartCard";
import { PageReveal } from "@/components/motion/MotionPrimitives";
import { useActiveTelemetry } from "@/hooks/useActiveTelemetry";
import { activitiesToCsv, formatPaceFromSeconds } from "@/lib/analytics";
import { useStore } from "@/store/useStore";

export default function AnalyticsPage() {
  const router = useRouter();
  const { athlete, metrics } = useActiveTelemetry();
  const { customStartIso, customEndIso, setCustomDates, setRange, range } = useStore();
  const [startInput, setStartInput] = useState(customStartIso);
  const [endInput, setEndInput] = useState(customEndIso);
  const [paceMetricMode, setPaceMetricMode] = useState<"pace" | "hr">("pace");
  const [selectedHeatmapDay, setSelectedHeatmapDay] = useState<string | null>(null);

  const handleApplyCustom = (e: React.FormEvent) => {
    e.preventDefault();
    if (startInput && endInput) {
      setCustomDates(startInput, endInput);
    }
  };

  const handleDownloadCsv = () => {
    const csv = activitiesToCsv(metrics.inRange);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `runlytics-${athlete.id}-${metrics.range.toLowerCase()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const activeHeatCell = selectedHeatmapDay
    ? metrics.calendarHeatmap.find((c) => c.isoDate === selectedHeatmapDay)
    : null;

  return (
    <AppShell
      title="Performance Analytics Suite"
      subtitle={`12 interactive visualizations derived from ${metrics.sessions} sessions (${metrics.totalKm} km) for ${athlete.shortName}`}
    >
      <PageReveal className="space-y-6">
        {/* Filter & Export Bar */}
        <div className="surface-card p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
          <form onSubmit={handleApplyCustom} className="flex flex-wrap items-center gap-3">
            <span className="text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] inline-flex items-center gap-1.5">
              <Calendar size={14} /> Custom Window
            </span>
            <div>
              <label htmlFor="analytics-start-date" className="sr-only">
                Start date
              </label>
              <input
                id="analytics-start-date"
                name="startDate"
                type="date"
                min="2026-09-06"
                max="2026-12-04"
                value={startInput}
                onChange={(e) => setStartInput(e.target.value)}
                className="h-9 px-3 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-strong)] text-xs font-mono"
              />
            </div>
            <span className="text-xs text-[var(--text-muted)]">to</span>
            <div>
              <label htmlFor="analytics-end-date" className="sr-only">
                End date
              </label>
              <input
                id="analytics-end-date"
                name="endDate"
                type="date"
                min="2026-09-06"
                max="2026-12-04"
                value={endInput}
                onChange={(e) => setEndInput(e.target.value)}
                className="h-9 px-3 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-strong)] text-xs font-mono"
              />
            </div>
            <button
              type="submit"
              className="h-9 px-3.5 rounded-lg bg-[var(--bg-elevated-2)] border border-[var(--border-strong)] text-xs font-semibold hover:border-[var(--accent-lime)] transition-colors cursor-pointer"
            >
              Apply Custom
            </button>
            {range === "CUSTOM" && (
              <button
                type="button"
                onClick={() => setRange("30D")}
                className="h-9 px-3 rounded-lg text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                Reset to 30D
              </button>
            )}
          </form>

          <button
            type="button"
            onClick={handleDownloadCsv}
            disabled={metrics.inRange.length === 0}
            className="h-9 px-4 rounded-lg bg-[#C6FA49] text-[#090D14] text-xs font-semibold inline-flex items-center gap-2 hover:brightness-95 disabled:opacity-40 cursor-pointer"
          >
            <Download size={14} />
            Export Filtered CSV ({metrics.inRange.length})
          </button>
        </div>

        {/* Empty State */}
        {metrics.inRange.length === 0 ? (
          <div className="surface-card p-10 text-center space-y-3">
            <h2 className="font-display text-lg font-bold">No activities in selected date range</h2>
            <p className="text-sm text-[var(--text-secondary)]">
              Adjust your custom date range between Sep 06, 2026 and Dec 04, 2026 or switch back to 30D/90D.
            </p>
            <button
              type="button"
              onClick={() => setRange("30D")}
              className="px-4 py-2 rounded-lg bg-[#C6FA49] text-[#090D14] text-xs font-semibold cursor-pointer"
            >
              Restore 30D Window
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* 1. Weekly Mileage Bar Chart */}
            <ChartCard
              title="1. Weekly Volume vs Target"
              subtitle="Distance accumulated per bucket compared to athlete baseline target"
              badge={`${metrics.totalKm} km`}
              explanation="Tracks volume consistency across the active window. Dashed line marks the proportional target mileage for each bucket."
              columns={[
                { key: "label", label: "Period" },
                { key: "km", label: "Distance (km)" },
                { key: "targetKm", label: "Target (km)" },
                { key: "sessions", label: "Sessions" },
              ]}
              rows={metrics.weeklyBuckets}
              exportFilename={`01-weekly-volume-${athlete.id}`}
            >
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={metrics.weeklyBuckets} margin={{ top: 8, right: 10, left: -16, bottom: 0 }}>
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
                    />
                    <ReferenceLine
                      y={metrics.weeklyBuckets[0]?.targetKm ?? 50}
                      stroke="var(--text-muted)"
                      strokeDasharray="4 4"
                    />
                    <Bar dataKey="km" name="Distance (km)" fill="#C6FA49" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </ChartCard>

            {/* 2. Cumulative Distance Area Chart */}
            <ChartCard
              title="2. Cumulative Distance Progression"
              subtitle="Running total kilometers across the selected timeframe"
              badge={`${metrics.sessions} runs`}
              explanation="Steeper slopes indicate dense high-mileage weeks; flatter plateaus highlight planned deloads or rest blocks."
              columns={[
                { key: "dateLabel", label: "Date" },
                { key: "sessionKm", label: "Session (km)" },
                { key: "cumulativeKm", label: "Cumulative (km)" },
              ]}
              rows={metrics.cumulativeSeries}
              exportFilename={`02-cumulative-distance-${athlete.id}`}
            >
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={metrics.cumulativeSeries} margin={{ top: 8, right: 10, left: -16, bottom: 0 }}>
                    <defs>
                      <linearGradient id="cumAreaGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#59AEFF" stopOpacity={0.32} />
                        <stop offset="95%" stopColor="#59AEFF" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" vertical={false} />
                    <XAxis dataKey="dateLabel" stroke="var(--text-muted)" fontSize={11} tickLine={false} minTickGap={22} />
                    <YAxis stroke="var(--text-muted)" fontSize={11} tickLine={false} unit=" km" />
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
                      dataKey="cumulativeKm"
                      name="Cumulative (km)"
                      stroke="#59AEFF"
                      strokeWidth={2.5}
                      fill="url(#cumAreaGrad)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </ChartCard>

            {/* 3. Fitness, Fatigue & Form Line Chart */}
            <ChartCard
              title="3. Fitness (CTL), Fatigue (ATL) & Form (TSB)"
              subtitle="Daily Banister workload impulse-response balance"
              badge={`ACWR ${metrics.acwr.toFixed(2)}`}
              explanation="When ATL (orange) rises sharply above CTL (blue), TSB turns negative indicating accumulating strain; during deloads/tapers, ATL drops and TSB rebounds positive."
              columns={[
                { key: "dateLabel", label: "Date" },
                { key: "ctl", label: "CTL" },
                { key: "atl", label: "ATL" },
                { key: "tsb", label: "TSB" },
              ]}
              rows={metrics.ctlAtlSeries}
              exportFilename={`03-ctl-atl-tsb-${athlete.id}`}
            >
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={metrics.ctlAtlSeries} margin={{ top: 8, right: 10, left: -16, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" vertical={false} />
                    <XAxis dataKey="dateLabel" stroke="var(--text-muted)" fontSize={11} tickLine={false} minTickGap={22} />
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
                    <Line type="monotone" dataKey="ctl" name="CTL (Fitness)" stroke="#59AEFF" strokeWidth={2} dot={false} />
                    <Line type="monotone" dataKey="atl" name="ATL (Fatigue)" stroke="#FF7547" strokeWidth={2} dot={false} />
                    <Line type="monotone" dataKey="tsb" name="TSB (Form)" stroke="#C6FA49" strokeWidth={2} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </ChartCard>

            {/* 4. Pace / HR Progression with Metric Toggle & Click-through */}
            <ChartCard
              title="4. Pace & Heart Rate Progression"
              subtitle="Click any point to inspect that individual session"
              badge={metrics.avgPaceText}
              explanation="Shows session-to-session speed (lower min/km is faster) or heart rate. Variations reflect workout type (intervals vs easy recovery) as well as fitness drift."
              columns={[
                { key: "dateLabel", label: "Date" },
                { key: "title", label: "Session" },
                { key: "paceMinPerKm", label: "Pace (min/km)" },
                { key: "hr", label: "Avg HR (bpm)" },
              ]}
              rows={metrics.paceProgression}
              exportFilename={`04-pace-progression-${athlete.id}`}
            >
              <div className="space-y-2">
                <div className="flex justify-end">
                  <div className="inline-flex rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-0.5 text-[11px]">
                    <button
                      type="button"
                      onClick={() => setPaceMetricMode("pace")}
                      className={`px-2.5 py-1 rounded-md cursor-pointer ${
                        paceMetricMode === "pace" ? "bg-[var(--bg-elevated-2)] font-semibold" : "text-[var(--text-muted)]"
                      }`}
                    >
                      Pace (min/km)
                    </button>
                    <button
                      type="button"
                      onClick={() => setPaceMetricMode("hr")}
                      className={`px-2.5 py-1 rounded-md cursor-pointer ${
                        paceMetricMode === "hr" ? "bg-[var(--bg-elevated-2)] font-semibold" : "text-[var(--text-muted)]"
                      }`}
                    >
                      Avg HR (bpm)
                    </button>
                  </div>
                </div>
                <div className="h-56 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart
                      data={metrics.paceProgression}
                      margin={{ top: 8, right: 10, left: -16, bottom: 0 }}
                      onClick={(state) => {
                        const idx = state?.activeTooltipIndex;
                        if (typeof idx === "number" && metrics.paceProgression[idx]) {
                          router.push(`/activities/${metrics.paceProgression[idx].id}`);
                        }
                      }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" vertical={false} />
                      <XAxis dataKey="dateLabel" stroke="var(--text-muted)" fontSize={11} tickLine={false} minTickGap={20} />
                      <YAxis
                        stroke="var(--text-muted)"
                        fontSize={11}
                        tickLine={false}
                        domain={paceMetricMode === "pace" ? ["auto", "auto"] : [115, 190]}
                        reversed={paceMetricMode === "pace"}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "var(--tooltip-bg)",
                          border: "1px solid var(--border-strong)",
                          borderRadius: "10px",
                          fontSize: "12px",
                        }}
                        formatter={(val) =>
                          paceMetricMode === "pace"
                            ? [formatPaceFromSeconds(Number(val) * 60), "Pace"]
                            : [`${val} bpm`, "Avg HR"]
                        }
                      />
                      <Line
                        type="monotone"
                        dataKey={paceMetricMode === "pace" ? "paceMinPerKm" : "hr"}
                        stroke={paceMetricMode === "pace" ? "#A78BFA" : "#FF7547"}
                        strokeWidth={2}
                        dot={{ r: 3 }}
                        activeDot={{ r: 5 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </ChartCard>

            {/* 5. Heart Rate vs Pace Scatter Plot */}
            <ChartCard
              title="5. Heart Rate vs Pace Relationship"
              subtitle="Aerobic efficiency correlation across session intensities"
              badge={`${metrics.avgHr} bpm avg`}
              explanation="Points further left (faster min/km) at a lower vertical position (lower bpm) reflect higher aerobic efficiency. Outliers can indicate heat or hills."
              columns={[
                { key: "dateLabel", label: "Date" },
                { key: "title", label: "Session" },
                { key: "paceMinPerKm", label: "Pace (min/km)" },
                { key: "hr", label: "Avg HR (bpm)" },
              ]}
              rows={metrics.hrVsPaceScatter}
              exportFilename={`05-hr-vs-pace-${athlete.id}`}
            >
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <ScatterChart margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" />
                    <XAxis
                      type="number"
                      dataKey="paceMinPerKm"
                      name="Pace"
                      unit=" m/k"
                      stroke="var(--text-muted)"
                      fontSize={11}
                      domain={["auto", "auto"]}
                    />
                    <YAxis
                      type="number"
                      dataKey="hr"
                      name="Heart Rate"
                      unit=" bpm"
                      stroke="var(--text-muted)"
                      fontSize={11}
                      domain={[115, 190]}
                    />
                    <ZAxis type="number" dataKey="km" range={[45, 220]} name="Distance" unit=" km" />
                    <Tooltip
                      cursor={{ strokeDasharray: "3 3" }}
                      contentStyle={{
                        backgroundColor: "var(--tooltip-bg)",
                        border: "1px solid var(--border-strong)",
                        borderRadius: "10px",
                        fontSize: "12px",
                      }}
                    />
                    <Scatter name="Sessions" data={metrics.hrVsPaceScatter} fill="#59AEFF" />
                  </ScatterChart>
                </ResponsiveContainer>
              </div>
            </ChartCard>

            {/* 6. Workout Category Distribution */}
            <ChartCard
              title="6. Workout Category Distribution"
              subtitle="Kilometers and session share by training zone intent"
              badge={`${metrics.workoutDistribution.length} types`}
              explanation="Healthy endurance blocks typically keep 70–80% of volume in Easy, Recovery, and Long aerobic runs while concentrating quality in Tempo and Intervals."
              columns={[
                { key: "type", label: "Category" },
                { key: "count", label: "Sessions" },
                { key: "km", label: "Distance (km)" },
                { key: "pct", label: "Share (%)" },
              ]}
              rows={metrics.workoutDistribution}
              exportFilename={`06-workout-distribution-${athlete.id}`}
            >
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={metrics.workoutDistribution}
                    layout="vertical"
                    margin={{ top: 4, right: 16, left: 10, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" horizontal={false} />
                    <XAxis type="number" stroke="var(--text-muted)" fontSize={11} unit=" km" />
                    <YAxis type="category" dataKey="type" stroke="var(--text-secondary)" fontSize={11} width={76} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "var(--tooltip-bg)",
                        border: "1px solid var(--border-strong)",
                        borderRadius: "10px",
                        fontSize: "12px",
                      }}
                    />
                    <Bar dataKey="km" name="Distance (km)" radius={[0, 6, 6, 0]}>
                      {metrics.workoutDistribution.map((entry) => (
                        <Cell key={entry.type} fill={entry.color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </ChartCard>

            {/* 7. 90-Day Training Consistency Calendar Heatmap */}
            <ChartCard
              title="7. 90-Day Consistency Heatmap"
              subtitle="Daily training footprint (click any tile to inspect runs on that day)"
              badge={`${metrics.calendarHeatmap.filter((c) => c.sessions > 0).length}/90 active days`}
              explanation="Reveals weekly rhythm, rest-day spacing, and multi-day interruptions (such as travel breaks) across the full 90-day archive."
              columns={[
                { key: "isoDate", label: "Date" },
                { key: "sessions", label: "Runs" },
                { key: "km", label: "Distance (km)" },
                { key: "loadTss", label: "Load (TSS)" },
              ]}
              rows={metrics.calendarHeatmap.filter((c) => c.sessions > 0).slice(-25)}
            >
              <div className="space-y-4">
                <div className="grid grid-cols-15 sm:grid-cols-18 gap-1.5" role="grid" aria-label="90 day training heatmap">
                  {metrics.calendarHeatmap.map((cell) => {
                    const bg =
                      cell.level === 4
                        ? "#C6FA49"
                        : cell.level === 3
                        ? "rgba(198,250,73,0.65)"
                        : cell.level === 2
                        ? "rgba(89,174,255,0.55)"
                        : cell.level === 1
                        ? "rgba(89,174,255,0.28)"
                        : "var(--bg-surface)";
                    return (
                      <button
                        key={cell.isoDate}
                        type="button"
                        onClick={() => {
                          setSelectedHeatmapDay(cell.isoDate);
                          if (cell.runIds.length === 1) {
                            router.push(`/activities/${cell.runIds[0]}`);
                          }
                        }}
                        title={`${cell.dateLabel} (${cell.isoDate}): ${cell.km} km, ${cell.loadTss} TSS`}
                        aria-label={`${cell.dateLabel}: ${cell.km} km`}
                        className="aspect-square rounded-[4px] border border-[var(--border-subtle)] hover:border-[var(--text-primary)] transition-transform hover:scale-110 cursor-pointer"
                        style={{ backgroundColor: bg }}
                      />
                    );
                  })}
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[var(--text-muted)]">
                  <span>Sep 06 → Dec 04, 2026</span>
                  <div className="flex items-center gap-1.5">
                    <span>Rest</span>
                    <span className="w-3 h-3 rounded-[3px] bg-[var(--bg-surface)] border border-[var(--border-subtle)]" />
                    <span className="w-3 h-3 rounded-[3px]" style={{ backgroundColor: "rgba(89,174,255,0.28)" }} />
                    <span className="w-3 h-3 rounded-[3px]" style={{ backgroundColor: "rgba(89,174,255,0.55)" }} />
                    <span className="w-3 h-3 rounded-[3px]" style={{ backgroundColor: "rgba(198,250,73,0.65)" }} />
                    <span className="w-3 h-3 rounded-[3px] bg-[#C6FA49]" />
                    <span>Long / Peak</span>
                  </div>
                </div>
                {activeHeatCell && (
                  <div className="p-2.5 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs">
                    <strong>{activeHeatCell.dateLabel}:</strong>{" "}
                    {activeHeatCell.sessions > 0
                      ? `${activeHeatCell.km} km (${activeHeatCell.loadTss} TSS)`
                      : "Rest day — 0 logged sessions"}
                  </div>
                )}
              </div>
            </ChartCard>

            {/* 8. ACWR Trend with Balanced Band */}
            <ChartCard
              title="8. Acute-to-Chronic Workload Ratio (ACWR)"
              subtitle="7-day acute load divided by 28-day chronic baseline"
              badge={`Current ${metrics.acwr.toFixed(2)}`}
              explanation="Dashed reference lines at 0.80 and 1.30 mark the balanced adaptation corridor. Spikes above 1.30 flag rapid workload escalation."
              columns={[
                { key: "dateLabel", label: "Date" },
                { key: "acwr", label: "ACWR" },
                { key: "ctl", label: "CTL" },
                { key: "atl", label: "ATL" },
              ]}
              rows={metrics.ctlAtlSeries}
              exportFilename={`08-acwr-trend-${athlete.id}`}
            >
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={metrics.ctlAtlSeries} margin={{ top: 8, right: 10, left: -16, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" vertical={false} />
                    <XAxis dataKey="dateLabel" stroke="var(--text-muted)" fontSize={11} tickLine={false} minTickGap={22} />
                    <YAxis stroke="var(--text-muted)" fontSize={11} tickLine={false} domain={[0.4, 1.6]} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "var(--tooltip-bg)",
                        border: "1px solid var(--border-strong)",
                        borderRadius: "10px",
                        fontSize: "12px",
                      }}
                    />
                    <ReferenceLine y={1.3} stroke="#FF7547" strokeDasharray="4 4" />
                    <ReferenceLine y={0.8} stroke="#59AEFF" strokeDasharray="4 4" />
                    <Line type="monotone" dataKey="acwr" name="ACWR" stroke="#C6FA49" strokeWidth={2.5} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </ChartCard>

            {/* 9. Elevation Gain Chart */}
            <ChartCard
              title="9. Elevation Gain by Session"
              subtitle="Vertical climbing (meters) per run — indoor treadmill sessions record 0 m"
              badge={`+${metrics.totalElevationM} m`}
              explanation="Highlights hilly outdoor road loops versus flat track intervals and zero-elevation treadmill runs."
              columns={[
                { key: "dateLabel", label: "Date" },
                { key: "title", label: "Session" },
                { key: "elevationM", label: "Elevation (m)" },
                { key: "surface", label: "Surface" },
              ]}
              rows={metrics.inRange.slice(0, 20).reverse()}
              exportFilename={`09-elevation-${athlete.id}`}
            >
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={[...metrics.inRange].reverse().slice(-20)}
                    margin={{ top: 8, right: 10, left: -16, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" vertical={false} />
                    <XAxis dataKey="dateLabel" stroke="var(--text-muted)" fontSize={11} tickLine={false} minTickGap={16} />
                    <YAxis stroke="var(--text-muted)" fontSize={11} tickLine={false} unit=" m" />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "var(--tooltip-bg)",
                        border: "1px solid var(--border-strong)",
                        borderRadius: "10px",
                        fontSize: "12px",
                      }}
                    />
                    <Bar dataKey="elevationM" name="Elevation (m)" fill="#FF7547" radius={[5, 5, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </ChartCard>

            {/* 10. Workout Duration Histogram */}
            <ChartCard
              title="10. Session Duration Distribution"
              subtitle="Count of runs grouped by time on feet"
              badge={`${metrics.sessions} sessions`}
              explanation="Shows whether training leans toward short frequent runs (<45m) or sustained 60–90m+ endurance efforts."
              columns={[
                { key: "bucket", label: "Duration Bucket" },
                { key: "count", label: "Sessions" },
                { key: "totalKm", label: "Total Distance (km)" },
              ]}
              rows={metrics.durationHistogram}
              exportFilename={`10-duration-histogram-${athlete.id}`}
            >
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={metrics.durationHistogram} margin={{ top: 8, right: 10, left: -16, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" vertical={false} />
                    <XAxis dataKey="bucket" stroke="var(--text-muted)" fontSize={11} tickLine={false} />
                    <YAxis stroke="var(--text-muted)" fontSize={11} tickLine={false} allowDecimals={false} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "var(--tooltip-bg)",
                        border: "1px solid var(--border-strong)",
                        borderRadius: "10px",
                        fontSize: "12px",
                      }}
                    />
                    <Bar dataKey="count" name="Sessions" fill="#A78BFA" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </ChartCard>

            {/* 11. Running Surface Distribution */}
            <ChartCard
              title="11. Running Surface Breakdown"
              subtitle="Volume across Road, Track, and Treadmill sessions"
              badge={`${metrics.surfaceDistribution.length} surfaces`}
              explanation="Separating track speedwork and zero-incline treadmill sessions from rolling outdoor roads helps contextualize pace shifts."
              columns={[
                { key: "surface", label: "Surface" },
                { key: "count", label: "Sessions" },
                { key: "km", label: "Distance (km)" },
                { key: "pct", label: "Share (%)" },
              ]}
              rows={metrics.surfaceDistribution}
              exportFilename={`11-surface-mix-${athlete.id}`}
            >
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={metrics.surfaceDistribution} margin={{ top: 8, right: 10, left: -16, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" vertical={false} />
                    <XAxis dataKey="surface" stroke="var(--text-muted)" fontSize={11} tickLine={false} />
                    <YAxis stroke="var(--text-muted)" fontSize={11} tickLine={false} unit=" km" />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "var(--tooltip-bg)",
                        border: "1px solid var(--border-strong)",
                        borderRadius: "10px",
                        fontSize: "12px",
                      }}
                    />
                    <Bar dataKey="km" name="Distance (km)" radius={[6, 6, 0, 0]}>
                      {metrics.surfaceDistribution.map((s) => (
                        <Cell key={s.surface} fill={s.color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </ChartCard>

            {/* 12. Monthly Performance Summary */}
            <ChartCard
              title="12. Monthly Volume & Heart Rate Summary"
              subtitle="Macro block comparison across calendar months in the window"
              badge={`${metrics.monthlySummary.length} mo`}
              explanation="Summarizes total kilometers and average cardiovascular load month-over-month to spot seasonal or macrocycle trends."
              columns={[
                { key: "month", label: "Month" },
                { key: "sessions", label: "Sessions" },
                { key: "km", label: "Distance (km)" },
                { key: "avgHr", label: "Avg HR (bpm)" },
                { key: "elevationM", label: "Elevation (m)" },
              ]}
              rows={metrics.monthlySummary}
              exportFilename={`12-monthly-summary-${athlete.id}`}
            >
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={metrics.monthlySummary} margin={{ top: 8, right: 10, left: -16, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" vertical={false} />
                    <XAxis dataKey="month" stroke="var(--text-muted)" fontSize={11} tickLine={false} />
                    <YAxis yAxisId="left" stroke="#59AEFF" fontSize={11} tickLine={false} unit=" km" />
                    <YAxis yAxisId="right" orientation="right" stroke="#FF7547" fontSize={11} tickLine={false} domain={[120, 180]} unit=" bpm" />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "var(--tooltip-bg)",
                        border: "1px solid var(--border-strong)",
                        borderRadius: "10px",
                        fontSize: "12px",
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: "11px" }} />
                    <Bar yAxisId="left" dataKey="km" name="Distance (km)" fill="#59AEFF" radius={[6, 6, 0, 0]} />
                    <Bar yAxisId="right" dataKey="avgHr" name="Avg HR (bpm)" fill="#FF7547" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </ChartCard>
          </div>
        )}
      </PageReveal>
    </AppShell>
  );
}
