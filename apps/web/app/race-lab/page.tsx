"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Check, Copy, Download, Info, Pause, Play, RotateCcw } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import AppShell from "@/components/AppShell";
import ChartCard from "@/components/charts/ChartCard";
import { PageReveal } from "@/components/motion/MotionPrimitives";
import { useActiveTelemetry } from "@/hooks/useActiveTelemetry";
import {
  computeRaceSimulator,
  formatPaceFromSeconds,
  formatRaceClock,
  PacingStrategy,
  RaceDistanceKey,
} from "@/lib/analytics";

export default function RaceLabPage() {
  const { athlete, metrics, unitSystem } = useActiveTelemetry();

  const [distanceKey, setDistanceKey] = useState<RaceDistanceKey>("half");
  const [customDistanceKm, setCustomDistanceKm] = useState(15);
  const [mode, setMode] = useState<"target_time" | "riegel_from_recent">("riegel_from_recent");
  const [targetMinutes, setTargetMinutes] = useState(98);
  const [recentDistanceKm, setRecentDistanceKm] = useState(10);
  const [recentMinutes, setRecentMinutes] = useState(45);
  const [strategy, setStrategy] = useState<PacingStrategy>("negative");
  const [customSkewPct, setCustomSkewPct] = useState(-3.5);
  const [copied, setCopied] = useState(false);

  // Interactive SVG pacing track simulation state
  const [simRunning, setSimRunning] = useState(false);
  const [simProgress, setSimProgress] = useState(0.35);

  useEffect(() => {
    if (!simRunning) return;
    const id = setInterval(() => {
      setSimProgress((p) => (p >= 1 ? 0 : Math.min(1, p + 0.012)));
    }, 60);
    return () => clearInterval(id);
  }, [simRunning]);

  const result = useMemo(
    () =>
      computeRaceSimulator({
        distanceKey,
        customDistanceKm,
        mode,
        targetTimeSec: targetMinutes * 60,
        recentDistanceKm,
        recentTimeSec: recentMinutes * 60,
        strategy,
        customSkewPct,
      }),
    [distanceKey, customDistanceKm, mode, targetMinutes, recentDistanceKm, recentMinutes, strategy, customSkewPct]
  );

  const handleLoadFromAthlete = () => {
    // Derive an illustrative 10K benchmark from the athlete's threshold pace
    const est10kMin = Math.round((athlete.thresholdPaceSec * 10) / 60);
    setMode("riegel_from_recent");
    setRecentDistanceKm(10);
    setRecentMinutes(est10kMin);
  };

  const handleReset = () => {
    setDistanceKey("half");
    setCustomDistanceKm(15);
    setMode("riegel_from_recent");
    setTargetMinutes(98);
    setRecentDistanceKm(10);
    setRecentMinutes(45);
    setStrategy("negative");
    setCustomSkewPct(-3.5);
    setSimRunning(false);
    setSimProgress(0.35);
  };

  const handleCopySplits = async () => {
    const lines = [
      `Runlytics Race Lab — ${result.distanceKm} km (${strategy} split)`,
      `Predicted Total: ${formatRaceClock(result.predictedTotalSec)} | Avg Pace: ${formatPaceFromSeconds(result.avgPaceSecPerKm, unitSystem)}`,
      ...result.splits.map(
        (s) => `${s.label}: ${formatPaceFromSeconds(s.splitPaceSecPerKm, unitSystem)} | Elapsed ${formatRaceClock(s.cumulativeTimeSec)}`
      ),
    ].join("\n");
    await navigator.clipboard?.writeText(lines).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleExportCsv = () => {
    const header = "km_segment,segment_km,split_pace_sec,split_time_sec,cumulative_time_sec";
    const rows = result.splits.map(
      (s) => `${s.label},${s.segmentKm},${s.splitPaceSecPerKm},${s.splitTimeSec},${s.cumulativeTimeSec}`
    );
    const blob = new Blob([[header, ...rows].join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `runlytics-race-splits-${distanceKey}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Compute simulated marker position along an SVG oval track (cx=180, cy=64, rx=135, ry=42)
  const theta = simProgress * Math.PI * 2 - Math.PI / 2;
  const markerX = 180 + 135 * Math.cos(theta);
  const markerY = 64 + 42 * Math.sin(theta);
  const currentSplitIdx = Math.min(
    result.splits.length - 1,
    Math.floor(simProgress * result.splits.length)
  );
  const activeSplit = result.splits[currentSplitIdx];

  return (
    <AppShell
      title="Race Prediction & Pacing Lab"
      subtitle="Interactive Riegel endurance scaling and kilometer-by-kilometer pacing simulator"
    >
      <PageReveal className="space-y-6">
        {/* Formula & Illustrative Disclaimer */}
        <div className="surface-card p-4 flex items-start gap-3 text-xs text-[var(--text-secondary)]">
          <Info size={16} className="text-[var(--accent-blue)] shrink-0 mt-0.5" />
          <span>
            Uses <strong>Riegel’s endurance formula</strong> (<code className="font-mono">T2 = T1 × (D2 / D1)^1.06</code>) and linear split distribution. Outputs are illustrative pacing simulations assuming steady aerobic conditioning and flat terrain—not guaranteed race-day finishes.
          </span>
        </div>

        {/* Main Interactive Workbench */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Controls Panel */}
          <div className="lg:col-span-5 surface-card p-6 space-y-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-lg font-bold">Simulation Parameters</h2>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleLoadFromAthlete}
                  className="px-2.5 py-1 rounded-lg bg-[var(--accent-lime-soft)] text-[var(--accent-lime-ink)] border border-[var(--border-lime)] text-[11px] font-semibold cursor-pointer"
                >
                  Use {athlete.shortName.split(" ")[0]} ({metrics.avgPaceText.replace(" /km", "")})
                </button>
                <button
                  type="button"
                  onClick={handleReset}
                  aria-label="Reset race simulator"
                  className="p-1.5 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                >
                  <RotateCcw size={14} />
                </button>
              </div>
            </div>

            {/* Target Distance Selector */}
            <div className="space-y-2">
              <span className="text-[11px] font-mono uppercase tracking-wider text-[var(--text-muted)] block">
                Target Race Distance
              </span>
              <div className="grid grid-cols-5 gap-1.5" role="group" aria-label="Target race distance">
                {(
                  [
                    { key: "5k", label: "5K" },
                    { key: "10k", label: "10K" },
                    { key: "half", label: "Half" },
                    { key: "marathon", label: "Full" },
                    { key: "custom", label: "Custom" },
                  ] as const
                ).map((d) => (
                  <button
                    key={d.key}
                    type="button"
                    onClick={() => setDistanceKey(d.key)}
                    aria-pressed={distanceKey === d.key}
                    className={`py-2 rounded-lg text-xs font-mono font-semibold border cursor-pointer ${
                      distanceKey === d.key
                        ? "bg-[#C6FA49] text-[#090D14] border-transparent"
                        : "bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-secondary)]"
                    }`}
                  >
                    {d.label}
                  </button>
                ))}
              </div>
              {distanceKey === "custom" && (
                <div className="pt-1">
                  <div className="flex justify-between text-xs mb-1">
                    <label htmlFor="race-custom-km" className="text-[var(--text-muted)]">Custom Distance</label>
                    <span className="font-mono font-semibold">{customDistanceKm} km</span>
                  </div>
                  <input
                    id="race-custom-km"
                    name="customDistanceKm"
                    type="range"
                    min={1}
                    max={60}
                    step={0.5}
                    value={customDistanceKm}
                    onChange={(e) => setCustomDistanceKm(Number(e.target.value))}
                    className="w-full accent-[#C6FA49]"
                  />
                </div>
              )}
            </div>

            {/* Mode Toggle */}
            <div className="space-y-2">
              <span className="text-[11px] font-mono uppercase tracking-wider text-[var(--text-muted)] block">
                Calculation Basis
              </span>
              <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)]">
                <button
                  type="button"
                  onClick={() => setMode("riegel_from_recent")}
                  className={`py-2 rounded-lg text-xs font-semibold cursor-pointer ${
                    mode === "riegel_from_recent" ? "bg-[var(--bg-elevated-2)] text-[var(--text-primary)]" : "text-[var(--text-muted)]"
                  }`}
                >
                  From Recent Race
                </button>
                <button
                  type="button"
                  onClick={() => setMode("target_time")}
                  className={`py-2 rounded-lg text-xs font-semibold cursor-pointer ${
                    mode === "target_time" ? "bg-[var(--bg-elevated-2)] text-[var(--text-primary)]" : "text-[var(--text-muted)]"
                  }`}
                >
                  Target Finish Time
                </button>
              </div>
            </div>

            {mode === "riegel_from_recent" ? (
              <div className="space-y-4 p-4 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)]">
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <label htmlFor="race-recent-dist" className="text-[var(--text-muted)]">Recent Race Distance</label>
                    <span className="font-mono font-semibold">{recentDistanceKm} km</span>
                  </div>
                  <input
                    id="race-recent-dist"
                    name="recentDistanceKm"
                    type="range"
                    min={3}
                    max={42.2}
                    step={0.5}
                    value={recentDistanceKm}
                    onChange={(e) => setRecentDistanceKm(Number(e.target.value))}
                    className="w-full accent-[#59AEFF]"
                  />
                </div>
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <label htmlFor="race-recent-min" className="text-[var(--text-muted)]">Recent Finish Time</label>
                    <span className="font-mono font-semibold">{formatRaceClock(recentMinutes * 60)}</span>
                  </div>
                  <input
                    id="race-recent-min"
                    name="recentMinutes"
                    type="range"
                    min={12}
                    max={260}
                    step={1}
                    value={recentMinutes}
                    onChange={(e) => setRecentMinutes(Number(e.target.value))}
                    className="w-full accent-[#C6FA49]"
                  />
                </div>
              </div>
            ) : (
              <div className="space-y-2 p-4 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)]">
                <div className="flex justify-between text-xs mb-1">
                  <label htmlFor="race-target-min" className="text-[var(--text-muted)]">Goal Finish Time</label>
                  <span className="font-mono font-semibold">{formatRaceClock(targetMinutes * 60)}</span>
                </div>
                <input
                  id="race-target-min"
                  name="targetMinutes"
                  type="range"
                  min={14}
                  max={340}
                  step={1}
                  value={targetMinutes}
                  onChange={(e) => setTargetMinutes(Number(e.target.value))}
                  className="w-full accent-[#C6FA49]"
                />
              </div>
            )}

            {/* Pacing Strategy */}
            <div className="space-y-2">
              <span className="text-[11px] font-mono uppercase tracking-wider text-[var(--text-muted)] block">
                Pacing Strategy
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                {(
                  [
                    { key: "even", label: "Even" },
                    { key: "negative", label: "Negative" },
                    { key: "positive", label: "Positive" },
                    { key: "custom", label: "Custom" },
                  ] as const
                ).map((st) => (
                  <button
                    key={st.key}
                    type="button"
                    onClick={() => setStrategy(st.key)}
                    aria-pressed={strategy === st.key}
                    className={`py-2 rounded-lg text-xs font-semibold border cursor-pointer ${
                      strategy === st.key
                        ? "bg-[var(--accent-blue-soft)] text-[var(--accent-blue)] border-[var(--accent-blue)]/40"
                        : "bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-secondary)]"
                    }`}
                  >
                    {st.label}
                  </button>
                ))}
              </div>
              {strategy === "custom" && (
                <div className="pt-2">
                  <div className="flex justify-between text-xs mb-1">
                    <label htmlFor="race-skew" className="text-[var(--text-muted)]">
                      Split Skew (Negative = faster finish)
                    </label>
                    <span className="font-mono font-semibold">{customSkewPct > 0 ? "+" : ""}{customSkewPct}%</span>
                  </div>
                  <input
                    id="race-skew"
                    name="customSkewPct"
                    type="range"
                    min={-8}
                    max={8}
                    step={0.5}
                    value={customSkewPct}
                    onChange={(e) => setCustomSkewPct(Number(e.target.value))}
                    className="w-full accent-[#FF7547]"
                  />
                </div>
              )}
            </div>

            <div className="flex items-center gap-2 pt-2 border-t border-[var(--border-subtle)]">
              <button
                type="button"
                onClick={handleCopySplits}
                className="flex-1 py-2.5 px-3 rounded-xl bg-[var(--bg-elevated-2)] border border-[var(--border-subtle)] text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                {copied ? <Check size={14} className="text-[var(--accent-lime-ink)]" /> : <Copy size={14} />}
                {copied ? "Copied Splits" : "Copy Splits"}
              </button>
              <button
                type="button"
                onClick={handleExportCsv}
                className="flex-1 py-2.5 px-3 rounded-xl bg-[#C6FA49] text-[#090D14] text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Download size={14} /> Export CSV
              </button>
            </div>
          </div>

          {/* Outputs & Animated Track Simulation */}
          <div className="lg:col-span-7 space-y-6">
            <div className="surface-card p-6 space-y-5">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div>
                  <span className="text-[10px] font-mono uppercase text-[var(--text-muted)] block">
                    Predicted Finish
                  </span>
                  <strong className="font-display text-2xl sm:text-3xl font-bold tabular-nums text-[var(--accent-lime-ink)]">
                    {formatRaceClock(result.predictedTotalSec)}
                  </strong>
                </div>
                <div>
                  <span className="text-[10px] font-mono uppercase text-[var(--text-muted)] block">
                    Required Avg Pace
                  </span>
                  <strong className="font-display text-2xl font-bold tabular-nums">
                    {formatPaceFromSeconds(result.avgPaceSecPerKm, unitSystem)}
                  </strong>
                </div>
                <div>
                  <span className="text-[10px] font-mono uppercase text-[var(--text-muted)] block">
                    1st Half / 2nd Half
                  </span>
                  <strong className="font-mono text-sm font-bold tabular-nums block mt-1">
                    {formatRaceClock(result.firstHalfTimeSec)} / {formatRaceClock(result.secondHalfTimeSec)}
                  </strong>
                </div>
                <div>
                  <span className="text-[10px] font-mono uppercase text-[var(--text-muted)] block">
                    Half Split Delta
                  </span>
                  <strong
                    className="font-mono text-lg font-bold tabular-nums block mt-0.5"
                    style={{ color: result.halfDiffSec <= 0 ? "var(--accent-lime-ink)" : "var(--accent-orange)" }}
                  >
                    {result.halfDiffSec <= 0 ? "" : "+"}
                    {result.halfDiffSec}s
                  </strong>
                </div>
              </div>

              {/* Animated SVG Oval Simulation */}
              <div className="p-4 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[11px] font-mono uppercase tracking-wider text-[var(--text-muted)]">
                    Illustrative Race Pacing Simulation ({Math.round(simProgress * 100)}%)
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setSimRunning((v) => !v)}
                      className="px-3 py-1 rounded-lg bg-[#C6FA49] text-[#090D14] text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                    >
                      {simRunning ? <Pause size={12} /> : <Play size={12} />}
                      {simRunning ? "Pause" : "Simulate"}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setSimRunning(false);
                        setSimProgress(0);
                      }}
                      className="px-2.5 py-1 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-xs cursor-pointer"
                    >
                      Reset
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
                  <div className="sm:col-span-8">
                    <svg viewBox="0 0 360 128" className="w-full h-auto" aria-label="Simulated race oval progress">
                      <ellipse
                        cx="180"
                        cy="64"
                        rx="135"
                        ry="42"
                        fill="none"
                        stroke="var(--border-strong)"
                        strokeWidth="8"
                      />
                      <ellipse
                        cx="180"
                        cy="64"
                        rx="135"
                        ry="42"
                        fill="none"
                        stroke="#59AEFF"
                        strokeWidth="2"
                        strokeDasharray="4 4"
                      />
                      <circle cx={markerX} cy={markerY} r="8" fill="#C6FA49" stroke="#090D14" strokeWidth="2" />
                    </svg>
                  </div>
                  <div className="sm:col-span-4 space-y-1 font-mono text-xs">
                    <div className="text-[var(--text-muted)]">Current Split:</div>
                    <div className="text-base font-bold text-[var(--text-primary)]">{activeSplit?.label}</div>
                    <div className="text-[var(--accent-lime-ink)]">
                      {activeSplit ? formatPaceFromSeconds(activeSplit.splitPaceSecPerKm, unitSystem) : "--"}
                    </div>
                    <div className="text-[var(--text-secondary)]">
                      Elapsed: {activeSplit ? formatRaceClock(activeSplit.cumulativeTimeSec) : "--"}
                    </div>
                  </div>
                </div>
              </div>

              {/* Riegel Equivalent Distances */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
                {result.otherDistances.map((d) => (
                  <div
                    key={d.key}
                    className="p-3 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-center"
                  >
                    <span className="text-[10px] font-mono uppercase text-[var(--text-muted)] block">{d.label}</span>
                    <strong className="font-mono text-sm font-bold tabular-nums block mt-0.5">
                      {formatRaceClock(d.timeSec)}
                    </strong>
                    <span className="text-[11px] font-mono text-[var(--text-muted)]">
                      {formatPaceFromSeconds(d.paceSec, unitSystem)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Split Chart & Table */}
            <ChartCard
              title="Kilometer Split Plan"
              subtitle={`Exact split times summing to ${formatRaceClock(result.predictedTotalSec)}`}
              badge={`${result.splits.length} segments`}
              explanation="Even splits maintain steady energy output; negative splits open conservatively (~3.5% slower) and finish fast to reduce late-race fatigue."
              columns={[
                { key: "label", label: "Split" },
                { key: "pace", label: "Target Pace" },
                { key: "splitTime", label: "Segment Time" },
                { key: "elapsed", label: "Cumulative Elapsed" },
              ]}
              rows={result.splits.map((s) => ({
                label: s.label,
                pace: formatPaceFromSeconds(s.splitPaceSecPerKm, unitSystem),
                splitTime: formatRaceClock(s.splitTimeSec),
                elapsed: formatRaceClock(s.cumulativeTimeSec),
              }))}
              exportFilename={`race-lab-splits-${distanceKey}`}
            >
              <div className="h-60 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={result.splits} margin={{ top: 8, right: 10, left: -14, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" vertical={false} />
                    <XAxis dataKey="label" stroke="var(--text-muted)" fontSize={10} tickLine={false} minTickGap={12} />
                    <YAxis
                      stroke="var(--text-muted)"
                      fontSize={11}
                      tickLine={false}
                      domain={["auto", "auto"]}
                      tickFormatter={(v) => formatPaceFromSeconds(Number(v), unitSystem).replace(/ \/km| \/mi/, "")}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "var(--tooltip-bg)",
                        border: "1px solid var(--border-strong)",
                        borderRadius: "10px",
                        fontSize: "12px",
                      }}
                      formatter={(val) => [formatPaceFromSeconds(Number(val), unitSystem), "Split Pace"]}
                    />
                    <ReferenceLine y={result.avgPaceSecPerKm} stroke="#59AEFF" strokeDasharray="4 4" />
                    <Bar dataKey="splitPaceSecPerKm" name="Split Pace" fill="#C6FA49" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </ChartCard>
          </div>
        </div>
      </PageReveal>
    </AppShell>
  );
}
