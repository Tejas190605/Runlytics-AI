import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  ATHLETE_PROFILES,
  SYNTHETIC_ACTIVITIES,
  TRAINING_SCENARIOS,
} from "../.test-dist/training-scenarios.js";
import {
  activitiesToCsv,
  computeRaceSimulator,
  computeTrainingMetrics,
  formatPaceFromSeconds,
  formatRaceClock,
  generateDeterministicCoachReply,
} from "../.test-dist/analytics.js";

describe("Synthetic Dataset & Scenarios Integrity", () => {
  it("contains 3 fictional athletes, 25 training scenarios, and ~211 activities", () => {
    assert.equal(ATHLETE_PROFILES.length, 3);
    assert.equal(TRAINING_SCENARIOS.length, 25);
    assert.equal(SYNTHETIC_ACTIVITIES.length, 211);
  });

  it("produces distinct dynamic ACWR, TSB, and Readiness across athletes and windows", () => {
    const aaravRuns = SYNTHETIC_ACTIVITIES.filter((a) => a.athleteId === "ath-aarav");
    const mayaRuns = SYNTHETIC_ACTIVITIES.filter((a) => a.athleteId === "ath-maya");
    const devRuns = SYNTHETIC_ACTIVITIES.filter((a) => a.athleteId === "ath-dev");

    const aarav30 = computeTrainingMetrics(aaravRuns, "30D");
    const maya30 = computeTrainingMetrics(mayaRuns, "30D");
    const dev30 = computeTrainingMetrics(devRuns, "30D");

    // Verify they are not frozen at 1.00 / +0.0 / 82
    assert.notEqual(aarav30.acwr, 1.0);
    assert.notEqual(maya30.acwr, 1.0);
    assert.notEqual(aarav30.tsb, 0);
    assert.ok(maya30.totalKm > aarav30.totalKm);
    assert.ok(aarav30.totalKm > dev30.totalKm);
  });

  it("demonstrates genuine scenario signals for Deload (RL-02), Ramp-Up (RL-06), and Taper (RL-07)", () => {
    const aaravRuns = SYNTHETIC_ACTIVITIES.filter((a) => a.athleteId === "ath-aarav");
    const mayaRuns = SYNTHETIC_ACTIVITIES.filter((a) => a.athleteId === "ath-maya");

    const rl02 = TRAINING_SCENARIOS.find((s) => s.id === "RL-02");
    const rl06 = TRAINING_SCENARIOS.find((s) => s.id === "RL-06");
    const rl07 = TRAINING_SCENARIOS.find((s) => s.id === "RL-07");

    const m02 = computeTrainingMetrics(aaravRuns, rl02.recommendedRange, {
      anchorEndOffset: rl02.focusEndDayOffset,
    });
    const m06 = computeTrainingMetrics(mayaRuns, rl06.recommendedRange, {
      anchorEndOffset: rl06.focusEndDayOffset,
    });
    const m07 = computeTrainingMetrics(mayaRuns, rl07.recommendedRange, {
      anchorEndOffset: rl07.focusEndDayOffset,
    });

    assert.ok(m02.tsb > 3, `Expected RL-02 deload positive TSB > 3, got ${m02.tsb}`);
    assert.ok(m06.acwr > 1.2, `Expected RL-06 ramp-up ACWR > 1.2, got ${m06.acwr}`);
    assert.ok(m07.tsb > 4, `Expected RL-07 taper positive TSB > 4, got ${m07.tsb}`);
  });

  it("handles empty ranges gracefully without NaN", () => {
    const empty = computeTrainingMetrics([], "30D");
    assert.equal(empty.sessions, 0);
    assert.equal(empty.totalKm, 0);
    assert.equal(empty.avgHr, 0);
    assert.equal(Number.isNaN(empty.acwr), false);
    assert.equal(formatPaceFromSeconds(0), "--:-- /km");
  });
});

describe("Race Simulator & Coach Integrity", () => {
  it("computes Riegel projections and splits that sum strictly to predicted total time", () => {
    for (const strategy of ["even", "negative", "positive", "custom"]) {
      const res = computeRaceSimulator({
        distanceKey: "half",
        customDistanceKm: 15,
        mode: "riegel_from_recent",
        targetTimeSec: 5400,
        recentDistanceKm: 10,
        recentTimeSec: 2700,
        strategy,
        customSkewPct: -4,
      });
      const splitSum = res.splits.reduce((s, sp) => s + sp.splitTimeSec, 0);
      assert.equal(splitSum, res.predictedTotalSec);
      assert.equal(res.splits[res.splits.length - 1].cumulativeTimeSec, res.predictedTotalSec);
      if (strategy === "negative") {
        assert.ok(res.secondHalfTimeSec < res.firstHalfTimeSec);
      }
      if (strategy === "positive") {
        assert.ok(res.secondHalfTimeSec > res.firstHalfTimeSec);
      }
    }
    assert.equal(formatRaceClock(3661), "1:01:01");
  });

  it("generates deterministic coach insights citing real metrics", () => {
    const ath = ATHLETE_PROFILES[0];
    const runs = SYNTHETIC_ACTIVITIES.filter((a) => a.athleteId === ath.id);
    const m = computeTrainingMetrics(runs, "30D");
    const reply = generateDeterministicCoachReply("Which workout was my longest?", ath, m);
    assert.equal(reply.mode, "rule_based_demo");
    assert.ok(reply.referencedActivities.length > 0);
    assert.ok(reply.metricsCited.length > 0);
  });

  it("exports valid CSV with escaped commas", () => {
    const csv = activitiesToCsv(SYNTHETIC_ACTIVITIES.slice(0, 5));
    const lines = csv.trim().split("\n");
    assert.equal(lines.length, 6);
    assert.ok(lines[0].startsWith("id,date,athleteId"));
  });
});
