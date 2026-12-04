"use client";

import { useMemo, useState } from "react";
import { Activity, ArrowUpRight, BrainCircuit, CalendarDays, GitCompare, HeartPulse, Search, Sparkles } from "lucide-react";
import {
  ATHLETE_PROFILES,
  computeTrainingMetrics,
  formatPace,
  generateSyntheticActivities,
  RangeKey,
  TRAINING_SCENARIOS,
  TrainingActivity,
} from "../lib/training-scenarios";

export default function Home() {
  const allActivities = useMemo(() => generateSyntheticActivities(), []);
  const [athleteId, setAthleteId] = useState<string>(ATHLETE_PROFILES[0].id);
  const [compareAthleteId, setCompareAthleteId] = useState<string>(ATHLETE_PROFILES[1].id);
  const [range, setRange] = useState<RangeKey>("30D");
  const [scSearch, setScSearch] = useState<string>("");
  const [scCategory, setScCategory] = useState<string>("All");
  const [activeScenarioId, setActiveScenarioId] = useState<string>(TRAINING_SCENARIOS[4].id);

  const athleteRuns = useMemo(
    () => allActivities.filter((a) => a.athleteId === athleteId),
    [allActivities, athleteId]
  );
  const compareRuns = useMemo(
    () => allActivities.filter((a) => a.athleteId === compareAthleteId),
    [allActivities, compareAthleteId]
  );

  const metrics = useMemo(() => computeTrainingMetrics(athleteRuns, range), [athleteRuns, range]);
  const compareMetrics = useMemo(() => computeTrainingMetrics(compareRuns, range), [compareRuns, range]);

  const [selectedRun, setSelectedRun] = useState<TrainingActivity>(metrics.inRange[0] || athleteRuns[0]);
  const currentRun = metrics.inRange.find((r) => r.id === selectedRun?.id) || metrics.inRange[0] || athleteRuns[0];
  const athlete = ATHLETE_PROFILES.find((a) => a.id === athleteId) || ATHLETE_PROFILES[0];
  const compareAthlete = ATHLETE_PROFILES.find((a) => a.id === compareAthleteId) || ATHLETE_PROFILES[1];

  const maxBar = Math.max(1, ...metrics.bars);

  const filteredScenarios = useMemo(() => {
    const q = scSearch.trim().toLowerCase();
    return TRAINING_SCENARIOS.filter(
      (s) =>
        (scCategory === "All" || s.category === scCategory) &&
        (!q || s.title.toLowerCase().includes(q) || s.description.toLowerCase().includes(q) || s.category.toLowerCase().includes(q))
    );
  }, [scCategory, scSearch]);

  const activeScenario = TRAINING_SCENARIOS.find((s) => s.id === activeScenarioId) || TRAINING_SCENARIOS[0];

  const handleLoadScenario = (id: string) => {
    setActiveScenarioId(id);
    const sc = TRAINING_SCENARIOS.find((s) => s.id === id);
    if (!sc) return;
    setAthleteId(sc.athleteId);
    setRange(sc.recommendedRange);
    const matching = allActivities.find((a) => a.athleteId === sc.athleteId && a.scenarioId === sc.id);
    if (matching) setSelectedRun(matching);
  };

  return (
    <main className="shell">
      <nav aria-label="Primary navigation">
        <a className="brand" href="#top">
          RUNLYTICS<span>AI</span>
        </a>
        <div className="nav-links">
          <a href="#insight">Metrics</a>
          <a href="#scenarios">25 Scenarios</a>
          <a href="#compare">Compare</a>
          <a href="#history">Activities</a>
        </div>
        <select
          aria-label="Select synthetic athlete"
          value={athleteId}
          onChange={(e) => setAthleteId(e.target.value)}
          style={{
            background: "rgba(255,255,255,0.08)",
            color: "inherit",
            border: "1px solid rgba(255,255,255,0.2)",
            borderRadius: "8px",
            padding: "0.35rem 0.6rem",
            fontSize: "0.78rem",
          }}
        >
          {ATHLETE_PROFILES.map((p) => (
            <option key={p.id} value={p.id} style={{ color: "#111827" }}>
              {p.name}
            </option>
          ))}
        </select>
      </nav>

      <section id="top" className="hero">
        <div>
          <p className="eyebrow">
            <Sparkles size={15} /> SYNTHETIC ENDURANCE DATASET • {allActivities.length} ACTIVITIES • 25 SCENARIOS
          </p>
          <h1>
            Train with
            <br />
            <em>clarity.</em>
          </h1>
          <p className="lede">
            Explore 90 days of synthetic running telemetry across 3 fictional athletes. Changing date ranges or athletes recalculates mileage, ACWR, TSB, and pace live from underlying sessions (no Strava login required).
          </p>
          <div style={{ display: "flex", gap: "0.6rem", flexWrap: "wrap", alignItems: "center" }}>
            <a className="cta" href="#scenarios">
              Explore 25 Training Scenarios <ArrowUpRight size={16} />
            </a>
            {(["7D", "30D", "90D"] as RangeKey[]).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => setRange(key)}
                className="cta"
                style={{
                  background: range === key ? "#10b981" : "transparent",
                  color: range === key ? "#052e16" : "inherit",
                  border: "1px solid rgba(255,255,255,0.25)",
                }}
              >
                {key}
              </button>
            ))}
          </div>
          <p style={{ fontSize: "0.75rem", opacity: 0.72, marginTop: "0.75rem" }}>
            Active Athlete: <strong>{athlete.name}</strong> ({athlete.focus}) • Window: <strong>{metrics.totalKm} km</strong> across {metrics.sessions} sessions ({metrics.avgPace})
          </p>
        </div>

        <aside className="readiness-panel" aria-label="Daily readiness summary">
          <div className="panel-top">
            <span className="pill">
              <HeartPulse size={14} /> Readiness
            </span>
            <span className="muted">Window: {range}</span>
          </div>
          <div className="score-row">
            <span className="score">{metrics.readiness}</span>
            <span className="score-label">
              / 100
              <small>Derived from ACWR &amp; TSB</small>
            </span>
          </div>
          <div className="bars" aria-hidden="true">
            {metrics.bars.map((val, i) => (
              <span key={i} style={{ height: `${Math.max(14, Math.round((val / maxBar) * 100))}%` }} title={`${val} km`} />
            ))}
          </div>
          <div className="metrics-grid">
            <div>
              <span>Acute 7D Load</span>
              <strong>{metrics.acuteLoad}</strong>
            </div>
            <div>
              <span>ACWR Ratio</span>
              <strong>{metrics.acwr}</strong>
            </div>
            <div>
              <span>TSB Balance</span>
              <strong>{metrics.tsb}</strong>
            </div>
          </div>
        </aside>
      </section>

      <section id="insight" className="cards">
        <article className="card">
          <BrainCircuit size={20} />
          <h2>Calculated Period Summary</h2>
          <p>
            Over <strong>{range}</strong>, {athlete.name} logged <strong>{metrics.totalKm} km</strong> in {metrics.totalMin} mins (avg pace <strong>{metrics.avgPace}</strong>, avg HR <strong>{metrics.avgHr} bpm</strong>).
          </p>
        </article>
        <article className="card">
          <Activity size={20} />
          <h2>Workload Ratio Limitation Notice</h2>
          <p>
            ACWR ({metrics.acwr}) and TSB ({metrics.tsb}) are calculated from synthetic distance × duration load proxies — indicative coaching metrics, not medical diagnostics.
          </p>
        </article>
        <article className="card">
          <CalendarDays size={20} />
          <h2>Selected Activity Detail</h2>
          {currentRun && (
            <p>
              <strong>{currentRun.title}</strong> ({currentRun.dateLabel}, {currentRun.surface}): {currentRun.km} km in {currentRun.minutes} min ({formatPace(currentRun.km, currentRun.minutes)}), +{currentRun.elevationM}m elev, {currentRun.hr} bpm.
            </p>
          )}
        </article>
      </section>

      {/* 25-Scenario Explorer */}
      <section id="scenarios" style={{ marginTop: "2rem" }}>
        <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: "0.75rem", marginBottom: "1rem" }}>
          <div>
            <h2 style={{ fontSize: "1.25rem", fontWeight: 700 }}>Training Scenario Library ({TRAINING_SCENARIOS.length} Use Cases)</h2>
            <p style={{ fontSize: "0.82rem", opacity: 0.78 }}>
              Click any scenario to load its athlete profile, date range, and matching synthetic workout.
            </p>
          </div>
          <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", alignItems: "center" }}>
            <div style={{ position: "relative" }}>
              <Search size={14} style={{ position: "absolute", left: "8px", top: "9px", opacity: 0.6 }} />
              <input
                type="text"
                value={scSearch}
                onChange={(e) => setScSearch(e.target.value)}
                placeholder="Search 25 scenarios..."
                style={{
                  padding: "0.4rem 0.6rem 0.4rem 1.8rem",
                  borderRadius: "8px",
                  border: "1px solid rgba(255,255,255,0.2)",
                  background: "rgba(255,255,255,0.06)",
                  color: "inherit",
                  fontSize: "0.8rem",
                }}
              />
            </div>
            <select
              aria-label="Filter scenario category"
              value={scCategory}
              onChange={(e) => setScCategory(e.target.value)}
              style={{
                padding: "0.4rem 0.6rem",
                borderRadius: "8px",
                border: "1px solid rgba(255,255,255,0.2)",
                background: "rgba(255,255,255,0.06)",
                color: "inherit",
                fontSize: "0.8rem",
              }}
            >
              {["All", "Volume Block", "Race Prep", "Workout Type", "Progression", "Load Analytics"].map((c) => (
                <option key={c} value={c} style={{ color: "#111827" }}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))", gap: "0.75rem" }}>
          {filteredScenarios.map((sc) => (
            <button
              key={sc.id}
              type="button"
              onClick={() => handleLoadScenario(sc.id)}
              style={{
                textAlign: "left",
                padding: "0.85rem",
                borderRadius: "12px",
                border: activeScenario.id === sc.id ? "1px solid #10b981" : "1px solid rgba(255,255,255,0.12)",
                background: activeScenario.id === sc.id ? "rgba(16,185,129,0.12)" : "rgba(255,255,255,0.03)",
                color: "inherit",
                cursor: "pointer",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.72rem", opacity: 0.8 }}>
                <span>{sc.id} • {sc.recommendedRange}</span>
                <span>{sc.category}</span>
              </div>
              <div style={{ fontWeight: 700, fontSize: "0.88rem", marginTop: "0.25rem" }}>{sc.title}</div>
              <div style={{ fontSize: "0.75rem", opacity: 0.78, marginTop: "0.25rem" }}>{sc.expectedSignal}</div>
            </button>
          ))}
        </div>
      </section>

      {/* Athlete Comparison */}
      <section id="compare" className="card" style={{ marginTop: "2rem" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.75rem", marginBottom: "0.75rem" }}>
          <h2 style={{ display: "flex", alignItems: "center", gap: "0.5rem", margin: 0 }}>
            <GitCompare size={18} /> Athlete Comparison ({range} Window)
          </h2>
          <select
            aria-label="Compare athlete"
            value={compareAthleteId}
            onChange={(e) => setCompareAthleteId(e.target.value)}
            style={{
              padding: "0.35rem 0.6rem",
              borderRadius: "8px",
              border: "1px solid rgba(255,255,255,0.2)",
              background: "rgba(255,255,255,0.06)",
              color: "inherit",
              fontSize: "0.8rem",
            }}
          >
            {ATHLETE_PROFILES.map((p) => (
              <option key={p.id} value={p.id} style={{ color: "#111827" }}>
                Compare with: {p.name}
              </option>
            ))}
          </select>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "0.6rem", fontSize: "0.84rem" }}>
          <div style={{ opacity: 0.65, fontWeight: 600 }}>Metric</div>
          <div style={{ color: "#34d399", fontWeight: 700 }}>{athlete.name}</div>
          <div style={{ color: "#38bdf8", fontWeight: 700 }}>{compareAthlete.name}</div>
          <div>Distance ({range})</div><div>{metrics.totalKm} km</div><div>{compareMetrics.totalKm} km</div>
          <div>Sessions</div><div>{metrics.sessions}</div><div>{compareMetrics.sessions}</div>
          <div>Avg Pace</div><div>{metrics.avgPace}</div><div>{compareMetrics.avgPace}</div>
          <div>ACWR / TSB</div><div>{metrics.acwr} / {metrics.tsb}</div><div>{compareMetrics.acwr} / {compareMetrics.tsb}</div>
        </div>
      </section>

      {/* Activity Feed */}
      <section id="history" className="card" style={{ marginTop: "1.5rem" }}>
        <div className="panel-top" style={{ marginBottom: "0.85rem" }}>
          <span className="pill">
            <CalendarDays size={14} /> Synthetic Activity Log ({metrics.inRange.length} sessions in {range})
          </span>
          <span className="muted">Click any session to inspect telemetry</span>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "0.65rem" }}>
          {metrics.inRange.slice(0, 12).map((run) => {
            const active = currentRun?.id === run.id;
            return (
              <button
                key={run.id}
                type="button"
                onClick={() => setSelectedRun(run)}
                style={{
                  textAlign: "left",
                  padding: "0.75rem 0.9rem",
                  borderRadius: "10px",
                  border: active ? "1px solid #10b981" : "1px solid rgba(148,163,184,0.22)",
                  background: active ? "rgba(16,185,129,0.12)" : "rgba(15,23,42,0.45)",
                  color: "inherit",
                  cursor: "pointer",
                }}
              >
                <div style={{ fontSize: "0.74rem", opacity: 0.72 }}>
                  {run.dateLabel} • {run.surface} • {run.hr} bpm
                </div>
                <div style={{ fontWeight: 600, marginTop: "0.2rem" }}>{run.title}</div>
                <div style={{ fontSize: "0.84rem", marginTop: "0.2rem" }}>
                  {run.km} km • {run.minutes} min ({formatPace(run.km, run.minutes)})
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </main>
  );
}
