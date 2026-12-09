"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Download,
  LayoutGrid,
  List,
  Plus,
  Search,
  X,
} from "lucide-react";
import AppShell from "@/components/AppShell";
import { PageReveal } from "@/components/motion/MotionPrimitives";
import { useActiveTelemetry } from "@/hooks/useActiveTelemetry";
import {
  activitiesToCsv,
  formatDistance,
  formatDuration,
  formatPaceFromSeconds,
} from "@/lib/analytics";
import { SurfaceType, TrainingActivity, WorkoutType } from "@/lib/training-scenarios";
import { useStore } from "@/store/useStore";

export default function ActivitiesPage() {
  const { athlete, athleteRuns, metrics, unitSystem } = useActiveTelemetry();
  const { addDemoActivity, isAuthenticated, createBackendActivity } = useStore();

  const [search, setSearch] = useState("");
  const [workoutFilter, setWorkoutFilter] = useState<"All" | WorkoutType>("All");
  const [surfaceFilter, setSurfaceFilter] = useState<"All" | SurfaceType>("All");
  const [distanceFilter, setDistanceFilter] = useState<"All" | "short" | "medium" | "long">("All");
  const [sortBy, setSortBy] = useState<"recent" | "distance" | "pace" | "hr" | "elevation">("recent");
  const [viewMode, setViewMode] = useState<"table" | "grid">("table");
  const [visibleCount, setVisibleCount] = useState(18);
  const [drawerRun, setDrawerRun] = useState<TrainingActivity | null>(null);
  const [scopeWindow, setScopeWindow] = useState<"window" | "all90">("window");

  // Manual run modal
  const [showAddModal, setShowAddModal] = useState(false);
  const [manualTitle, setManualTitle] = useState("Morning Aerobic Run");
  const [manualType, setManualType] = useState<WorkoutType>("Easy");
  const [manualSurface, setManualSurface] = useState<SurfaceType>("Road");
  const [manualKm, setManualKm] = useState("8.0");
  const [manualMin, setManualMin] = useState("42");
  const [manualHr, setManualHr] = useState("146");
  const [manualElev, setManualElev] = useState("45");

  const basePool = scopeWindow === "window" ? metrics.inRange : athleteRuns;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = basePool.filter((r) => {
      if (workoutFilter !== "All" && r.workoutType !== workoutFilter) return false;
      if (surfaceFilter !== "All" && r.surface !== surfaceFilter) return false;
      if (distanceFilter === "short" && r.km >= 7) return false;
      if (distanceFilter === "medium" && (r.km < 7 || r.km >= 14)) return false;
      if (distanceFilter === "long" && r.km < 14) return false;
      if (
        q &&
        !r.title.toLowerCase().includes(q) &&
        !r.workoutType.toLowerCase().includes(q) &&
        !r.surface.toLowerCase().includes(q) &&
        !r.scenarioId.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });

    const sorted = [...list];
    if (sortBy === "recent") sorted.sort((a, b) => a.dayOffset - b.dayOffset);
    else if (sortBy === "distance") sorted.sort((a, b) => b.km - a.km);
    else if (sortBy === "pace") sorted.sort((a, b) => a.paceSecPerKm - b.paceSecPerKm);
    else if (sortBy === "hr") sorted.sort((a, b) => b.hr - a.hr);
    else if (sortBy === "elevation") sorted.sort((a, b) => b.elevationM - a.elevationM);
    return sorted;
  }, [basePool, search, workoutFilter, surfaceFilter, distanceFilter, sortBy]);

  const visibleRuns = filtered.slice(0, visibleCount);

  const handleLogRun = async (e: React.FormEvent) => {
    e.preventDefault();
    const kmVal = Math.max(0.5, parseFloat(manualKm) || 5);
    const minVal = Math.max(5, parseFloat(manualMin) || 30);
    const hrVal = Math.max(90, Math.min(220, parseInt(manualHr, 10) || 145));
    const elevVal = Math.max(0, parseInt(manualElev, 10) || 0);
    const paceSec = Math.round((minVal * 60) / kmVal);
    const speedKmh = kmVal / (minVal / 60);
    const loadTss = Math.round(minVal * speedKmh * (hrVal / athlete.maxHr) * 0.14 * 10) / 10;

    addDemoActivity({
      athleteId: athlete.id,
      dayOffset: 0,
      isoDate: "2026-12-04",
      dateLabel: "Dec 04",
      title: manualTitle.trim() || "Logged Run",
      scenarioId: "RL-05",
      scenarioCategory: "Volume Block",
      workoutType: manualType,
      surface: manualSurface,
      km: Math.round(kmVal * 10) / 10,
      minutes: Math.round(minVal),
      paceSecPerKm: paceSec,
      elevationM: manualSurface === "Treadmill" ? 0 : elevVal,
      hr: hrVal,
      loadTss,
      notes: "Manually logged training session.",
    });

    if (isAuthenticated) {
      await createBackendActivity({
        title: manualTitle.trim() || "Logged Run",
        started_at: new Date().toISOString(),
        distance_m: kmVal * 1000,
        duration_s: Math.round(minVal * 60),
        avg_heart_rate: hrVal,
      });
    }

    setShowAddModal(false);
  };

  const handleExportCsv = () => {
    const csv = activitiesToCsv(filtered);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `runlytics-activities-${athlete.id}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <AppShell
      title="Activity Explorer"
      subtitle={`${filtered.length} matching sessions for ${athlete.shortName} (${scopeWindow === "window" ? metrics.range : "Full 90D Archive"})`}
    >
      <PageReveal className="space-y-5">
        {/* Controls Toolbar */}
        <div className="surface-card p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="relative flex-1 min-w-[220px] max-w-md">
              <label htmlFor="activity-search" className="sr-only">
                Search activities
              </label>
              <Search
                size={15}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)] pointer-events-none"
              />
              <input
                id="activity-search"
                name="activitySearch"
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search runs, workout type, surface, or scenario..."
                className="w-full h-10 pl-9 pr-9 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-strong)] text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                >
                  <X size={15} />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-0.5 text-xs">
                <button
                  type="button"
                  onClick={() => setScopeWindow("window")}
                  className={`px-3 py-1.5 rounded-lg font-medium cursor-pointer ${
                    scopeWindow === "window" ? "bg-[var(--bg-elevated-2)] text-[var(--text-primary)]" : "text-[var(--text-muted)]"
                  }`}
                >
                  Active ({metrics.range})
                </button>
                <button
                  type="button"
                  onClick={() => setScopeWindow("all90")}
                  className={`px-3 py-1.5 rounded-lg font-medium cursor-pointer ${
                    scopeWindow === "all90" ? "bg-[var(--bg-elevated-2)] text-[var(--text-primary)]" : "text-[var(--text-muted)]"
                  }`}
                >
                  All 90D ({athleteRuns.length})
                </button>
              </div>

              <button
                type="button"
                onClick={handleExportCsv}
                className="h-9 px-3 rounded-xl bg-[var(--bg-elevated-2)] border border-[var(--border-subtle)] text-xs font-semibold inline-flex items-center gap-1.5 hover:border-[var(--border-strong)] cursor-pointer"
              >
                <Download size={14} /> CSV
              </button>

              <button
                type="button"
                onClick={() => setShowAddModal(true)}
                className="h-9 px-3.5 rounded-xl bg-[#C6FA49] text-[#090D14] text-xs font-semibold inline-flex items-center gap-1.5 hover:brightness-95 cursor-pointer"
              >
                <Plus size={14} /> Log Run
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[var(--border-subtle)]">
            <div className="flex flex-wrap items-center gap-2.5">
              <div>
                <label htmlFor="filter-workout-type" className="sr-only">
                  Filter workout type
                </label>
                <select
                  id="filter-workout-type"
                  name="workoutType"
                  value={workoutFilter}
                  onChange={(e) => setWorkoutFilter(e.target.value as "All" | WorkoutType)}
                  className="h-9 px-3 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs font-medium"
                >
                  <option value="All">All Types</option>
                  <option value="Easy">Easy</option>
                  <option value="Long">Long</option>
                  <option value="Tempo">Tempo</option>
                  <option value="Intervals">Intervals</option>
                  <option value="Recovery">Recovery</option>
                  <option value="Race">Race</option>
                </select>
              </div>

              <div>
                <label htmlFor="filter-surface" className="sr-only">
                  Filter surface
                </label>
                <select
                  id="filter-surface"
                  name="surface"
                  value={surfaceFilter}
                  onChange={(e) => setSurfaceFilter(e.target.value as "All" | SurfaceType)}
                  className="h-9 px-3 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs font-medium"
                >
                  <option value="All">All Surfaces</option>
                  <option value="Road">Road</option>
                  <option value="Track">Track</option>
                  <option value="Treadmill">Treadmill</option>
                </select>
              </div>

              <div>
                <label htmlFor="filter-distance" className="sr-only">
                  Filter distance
                </label>
                <select
                  id="filter-distance"
                  name="distanceFilter"
                  value={distanceFilter}
                  onChange={(e) => setDistanceFilter(e.target.value as "All" | "short" | "medium" | "long")}
                  className="h-9 px-3 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs font-medium"
                >
                  <option value="All">Any Distance</option>
                  <option value="short">Short (&lt; 7 km)</option>
                  <option value="medium">Medium (7–14 km)</option>
                  <option value="long">Long (14+ km)</option>
                </select>
              </div>

              <div>
                <label htmlFor="sort-activities" className="sr-only">
                  Sort activities
                </label>
                <select
                  id="sort-activities"
                  name="sortBy"
                  value={sortBy}
                  onChange={(e) =>
                    setSortBy(e.target.value as "recent" | "distance" | "pace" | "hr" | "elevation")
                  }
                  className="h-9 px-3 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs font-medium"
                >
                  <option value="recent">Sort: Most Recent</option>
                  <option value="distance">Sort: Longest Distance</option>
                  <option value="pace">Sort: Fastest Pace</option>
                  <option value="hr">Sort: Highest HR</option>
                  <option value="elevation">Sort: Highest Climb</option>
                </select>
              </div>
            </div>

            <div className="inline-flex rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-0.5">
              <button
                type="button"
                onClick={() => setViewMode("table")}
                aria-label="Table view"
                aria-pressed={viewMode === "table"}
                className={`px-2.5 py-1.5 rounded-md text-xs inline-flex items-center gap-1 cursor-pointer ${
                  viewMode === "table" ? "bg-[var(--bg-elevated-2)] font-semibold" : "text-[var(--text-muted)]"
                }`}
              >
                <List size={14} /> Table
              </button>
              <button
                type="button"
                onClick={() => setViewMode("grid")}
                aria-label="Grid view"
                aria-pressed={viewMode === "grid"}
                className={`px-2.5 py-1.5 rounded-md text-xs inline-flex items-center gap-1 cursor-pointer ${
                  viewMode === "grid" ? "bg-[var(--bg-elevated-2)] font-semibold" : "text-[var(--text-muted)]"
                }`}
              >
                <LayoutGrid size={14} /> Grid
              </button>
            </div>
          </div>
        </div>

        {/* Empty State */}
        {filtered.length === 0 ? (
          <div className="surface-card p-10 text-center space-y-3">
            <h2 className="font-display text-lg font-bold">No matching runs found</h2>
            <p className="text-sm text-[var(--text-secondary)]">
              Clear your search query or relax workout/distance filters to inspect all {basePool.length} sessions.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setWorkoutFilter("All");
                setSurfaceFilter("All");
                setDistanceFilter("All");
              }}
              className="px-4 py-2 rounded-lg bg-[#C6FA49] text-[#090D14] text-xs font-semibold cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : viewMode === "table" ? (
          <div className="surface-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm tabular-nums">
                <thead className="bg-[var(--bg-surface)] border-b border-[var(--border-subtle)] text-[var(--text-muted)] font-mono uppercase text-[10px] tracking-wider">
                  <tr>
                    <th className="py-3 px-4">Date</th>
                    <th className="py-3 px-4">Session</th>
                    <th className="py-3 px-4">Type</th>
                    <th className="py-3 px-4">Surface</th>
                    <th className="py-3 px-4">Distance</th>
                    <th className="py-3 px-4">Duration</th>
                    <th className="py-3 px-4">Pace</th>
                    <th className="py-3 px-4">Avg HR</th>
                    <th className="py-3 px-4">Climb</th>
                    <th className="py-3 px-4 text-right">Inspect</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)]">
                  {visibleRuns.map((run) => (
                    <tr
                      key={run.id}
                      onClick={() => setDrawerRun(run)}
                      className="hover:bg-[var(--bg-elevated-2)]/60 transition-colors cursor-pointer"
                    >
                      <td className="py-3 px-4 font-mono text-xs text-[var(--text-secondary)] whitespace-nowrap">
                        {run.dateLabel}
                      </td>
                      <td className="py-3 px-4 font-semibold text-[var(--text-primary)]">{run.title}</td>
                      <td className="py-3 px-4">
                        <span className="px-2 py-0.5 rounded-full text-[11px] font-mono bg-[var(--bg-surface)] border border-[var(--border-subtle)]">
                          {run.workoutType}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-xs text-[var(--text-secondary)]">{run.surface}</td>
                      <td className="py-3 px-4 font-mono font-semibold">{formatDistance(run.km, unitSystem)}</td>
                      <td className="py-3 px-4 font-mono text-[var(--text-secondary)]">{formatDuration(run.minutes)}</td>
                      <td className="py-3 px-4 font-mono">{formatPaceFromSeconds(run.paceSecPerKm, unitSystem)}</td>
                      <td className="py-3 px-4 font-mono text-[var(--text-secondary)]">{run.hr} bpm</td>
                      <td className="py-3 px-4 font-mono text-[var(--text-secondary)]">+{run.elevationM} m</td>
                      <td className="py-3 px-4 text-right" onClick={(e) => e.stopPropagation()}>
                        <Link
                          href={`/activities/${run.id}`}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-lime-ink)] hover:underline"
                        >
                          Open <ArrowRight size={12} />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {visibleRuns.map((run) => (
              <button
                key={run.id}
                type="button"
                onClick={() => setDrawerRun(run)}
                className="surface-card p-5 text-left hover:border-[var(--border-strong)] transition-colors space-y-3 cursor-pointer"
              >
                <div className="flex items-center justify-between text-[11px] font-mono text-[var(--text-muted)]">
                  <span>
                    {run.dateLabel} • {run.surface}
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-[var(--bg-surface)] border border-[var(--border-subtle)]">
                    {run.workoutType}
                  </span>
                </div>
                <div className="font-display text-base font-bold text-[var(--text-primary)]">{run.title}</div>
                <div className="grid grid-cols-3 gap-2 pt-2 border-t border-[var(--border-subtle)] text-xs font-mono tabular-nums">
                  <div>
                    <span className="text-[10px] text-[var(--text-muted)] block">Dist</span>
                    <strong>{formatDistance(run.km, unitSystem)}</strong>
                  </div>
                  <div>
                    <span className="text-[10px] text-[var(--text-muted)] block">Pace</span>
                    <strong>{formatPaceFromSeconds(run.paceSecPerKm, unitSystem).replace(/ \/km| \/mi/, "")}</strong>
                  </div>
                  <div>
                    <span className="text-[10px] text-[var(--text-muted)] block">HR</span>
                    <strong>{run.hr} bpm</strong>
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}

        {/* Pagination / Load More */}
        {filtered.length > visibleCount && (
          <div className="flex items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => setVisibleCount((c) => c + 18)}
              className="px-4 py-2 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-strong)] text-xs font-semibold hover:border-[var(--accent-lime)] cursor-pointer"
            >
              Show More ({filtered.length - visibleCount} remaining)
            </button>
            <button
              type="button"
              onClick={() => setVisibleCount(filtered.length)}
              className="px-4 py-2 rounded-xl text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              Show All {filtered.length}
            </button>
          </div>
        )}
      </PageReveal>

      {/* Slide-in Activity Detail Drawer */}
      <AnimatePresence>
        {drawerRun && (
          <div
            className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex justify-end"
            role="dialog"
            aria-modal="true"
            aria-label={`Activity details for ${drawerRun.title}`}
            onClick={() => setDrawerRun(null)}
          >
            <motion.aside
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md bg-[var(--bg-surface)] border-l border-[var(--border-subtle)] h-full p-6 overflow-y-auto flex flex-col justify-between gap-6"
            >
              <div className="space-y-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="text-[11px] font-mono uppercase tracking-wider text-[var(--accent-lime-ink)]">
                      {drawerRun.id} • {drawerRun.dateLabel}
                    </span>
                    <h2 className="font-display text-xl font-bold mt-1">{drawerRun.title}</h2>
                    <p className="text-xs text-[var(--text-muted)] mt-0.5">
                      {drawerRun.workoutType} • {drawerRun.surface}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setDrawerRun(null)}
                    aria-label="Close detail drawer"
                    className="w-8 h-8 rounded-lg bg-[var(--bg-elevated)] inline-flex items-center justify-center cursor-pointer"
                  >
                    <X size={16} />
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)]">
                    <span className="text-[10px] font-mono uppercase text-[var(--text-muted)] block">Distance</span>
                    <strong className="font-display text-xl font-bold tabular-nums">
                      {formatDistance(drawerRun.km, unitSystem)}
                    </strong>
                  </div>
                  <div className="p-3.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)]">
                    <span className="text-[10px] font-mono uppercase text-[var(--text-muted)] block">Duration</span>
                    <strong className="font-display text-xl font-bold tabular-nums">
                      {formatDuration(drawerRun.minutes)}
                    </strong>
                  </div>
                  <div className="p-3.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)]">
                    <span className="text-[10px] font-mono uppercase text-[var(--text-muted)] block">Avg Pace</span>
                    <strong className="font-display text-xl font-bold tabular-nums">
                      {formatPaceFromSeconds(drawerRun.paceSecPerKm, unitSystem)}
                    </strong>
                  </div>
                  <div className="p-3.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)]">
                    <span className="text-[10px] font-mono uppercase text-[var(--text-muted)] block">Avg HR</span>
                    <strong className="font-display text-xl font-bold tabular-nums">{drawerRun.hr} bpm</strong>
                  </div>
                  <div className="p-3.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)]">
                    <span className="text-[10px] font-mono uppercase text-[var(--text-muted)] block">Elevation</span>
                    <strong className="font-display text-xl font-bold tabular-nums">+{drawerRun.elevationM} m</strong>
                  </div>
                  <div className="p-3.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)]">
                    <span className="text-[10px] font-mono uppercase text-[var(--text-muted)] block">Load Proxy</span>
                    <strong className="font-display text-xl font-bold tabular-nums">{drawerRun.loadTss} TSS</strong>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] space-y-1.5">
                  <span className="text-[11px] font-mono uppercase text-[var(--text-muted)] block">Session Context</span>
                  <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{drawerRun.notes}</p>
                </div>

                <div className="p-3.5 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-xs text-[var(--text-muted)]">
                  Summary telemetry record — point-level GPS track streams are omitted from synthetic logs rather than fabricated.
                </div>
              </div>

              <div className="space-y-2.5 pt-4 border-t border-[var(--border-subtle)]">
                <Link
                  href={`/activities/${drawerRun.id}`}
                  className="w-full py-3 rounded-xl bg-[#C6FA49] text-[#090D14] font-semibold text-sm inline-flex items-center justify-center gap-2 hover:brightness-95"
                >
                  Open Full Session Page
                  <ArrowRight size={15} />
                </Link>
                <Link
                  href={`/scenarios/${drawerRun.scenarioId}`}
                  className="w-full py-2.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-xs font-medium inline-flex items-center justify-center"
                >
                  View Linked Scenario ({drawerRun.scenarioId})
                </Link>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Manual Run Logger Modal */}
      {showAddModal && (
        <div
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Log a running session"
        >
          <div className="w-full max-w-md surface-card p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold">Log Run Session</h2>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                aria-label="Close modal"
                className="w-8 h-8 rounded-lg bg-[var(--bg-elevated-2)] inline-flex items-center justify-center cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleLogRun} className="space-y-3.5">
              <div>
                <label htmlFor="manual-run-title" className="block text-xs font-medium text-[var(--text-muted)] mb-1">
                  Title
                </label>
                <input
                  id="manual-run-title"
                  name="title"
                  type="text"
                  value={manualTitle}
                  onChange={(e) => setManualTitle(e.target.value)}
                  required
                  className="w-full h-10 px-3 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-strong)] text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="manual-run-type" className="block text-xs font-medium text-[var(--text-muted)] mb-1">
                    Workout Type
                  </label>
                  <select
                    id="manual-run-type"
                    name="workoutType"
                    value={manualType}
                    onChange={(e) => setManualType(e.target.value as WorkoutType)}
                    className="w-full h-10 px-3 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-strong)] text-sm"
                  >
                    <option value="Easy">Easy</option>
                    <option value="Long">Long</option>
                    <option value="Tempo">Tempo</option>
                    <option value="Intervals">Intervals</option>
                    <option value="Recovery">Recovery</option>
                    <option value="Race">Race</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="manual-run-surface" className="block text-xs font-medium text-[var(--text-muted)] mb-1">
                    Surface
                  </label>
                  <select
                    id="manual-run-surface"
                    name="surface"
                    value={manualSurface}
                    onChange={(e) => setManualSurface(e.target.value as SurfaceType)}
                    className="w-full h-10 px-3 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-strong)] text-sm"
                  >
                    <option value="Road">Road</option>
                    <option value="Track">Track</option>
                    <option value="Treadmill">Treadmill</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="manual-run-km" className="block text-xs font-medium text-[var(--text-muted)] mb-1">
                    Distance (km)
                  </label>
                  <input
                    id="manual-run-km"
                    name="km"
                    type="number"
                    step="0.1"
                    min="0.5"
                    value={manualKm}
                    onChange={(e) => setManualKm(e.target.value)}
                    required
                    className="w-full h-10 px-3 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-strong)] text-sm font-mono"
                  />
                </div>
                <div>
                  <label htmlFor="manual-run-min" className="block text-xs font-medium text-[var(--text-muted)] mb-1">
                    Duration (min)
                  </label>
                  <input
                    id="manual-run-min"
                    name="minutes"
                    type="number"
                    min="5"
                    value={manualMin}
                    onChange={(e) => setManualMin(e.target.value)}
                    required
                    className="w-full h-10 px-3 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-strong)] text-sm font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="manual-run-hr" className="block text-xs font-medium text-[var(--text-muted)] mb-1">
                    Avg HR (bpm)
                  </label>
                  <input
                    id="manual-run-hr"
                    name="hr"
                    type="number"
                    min="80"
                    max="220"
                    value={manualHr}
                    onChange={(e) => setManualHr(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-strong)] text-sm font-mono"
                  />
                </div>
                <div>
                  <label htmlFor="manual-run-elev" className="block text-xs font-medium text-[var(--text-muted)] mb-1">
                    Elevation (m)
                  </label>
                  <input
                    id="manual-run-elev"
                    name="elevation"
                    type="number"
                    min="0"
                    value={manualElev}
                    onChange={(e) => setManualElev(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-strong)] text-sm font-mono"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-[#C6FA49] text-[#090D14] font-semibold text-sm hover:brightness-95 cursor-pointer"
              >
                Save Session
              </button>
            </form>
          </div>
        </div>
      )}
    </AppShell>
  );
}
