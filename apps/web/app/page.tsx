"use client";

import { useState } from "react";
import { ArrowUpRight, BrainCircuit, CalendarDays, HeartPulse, Sparkles } from "lucide-react";

type RangeKey = "7D" | "30D" | "90D";

interface SyntheticRun {
  date: string;
  title: string;
  km: number;
  minutes: number;
  hr: number;
}

const SYNTHETIC_RUNS: SyntheticRun[] = [
  { date: "Nov 27", title: "Aerobic Base", km: 7.4, minutes: 41, hr: 142 },
  { date: "Nov 28", title: "Recovery Jog", km: 4.2, minutes: 26, hr: 131 },
  { date: "Nov 29", title: "Threshold Intervals", km: 10.6, minutes: 51, hr: 164 },
  { date: "Nov 30", title: "Steady State", km: 6.5, minutes: 36, hr: 146 },
  { date: "Dec 01", title: "Mobility + Shakeout", km: 4.0, minutes: 24, hr: 129 },
  { date: "Dec 02", title: "Weekend Long Run", km: 14.2, minutes: 78, hr: 151 },
  { date: "Dec 03", title: "Progressive Tempo", km: 8.8, minutes: 44, hr: 158 },
];

const RANGE_STATS: Record<
  RangeKey,
  { readiness: number; acuteLoad: number; acwr: string; tsb: string; bars: number[]; note: string }
> = {
  "7D": {
    readiness: 84,
    acuteLoad: 448,
    acwr: "1.08",
    tsb: "+4.2",
    bars: [52, 30, 75, 46, 28, 96, 62],
    note: "55.7 km across 7 synthetic sessions",
  },
  "30D": {
    readiness: 81,
    acuteLoad: 432,
    acwr: "1.12",
    tsb: "+1.8",
    bars: [60, 68, 74, 82, 79, 88, 92],
    note: "218.4 km rolling 4-week build",
  },
  "90D": {
    readiness: 86,
    acuteLoad: 410,
    acwr: "0.98",
    tsb: "+7.5",
    bars: [44, 58, 65, 72, 80, 86, 90],
    note: "612.0 km synthetic marathon block",
  },
};

