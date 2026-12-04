"use client";

import { useMemo, useState } from "react";
import {
  Activity,
  ArrowUpRight,
  BarChart3,
  BrainCircuit,
  CalendarDays,
  GitCompare,
  HeartPulse,
  Info,
  Search,
  Sparkles,
} from "lucide-react";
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

  const paceBars = useMemo(() => {
    const recent = metrics.inRange.slice(0, 7).reverse();
    return recent.map((r) => {
      const paceMinPerKm = r.km > 0 ? r.minutes / r.km : 6;
      return {
        id: r.id,
        label: r.dateLabel,
        paceText: formatPace(r.km, r.minutes),
        km: r.km,
        hr: r.hr,
        // Faster pace -> taller bar for clear visual trend
        pct: Math.max(18, Math.min(100, Math.round(((7.2 - paceMinPerKm) / 3.2) * 100))),
      };
    });
  }, [metrics.inRange]);

  const filteredScenarios = useMemo(() => {
    const q = scSearch.trim().toLowerCase();
    return TRAINING_SCENARIOS.filter(
      (s) =>
        (scCategory === "All" || s.category === scCategory) &&
        (!q ||
          s.title.toLowerCase().includes(q) ||
          s.description.toLowerCase().includes(q) ||
          s.category.toLowerCase().includes(q))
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
      <nav className="topbar" aria-label="Primary navigation">
        <a className="brand" href="#top">
          RUNLYTICS <span>AI</span>
        </a>
        <div className="nav-links">
          <a href="#insight">Metrics</a>
          <a href="#charts">Charts</a>
          <a href="#scenarios">25 Scenarios</a>
          <a href="#compare">Compare</a>
          <a href="#history">Activities</a>
        </div>
        <div className="topbar-controls">
          <select
            className="athlete-select"
            aria-label="Select synthetic athlete"
            value={athleteId}
            onChange={(e) => setAthleteId(e.target.value)}
          >
            {ATHLETE_PROFILES.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>
      </nav>

      <section id="top" className="hero">
        <div className="hero-intro">
          <div>
            <p className="eyebrow">
              <Sparkles size={14} /> SYNTHETIC ENDURANCE TELEMETRY • {allActivities.length} ACTIVITIES • 25 SCENARIOS
            </p>
            <h1>
              Train with <em>clarity.</em>
            </h1>
          </div>
          <p className="lede">
            90-day synthetic endurance analytics across 3 fictional athletes. Switching date windows or athletes recalculates mileage, ACWR, TSB, and pace live from underlying sessions (no Strava login required).
          </p>
          <div className="hero-actions">
            <a className="cta" href="#scenarios">
              Explore 25 Training Scenarios <ArrowUpRight size={15} />
            </a>
            <div className="segmented-control" role="group" aria-label="Date range window">
              {(["7D", "30D", "90D"] as RangeKey[]).map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setRange(key)}
                  className={range === key ? "seg-btn active" : "seg-btn"}
                  aria-pressed={range === key}
                >
                  {key}
                </button>
              ))}
            </div>
          </div>
          <p className="active-meta">
            <span>
              Athlete: <strong>{athlete.name}</strong> ({athlete.focus})
            </span>
            <span>
              Volume: <strong>{metrics.totalKm} km</strong> across <strong>{metrics.sessions}</strong> sessions ({metrics.avgPace})
            </span>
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
              <small>Illustrative ACWR &amp; TSB training proxy (non-medical)</small>
            </span>
          </div>
          <div className="bars" aria-label="Readiness weekly mileage bars">
            {metrics.bars.map((val, i) => (
              <span
                key={i}
                style={{ height: `${Math.max(16, Math.round((val / maxBar) * 100))}%` }}
                title={`Bucket ${i + 1}: ${val} km`}
              />
            ))}
          </div>
          <div className="metrics-grid">
            <div className="metric-tile" title="Sum of session load proxies over the most recent 7 days">
              <span>Acute 7D Load</span>
              <strong>{metrics.acuteLoad}</strong>
            </div>
            <div className="metric-tile" title="Acute-to-Chronic Workload Ratio (7D load vs 28D average)">
              <span>ACWR Ratio</span>
              <strong>{metrics.acwr}</strong>
            </div>
            <div className="metric-tile" title="Training Stress Balance: positive indicates freshness, negative indicates fatigue">
              <span>TSB Balance</span>
              <strong>{metrics.tsb}</strong>
            </div>
          </div>
        </aside>
      </section>

      <section id="insight" className="cards">
        <article className="card">
          <div className="card-head">
            <div className="card-title-group">
              <span className="icon-badge">
                <BrainCircuit size={18} />
              </span>
              <h2>Calculated Period Summary</h2>
            </div>
          </div>
          <p>
            Over <strong>{range}</strong>, {athlete.name} logged <strong>{metrics.totalKm} km</strong> in{" "}
            <strong>{metrics.totalMin} mins</strong> (avg pace <strong>{metrics.avgPace}</strong>, avg HR{" "}
            <strong>{metrics.avgHr} bpm</strong>).
          </p>
        </article>

        <article className="card">
          <div className="card-head">
            <div className="card-title-group">
              <span className="icon-badge">
                <Activity size={18} />
              </span>
              <h2>Workload Ratio Notice</h2>
            </div>
            <span
              className="tooltip-hint"
              title="ACWR = 7-day acute load divided by 28-day chronic baseline. TSB = Fitness (CTL) minus Fatigue (ATL)."
            >
              <Info size={12} /> Formula
            </span>
          </div>
          <p>
            ACWR (<strong>{metrics.acwr}</strong>) and TSB (<strong>{metrics.tsb}</strong>) are calculated from synthetic distance × duration load proxies — illustrative coaching metrics, not medical diagnostics.
          </p>
        </article>

        <article className="card">
          <div className="card-head">
            <div className="card-title-group">
              <span className="icon-badge">
                <CalendarDays size={18} />
              </span>
              <h2>Selected Activity Detail</h2>
            </div>
          </div>
          {currentRun ? (
            <p>
              <strong>{currentRun.title}</strong> ({currentRun.dateLabel}, {currentRun.surface}):{" "}
              <strong>{currentRun.km} km</strong> in {currentRun.minutes} min ({formatPace(currentRun.km, currentRun.minutes)}), +{currentRun.elevationM}m elev, {currentRun.hr} bpm.
            </p>
          ) : (
            <p>No session selected.</p>
          )}
        </article>
      </section>

      {/* Weekly Mileage & Pace Charts */}
      <section id="charts" className="charts-grid">
        <article className="card">
          <div className="panel-top">
            <span className="pill">
              <BarChart3 size={14} /> Mileage Distribution ({range})
            </span>
            <span className="muted">Peak bucket: {maxBar} km</span>
          </div>
          <div className="chart-bars" aria-label="Mileage distribution chart">
            {metrics.bars.map((val, idx) => (
              <div key={idx} className="chart-col" title={`Bucket ${idx + 1}: ${val} km`}>
                <div
                  className="chart-bar-fill"
                  style={{ height: `${Math.max(12, Math.round((val / maxBar) * 85))}%` }}
                />
                <span className="chart-col-label">{val}k</span>
              </div>
            ))}
          </div>
        </article>

        <article className="card">
          <div className="panel-top">
            <span className="pill">
              <Activity size={14} /> Recent Pace &amp; Effort Trend
            </span>
            <span className="muted">Last {paceBars.length} sessions</span>
          </div>
          <div className="chart-bars" aria-label="Pace trend chart">
            {paceBars.map((item) => (
              <div
                key={item.id}
                className="chart-col"
                title={`${item.label}: ${item.km} km @ ${item.paceText} (${item.hr} bpm)`}
              >
                <div className="chart-bar-fill sky" style={{ height: `${Math.max(15, Math.round(item.pct * 0.85))}%` }} />
                <span className="chart-col-label">{item.label}</span>
              </div>
            ))}
          </div>
        </article>
      </section>

      {/* 25-Scenario Explorer */}
      <section id="scenarios" className="scenarios-section">
        <div className="section-header">
          <div>
            <h2>Training Scenario Library ({TRAINING_SCENARIOS.length} Use Cases)</h2>
            <p className="section-subtitle">
              Select any scenario to load its athlete profile, date window, and matching synthetic workout.
            </p>
          </div>
          <div className="scenarios-toolbar">
            <div className="search-wrap">
              <Search size={14} />
              <input
                type="text"
                className="search-input"
                value={scSearch}
                onChange={(e) => setScSearch(e.target.value)}
                placeholder="Search 25 scenarios..."
                aria-label="Search scenarios"
              />
            </div>
            <select
              className="filter-select"
              aria-label="Filter scenario category"
              value={scCategory}
              onChange={(e) => setScCategory(e.target.value)}
            >
              {["All", "Volume Block", "Race Prep", "Workout Type", "Progression", "Load Analytics"].map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </div>

        {filteredScenarios.length === 0 ? (
          <div className="empty-state">No scenarios match &ldquo;{scSearch}&rdquo;. Clear the search filter to view all 25 use cases.</div>
        ) : (
          <div className="scenario-grid">
            {filteredScenarios.map((sc) => (
              <button
                key={sc.id}
                type="button"
                onClick={() => handleLoadScenario(sc.id)}
                className={activeScenario.id === sc.id ? "scenario-card active" : "scenario-card"}
              >
                <div className="scenario-meta">
                  <span>
                    {sc.id} • {sc.recommendedRange}
                  </span>
                  <span className="scenario-cat">{sc.category}</span>
                </div>
                <div className="scenario-title">{sc.title}</div>
                <div className="scenario-signal">{sc.expectedSignal}</div>
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Athlete Comparison */}
      <section id="compare" className="card compare-section">
        <div className="section-header">
          <h2 style={{ display: "inline-flex", alignItems: "center", gap: "8px" }}>
            <GitCompare size={18} /> Athlete Comparison ({range} Window)
          </h2>
          <select
            className="filter-select"
            aria-label="Compare athlete"
            value={compareAthleteId}
            onChange={(e) => setCompareAthleteId(e.target.value)}
          >
            {ATHLETE_PROFILES.map((p) => (
              <option key={p.id} value={p.id}>
                Compare with: {p.name}
              </option>
            ))}
          </select>
        </div>
        <div className="compare-table-wrap">
          <table className="compare-table">
            <thead>
              <tr>
                <th>Metric</th>
                <th className="col-primary">{athlete.name}</th>
                <th className="col-secondary">{compareAthlete.name}</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Distance ({range})</td>
                <td>{metrics.totalKm} km</td>
                <td>{compareMetrics.totalKm} km</td>
              </tr>
              <tr>
                <td>Sessions</td>
                <td>{metrics.sessions}</td>
                <td>{compareMetrics.sessions}</td>
              </tr>
              <tr>
                <td>Avg Pace</td>
                <td>{metrics.avgPace}</td>
                <td>{compareMetrics.avgPace}</td>
              </tr>
              <tr>
                <td>ACWR / TSB</td>
                <td>
                  {metrics.acwr} / {metrics.tsb}
                </td>
                <td>
                  {compareMetrics.acwr} / {compareMetrics.tsb}
                </td>
              </tr>
              <tr>
                <td>Readiness Proxy</td>
                <td>{metrics.readiness} / 100</td>
                <td>{compareMetrics.readiness} / 100</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* Activity Feed & Detail Inspector */}
      <section id="history" className="card history-section">
        <div className="panel-top" style={{ marginBottom: "14px" }}>
          <span className="pill">
            <CalendarDays size={14} /> Synthetic Activity Log ({metrics.inRange.length} sessions in {range})
          </span>
          <span className="muted">Select any session to inspect telemetry</span>
        </div>

        <div className="history-layout">
          <div className="activity-grid">
            {metrics.inRange.slice(0, 12).map((run) => {
              const active = currentRun?.id === run.id;
              return (
                <button
                  key={run.id}
                  type="button"
                  onClick={() => setSelectedRun(run)}
                  className={active ? "activity-card active" : "activity-card"}
                >
                  <div className="activity-sub">
                    {run.dateLabel} • {run.surface} • {run.hr} bpm
                  </div>
                  <div className="activity-name">{run.title}</div>
                  <div className="activity-stats">
                    {run.km} km • {run.minutes} min ({formatPace(run.km, run.minutes)})
                  </div>
                </button>
              );
            })}
          </div>

          <aside className="inspector-box" aria-label="Activity detail inspector">
            <h3>Activity Telemetry Inspector</h3>
            {currentRun ? (
              <>
                <div className="inspector-kv">
                  <span>Session</span>
                  <strong>{currentRun.title}</strong>
                </div>
                <div className="inspector-kv">
                  <span>Type / Surface</span>
                  <strong>
                    {currentRun.workoutType} • {currentRun.surface}
                  </strong>
                </div>
                <div className="inspector-kv">
                  <span>Distance &amp; Duration</span>
                  <strong>
                    {currentRun.km} km / {currentRun.minutes} min
                  </strong>
                </div>
                <div className="inspector-kv">
                  <span>Avg Pace</span>
                  <strong>{formatPace(currentRun.km, currentRun.minutes)}</strong>
                </div>
                <div className="inspector-kv">
                  <span>Heart Rate</span>
                  <strong>{currentRun.hr} bpm</strong>
                </div>
                <div className="inspector-kv">
                  <span>Elevation Gain</span>
                  <strong>+{currentRun.elevationM} m</strong>
                </div>
                <div className="inspector-kv" style={{ borderBottom: 0 }}>
                  <span>Scenario Tag</span>
                  <strong>{currentRun.scenarioId}</strong>
                </div>
              </>
            ) : (
              <div className="empty-state">Select a session to view details.</div>
            )}
          </aside>
        </div>
      </section>
    </main>
  );
}
