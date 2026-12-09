"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Check, FlaskConical, Search, Sparkles, X } from "lucide-react";
import AppShell from "@/components/AppShell";
import { PageReveal } from "@/components/motion/MotionPrimitives";
import {
  ATHLETE_PROFILES,
  ScenarioCategory,
  TRAINING_SCENARIOS,
} from "@/lib/training-scenarios";
import { useStore } from "@/store/useStore";

const CATEGORIES: ("All" | ScenarioCategory)[] = [
  "All",
  "Volume Block",
  "Race Prep",
  "Workout Type",
  "Progression",
  "Load Analytics",
];

const FEATURED_IDS = ["RL-02", "RL-06", "RL-07", "RL-19"];

export default function ScenariosPage() {
  const router = useRouter();
  const { activeScenarioId, applyScenario } = useStore();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<"All" | ScenarioCategory>("All");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return TRAINING_SCENARIOS.filter((s) => {
      if (category !== "All" && s.category !== category) return false;
      if (
        q &&
        !s.id.toLowerCase().includes(q) &&
        !s.title.toLowerCase().includes(q) &&
        !s.description.toLowerCase().includes(q) &&
        !s.category.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [search, category]);

  const categoryCounts = useMemo(() => {
    const map: Record<string, number> = { All: TRAINING_SCENARIOS.length };
    for (const sc of TRAINING_SCENARIOS) {
      map[sc.category] = (map[sc.category] || 0) + 1;
    }
    return map;
  }, []);

  const handleApplyAndInspect = (scenarioId: string) => {
    applyScenario(scenarioId);
    router.push("/dashboard");
  };

  const featuredScenarios = TRAINING_SCENARIOS.filter((s) => FEATURED_IDS.includes(s.id));

  return (
    <AppShell
      title="Training Scenario Laboratory"
      subtitle={`All ${TRAINING_SCENARIOS.length} physiological & volume scenarios — inspect or apply any block to the live workspace`}
    >
      <PageReveal className="space-y-6">
        {/* Featured Quick-Launch Row */}
        <section className="space-y-3">
          <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[var(--accent-lime-ink)]">
            <Sparkles size={14} /> Featured Scenarios
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {featuredScenarios.map((sc) => {
              const ath = ATHLETE_PROFILES.find((a) => a.id === sc.athleteId);
              const isApplied = activeScenarioId === sc.id;
              return (
                <div
                  key={sc.id}
                  className={`surface-card p-4 flex flex-col justify-between gap-3 ${
                    isApplied ? "border-[var(--accent-lime)]" : ""
                  }`}
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-[11px] font-mono">
                      <span className="text-[var(--accent-lime-ink)] font-semibold">{sc.id}</span>
                      <span className="text-[var(--text-muted)]">{sc.recommendedRange} • {ath?.shortName.split(" ")[0]}</span>
                    </div>
                    <h2 className="font-display text-sm font-bold">{sc.title}</h2>
                    <p className="text-xs text-[var(--text-secondary)] line-clamp-2">{sc.expectedSignal}</p>
                  </div>
                  <div className="flex items-center gap-2 pt-2 border-t border-[var(--border-subtle)]">
                    <button
                      type="button"
                      onClick={() => handleApplyAndInspect(sc.id)}
                      className="flex-1 py-1.5 px-2.5 rounded-lg bg-[#C6FA49] text-[#090D14] text-xs font-semibold cursor-pointer"
                    >
                      {isApplied ? "Active" : "Apply"}
                    </button>
                    <Link
                      href={`/scenarios/${sc.id}`}
                      className="py-1.5 px-2.5 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs font-medium hover:border-[var(--border-strong)]"
                    >
                      Analyze
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Search & Category Filters */}
        <div className="surface-card p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="relative flex-1 min-w-[220px] max-w-md">
              <label htmlFor="scenario-search" className="sr-only">
                Search training scenarios
              </label>
              <Search
                size={15}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)] pointer-events-none"
              />
              <input
                id="scenario-search"
                name="scenarioSearch"
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by ID (RL-06), keyword, or signal..."
                className="w-full h-10 pl-9 pr-9 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-strong)] text-sm"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  aria-label="Clear scenario search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                >
                  <X size={15} />
                </button>
              )}
            </div>

            <div className="text-xs font-mono text-[var(--text-muted)]">
              Showing <strong>{filtered.length}</strong> of {TRAINING_SCENARIOS.length} scenarios
            </div>
          </div>

          <div className="flex flex-wrap gap-2" role="group" aria-label="Scenario categories">
            {CATEGORIES.map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  aria-pressed={active}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                    active
                      ? "bg-[#C6FA49] text-[#090D14] border-transparent font-semibold"
                      : "bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  {cat} ({categoryCounts[cat] || 0})
                </button>
              );
            })}
          </div>
        </div>

        {/* Scenario Cards Grid */}
        {filtered.length === 0 ? (
          <div className="surface-card p-10 text-center space-y-3">
            <h2 className="font-display text-lg font-bold">No scenarios match &ldquo;{search}&rdquo;</h2>
            <p className="text-sm text-[var(--text-secondary)]">
              Clear the search filter to browse all 25 training scenarios.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setCategory("All");
              }}
              className="px-4 py-2 rounded-lg bg-[#C6FA49] text-[#090D14] text-xs font-semibold cursor-pointer"
            >
              Show All 25 Scenarios
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((sc) => {
              const ath = ATHLETE_PROFILES.find((a) => a.id === sc.athleteId);
              const isApplied = activeScenarioId === sc.id;
              return (
                <article
                  key={sc.id}
                  className={`surface-card p-5 flex flex-col justify-between gap-4 transition-colors hover:border-[var(--border-strong)] ${
                    isApplied ? "border-[var(--accent-lime)]" : ""
                  }`}
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2 text-[11px] font-mono">
                      <span className="inline-flex items-center gap-1.5 text-[var(--accent-lime-ink)] font-semibold">
                        <FlaskConical size={13} />
                        {sc.id}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <span className="px-2 py-0.5 rounded-full bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-muted)]">
                          {sc.category}
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-muted)]">
                          {sc.recommendedRange}
                        </span>
                      </div>
                    </div>

                    <h2 className="font-display text-base font-bold text-[var(--text-primary)]">{sc.title}</h2>
                    <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{sc.description}</p>

                    <div className="p-2.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[11px]">
                      <span className="text-[var(--text-muted)]">Expected Signal: </span>
                      <strong className="text-[var(--text-primary)]">{sc.expectedSignal}</strong>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-3 border-t border-[var(--border-subtle)]">
                    <span className="text-[11px] text-[var(--text-muted)] truncate">
                      {ath?.shortName} • {sc.difficulty}
                    </span>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleApplyAndInspect(sc.id)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1 cursor-pointer ${
                          isApplied
                            ? "bg-[var(--accent-lime-soft)] text-[var(--accent-lime-ink)] border border-[var(--border-lime)]"
                            : "bg-[var(--bg-elevated-2)] border border-[var(--border-subtle)] hover:border-[var(--accent-lime)]"
                        }`}
                      >
                        {isApplied && <Check size={12} />}
                        {isApplied ? "Applied" : "Apply"}
                      </button>
                      <Link
                        href={`/scenarios/${sc.id}`}
                        className="px-3 py-1.5 rounded-lg bg-[#C6FA49] text-[#090D14] text-xs font-semibold inline-flex items-center gap-1 hover:brightness-95"
                      >
                        Details <ArrowRight size={12} />
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </PageReveal>
    </AppShell>
  );
}