export default function Home() {
  const [range, setRange] = useState<RangeKey>("7D");
  const [selectedRun, setSelectedRun] = useState<SyntheticRun>(SYNTHETIC_RUNS[5]);
  const stats = RANGE_STATS[range];

  return (
    <main className="shell">
      <nav aria-label="Primary navigation">
        <a className="brand" href="#top">
          RUNLYTICS<span>AI</span>
        </a>
        <div className="nav-links">
          <a href="#insight">Today</a>
          <a href="#training">Training</a>
          <a href="#history">History</a>
        </div>
        <span className="avatar" title="Synthetic Athlete Demo">
          D
        </span>
      </nav>

      <section id="top" className="hero">
        <div>
          <p className="eyebrow">
            <Sparkles size={15} /> SYNTHETIC ATHLETE WORKSPACE (NO STRAVA REQUIRED)
          </p>
          <h1>
            Train with
            <br />
            <em>clarity.</em>
          </h1>
          <p className="lede">
            Explore rolling training volume, ACWR, TSB, and pace trends computed from synthetic endurance sessions.
          </p>
          <div style={{ display: "flex", gap: "0.6rem", flexWrap: "wrap", alignItems: "center" }}>
            <a href="#training" className="primary" style={{ textDecoration: "none" }}>
              Explore training load <ArrowUpRight size={17} />
            </a>
            {(["7D", "30D", "90D"] as RangeKey[]).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRange(r)}
                style={{
                  padding: "0.55rem 0.9rem",
                  borderRadius: "999px",
                  border: "1px solid rgba(255,255,255,0.16)",
                  background: range === r ? "#34d399" : "rgba(255,255,255,0.04)",
                  color: range === r ? "#062116" : "#d1fae5",
                  fontWeight: 700,
                  fontSize: "0.8rem",
                  cursor: "pointer",
                }}
              >
                {r}
              </button>
            ))}
          </div>
        </div>
        <div className="orb" aria-hidden="true">
          <div className="orbit one" />
          <div className="orbit two" />
          <div className="pulse">
            <HeartPulse size={29} />
          </div>
        </div>
      </section>

      <section className="metrics" aria-label="Calculated training metrics">
        <article className="metric">
          <p>Training readiness ({range})</p>
          <strong>{stats.readiness}</strong>
          <span className="mint">{stats.note}</span>
        </article>
        <article className="metric">
          <p>Acute load / ACWR</p>
          <strong>
            {stats.acuteLoad} · {stats.acwr}
          </strong>
          <span className="blue">Optimal zone (0.8–1.3)</span>
        </article>
        <article className="metric">
          <p>Training Stress Balance (TSB)</p>
          <strong>{stats.tsb}</strong>
          <span className="lilac">Non-medical load estimate</span>
        </article>
      </section>

      <section id="insight" className="grid">
        <article className="coach">
          <div className="card-title">
            <span className="icon">
              <BrainCircuit size={19} />
            </span>
            <div>
              <p>SELECTED ACTIVITY DETAIL</p>
              <h2>{selectedRun.title}</h2>
            </div>
          </div>
          <p className="coach-copy">
            {selectedRun.date} · {selectedRun.km} km in {selectedRun.minutes} min (avg pace{" "}
            {(selectedRun.minutes / selectedRun.km).toFixed(2)} min/km, avg HR {selectedRun.hr} bpm).
          </p>
          <div className="recommendation">
            <div>
              <small>NEXT SESSION GUIDANCE</small>
              <b>45 min easy aerobic run</b>
              <span>ACWR {stats.acwr} indicates steady progression</span>
            </div>
            <ArrowUpRight size={20} />
          </div>
        </article>

        <article id="training" className="training">
          <div className="card-title">
            <span className="icon">
              <CalendarDays size={19} />
            </span>
            <div>
              <p>VOLUME TREND ({range})</p>
              <h2>Rhythm, not pressure</h2>
            </div>
          </div>
          <div className="bars" aria-label="Training volume bars">
            {stats.bars.map((h, i) => (
              <i key={i} className={i === stats.bars.length - 1 ? "planned" : ""} style={{ height: `${h}%` }} />
            ))}
          </div>
          <div className="days">
            <span>1</span>
            <span>2</span>
            <span>3</span>
            <span>4</span>
            <span>5</span>
            <span>6</span>
            <span>7</span>
          </div>
        </article>
      </section>

      <section id="history" style={{ marginTop: "1.5rem", padding: "1.25rem", borderRadius: "1rem", border: "1px solid rgba(255,255,255,0.08)", background: "rgba(255,255,255,0.02)" }}>
        <p style={{ fontSize: "0.75rem", letterSpacing: "0.08em", color: "#6ee7b7", marginBottom: "0.75rem", fontWeight: 700 }}>
          SYNTHETIC ACTIVITY LOG (CLICK ANY RUN TO INSPECT)
        </p>
        <div style={{ display: "grid", gap: "0.5rem" }}>
          {SYNTHETIC_RUNS.map((run) => (
            <button
              key={run.date + run.title}
              type="button"
              onClick={() => setSelectedRun(run)}
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                padding: "0.65rem 0.9rem",
                borderRadius: "0.65rem",
                border: selectedRun.title === run.title ? "1px solid #34d399" : "1px solid rgba(255,255,255,0.08)",
                background: selectedRun.title === run.title ? "rgba(52,211,153,0.1)" : "transparent",
                color: "#ecfdf5",
                cursor: "pointer",
                textAlign: "left",
                fontSize: "0.85rem",
              }}
            >
              <span>
                <strong>{run.title}</strong> · {run.date}
              </span>
              <span style={{ fontVariantNumeric: "tabular-nums", color: "#a7f3d0" }}>
                {run.km} km · {run.minutes} min · {run.hr} bpm
              </span>
            </button>
          ))}
        </div>
      </section>
    </main>
  );
}
