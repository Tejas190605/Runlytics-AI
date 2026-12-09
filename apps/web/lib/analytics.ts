import {
  ATHLETE_PROFILES,
  AthleteProfile,
  RangeKey,
  SurfaceType,
  TrainingActivity,
  WorkoutType,
} from "./training-scenarios";

export type UnitSystem = "km" | "mi";

export interface BiometricInput {
  hrv: number;
  rhr: number;
  sleepScore: number;
  soreness: number; // 1-10
}

export interface PeriodDelta {
  hasComparison: boolean;
  distanceDeltaPct: number | null;
  sessionsDelta: number | null;
  paceDeltaSec: number | null; // negative means faster
}

export interface DailyLoadPoint {
  isoDate: string;
  dateLabel: string;
  dayOffset: number;
  dailyKm: number;
  dailyTss: number;
  ctl: number;
  atl: number;
  tsb: number;
  acwr: number;
}

export interface HeatmapCell {
  isoDate: string;
  dateLabel: string;
  dayOffset: number;
  km: number;
  loadTss: number;
  sessions: number;
  level: 0 | 1 | 2 | 3 | 4;
  runIds: string[];
}

export interface ComputedTrainingMetrics {
  range: RangeKey;
  windowDays: number;
  anchorEndOffset: number;
  sessions: number;
  totalKm: number;
  totalMin: number;
  totalElevationM: number;
  avgPaceSec: number;
  avgPaceText: string;
  avgHr: number;
  acuteLoad7d: number;
  chronicLoad28d: number;
  ctl: number;
  atl: number;
  tsb: number;
  acwr: number;
  readiness: number;
  readinessBand: "Primed" | "Balanced" | "Fatigued";
  acwrLabel: string;
  acwrExplanation: string;
  tsbExplanation: string;
  inRange: TrainingActivity[];
  delta: PeriodDelta;
  weeklyBuckets: { label: string; km: number; loadTss: number; sessions: number; targetKm: number }[];
  cumulativeSeries: { dateLabel: string; isoDate: string; cumulativeKm: number; sessionKm: number; id: string }[];
  ctlAtlSeries: DailyLoadPoint[];
  paceProgression: {
    id: string;
    dateLabel: string;
    paceSecPerKm: number;
    paceMinPerKm: number;
    hr: number;
    title: string;
    workoutType: WorkoutType;
  }[];
  hrVsPaceScatter: {
    id: string;
    title: string;
    dateLabel: string;
    paceMinPerKm: number;
    hr: number;
    km: number;
    workoutType: WorkoutType;
  }[];
  workoutDistribution: { type: WorkoutType; count: number; km: number; pct: number; color: string }[];
  surfaceDistribution: { surface: SurfaceType; count: number; km: number; pct: number; color: string }[];
  durationHistogram: { bucket: string; count: number; totalKm: number }[];
  monthlySummary: { month: string; km: number; sessions: number; avgPaceSec: number; avgHr: number; elevationM: number }[];
  calendarHeatmap: HeatmapCell[];
  insights: { title: string; category: "performance" | "recovery" | "caution"; summary: string; metricTag: string }[];
}

const KM_TO_MI = 0.621371;

export function formatDistance(km: number, unit: UnitSystem = "km", decimals = 1): string {
  const val = unit === "mi" ? km * KM_TO_MI : km;
  return `${val.toFixed(decimals)} ${unit}`;
}

export function formatPaceFromSeconds(secPerKm: number, unit: UnitSystem = "km"): string {
  if (!secPerKm || !Number.isFinite(secPerKm) || secPerKm <= 0) return `--:-- /${unit}`;
  const secPerUnit = unit === "mi" ? secPerKm / KM_TO_MI : secPerKm;
  const rounded = Math.round(secPerUnit);
  const mins = Math.floor(rounded / 60);
  const secs = rounded % 60;
  return `${mins}:${String(secs).padStart(2, "0")} /${unit}`;
}

export function formatPace(km: number, minutes: number, unit: UnitSystem = "km"): string {
  if (km <= 0 || minutes <= 0) return `--:-- /${unit}`;
  return formatPaceFromSeconds((minutes * 60) / km, unit);
}

export function formatDuration(totalMinutes: number): string {
  if (!totalMinutes || totalMinutes <= 0) return "0m";
  const rounded = Math.round(totalMinutes);
  const hrs = Math.floor(rounded / 60);
  const mins = rounded % 60;
  if (hrs === 0) return `${mins}m`;
  return `${hrs}h ${String(mins).padStart(2, "0")}m`;
}

export function formatRaceClock(totalSeconds: number): string {
  if (!totalSeconds || !Number.isFinite(totalSeconds) || totalSeconds <= 0) return "0:00";
  const rounded = Math.round(totalSeconds);
  const hrs = Math.floor(rounded / 3600);
  const mins = Math.floor((rounded % 3600) / 60);
  const secs = rounded % 60;
  if (hrs > 0) {
    return `${hrs}:${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  }
  return `${mins}:${String(secs).padStart(2, "0")}`;
}

const WORKOUT_COLORS: Record<WorkoutType, string> = {
  Easy: "#59AEFF",
  Long: "#C6FA49",
  Tempo: "#FF7547",
  Intervals: "#A78BFA",
  Recovery: "#2DD4BF",
  Race: "#F43F5E",
};

const SURFACE_COLORS: Record<SurfaceType, string> = {
  Road: "#C6FA49",
  Track: "#59AEFF",
  Treadmill: "#FF7547",
};

export function computeTrainingMetrics(
  allAthleteRuns: TrainingActivity[],
  range: RangeKey,
  options?: {
    anchorEndOffset?: number;
    customStartIso?: string;
    customEndIso?: string;
    biometrics?: BiometricInput | null;
    weeklyTargetKm?: number;
  }
): ComputedTrainingMetrics {
  const anchorEndOffset = options?.anchorEndOffset ?? 0;
  const weeklyTargetKm = options?.weeklyTargetKm ?? 50;

  let windowDays = range === "7D" ? 7 : range === "30D" ? 30 : 90;
  let inRange: TrainingActivity[] = [];

  if (range === "CUSTOM" && options?.customStartIso && options?.customEndIso) {
    const startIso = options.customStartIso <= options.customEndIso ? options.customStartIso : options.customEndIso;
    const endIso = options.customStartIso <= options.customEndIso ? options.customEndIso : options.customStartIso;
    inRange = allAthleteRuns.filter((r) => r.isoDate >= startIso && r.isoDate <= endIso);
    const diffMs = new Date(endIso).getTime() - new Date(startIso).getTime();
    windowDays = Math.max(1, Math.round(diffMs / (1000 * 60 * 60 * 24)) + 1);
  } else {
    const endOff = Math.max(0, anchorEndOffset);
    const startOff = endOff + windowDays;
    inRange = allAthleteRuns.filter((r) => r.dayOffset >= endOff && r.dayOffset < startOff);
  }

  // Sort chronological ascending for trend calculations, keep descending copy where needed
  const sortedAsc = [...inRange].sort((a, b) => b.dayOffset - a.dayOffset);
  const sortedDesc = [...inRange].sort((a, b) => a.dayOffset - b.dayOffset);

  const totalKm = Math.round(inRange.reduce((s, r) => s + r.km, 0) * 10) / 10;
  const totalMin = Math.round(inRange.reduce((s, r) => s + r.minutes, 0));
  const totalElevationM = Math.round(inRange.reduce((s, r) => s + r.elevationM, 0));
  const avgPaceSec = totalKm > 0 ? Math.round((totalMin * 60) / totalKm) : 0;
  const avgPaceText = formatPaceFromSeconds(avgPaceSec);
  const avgHr = inRange.length > 0 ? Math.round(inRange.reduce((s, r) => s + r.hr, 0) / inRange.length) : 0;

  // Previous period comparison (when range isn't 90D which covers full dataset)
  let delta: PeriodDelta = { hasComparison: false, distanceDeltaPct: null, sessionsDelta: null, paceDeltaSec: null };
  if (range !== "CUSTOM" && anchorEndOffset + windowDays * 2 <= 90) {
    const prevStart = anchorEndOffset + windowDays;
    const prevEnd = anchorEndOffset + windowDays * 2;
    const prevRuns = allAthleteRuns.filter((r) => r.dayOffset >= prevStart && r.dayOffset < prevEnd);
    const prevKm = prevRuns.reduce((s, r) => s + r.km, 0);
    const prevMin = prevRuns.reduce((s, r) => s + r.minutes, 0);
    if (prevRuns.length > 0 && prevKm > 0) {
      const prevPaceSec = Math.round((prevMin * 60) / prevKm);
      delta = {
        hasComparison: true,
        distanceDeltaPct: Math.round(((totalKm - prevKm) / prevKm) * 1000) / 10,
        sessionsDelta: inRange.length - prevRuns.length,
        paceDeltaSec: avgPaceSec > 0 ? avgPaceSec - prevPaceSec : null,
      };
    }
  }

  // Build 90-day daily load timeline (dayOffset 89 -> 0)
  const baseDate = new Date(Date.UTC(2026, 11, 4));
  const runsByOffset = new Map<number, TrainingActivity[]>();
  for (const r of allAthleteRuns) {
    const arr = runsByOffset.get(r.dayOffset) || [];
    arr.push(r);
    runsByOffset.set(r.dayOffset, arr);
  }

  const dailyTimeline: DailyLoadPoint[] = [];
  for (let off = 89; off >= 0; off--) {
    const d = new Date(baseDate);
    d.setUTCDate(baseDate.getUTCDate() - off);
    const isoDate = d.toISOString().slice(0, 10);
    const dateLabel = d.toLocaleDateString("en-US", { month: "short", day: "2-digit", timeZone: "UTC" });
    const dayRuns = runsByOffset.get(off) || [];
    const dailyKm = Math.round(dayRuns.reduce((s, r) => s + r.km, 0) * 10) / 10;
    const dailyTss = Math.round(dayRuns.reduce((s, r) => s + r.loadTss, 0) * 10) / 10;

    // 7-day acute load (daily mean * 7) & 28-day chronic load (daily mean * 7)
    let sum7 = 0;
    let sum28 = 0;
    let count28 = 0;
    for (let k = 0; k < 28; k++) {
      const checkOff = off + k;
      if (checkOff > 89) break;
      const checkRuns = runsByOffset.get(checkOff) || [];
      const dayLoad = checkRuns.reduce((s, r) => s + r.loadTss, 0);
      if (k < 7) sum7 += dayLoad;
      sum28 += dayLoad;
      count28 += 1;
    }

    const atl = Math.round((sum7 / 7) * 10) / 10;
    const ctl = Math.round((sum28 / Math.max(1, count28)) * 10) / 10;
    const tsb = Math.round((ctl - atl) * 10) / 10;
    const acwr = ctl > 0.5 ? Math.round((atl / ctl) * 100) / 100 : 1.0;

    dailyTimeline.push({ isoDate, dateLabel, dayOffset: off, dailyKm, dailyTss, ctl, atl, tsb, acwr });
  }

  const anchorPoint =
    dailyTimeline.find((p) => p.dayOffset === anchorEndOffset) ||
    dailyTimeline[dailyTimeline.length - 1] || {
      ctl: 30,
      atl: 30,
      tsb: 0,
      acwr: 1,
    };

  // Acute 7D total load & Chronic 28D weekly load
  const acuteLoad7d = Math.round(
    allAthleteRuns
      .filter((r) => r.dayOffset >= anchorEndOffset && r.dayOffset < anchorEndOffset + 7)
      .reduce((s, r) => s + r.loadTss, 0)
  );
  const chronicLoad28d = Math.round(
    allAthleteRuns
      .filter((r) => r.dayOffset >= anchorEndOffset && r.dayOffset < anchorEndOffset + 28)
      .reduce((s, r) => s + r.loadTss, 0) / 4
  );

  const ctl = anchorPoint.ctl;
  const atl = anchorPoint.atl;
  const tsb = anchorPoint.tsb;
  const acwr = anchorPoint.acwr;

  // Readiness proxy (0-100), responsive to ACWR, TSB, and optional biometric input
  let readiness = Math.round(80 + tsb * 0.9 - Math.max(0, acwr - 1.2) * 28);
  if (options?.biometrics) {
    const b = options.biometrics;
    const bioScore = b.hrv * 0.25 + (75 - b.rhr) * 0.35 + b.sleepScore * 0.3 - b.soreness * 2.2 + 28;
    readiness = Math.round(bioScore * 0.6 + readiness * 0.4);
  }
  readiness = Math.max(38, Math.min(97, readiness));

  const readinessBand: ComputedTrainingMetrics["readinessBand"] =
    readiness >= 78 ? "Primed" : readiness >= 60 ? "Balanced" : "Fatigued";

  let acwrLabel = "Optimal Balance";
  let acwrExplanation =
    "Recent 7-day training load is closely aligned with your 28-day reference baseline (0.80–1.30 balanced zone).";
  if (acwr > 1.3) {
    acwrLabel = "Workload Caution";
    acwrExplanation = `Recent 7-day load is ${Math.round((acwr - 1) * 100)}% above the 28-day baseline. Consider moderating intensity or adding recovery.`;
  } else if (acwr > 1.18) {
    acwrLabel = "Building Load";
    acwrExplanation = `Recent 7-day load is ${Math.round((acwr - 1) * 100)}% higher than the 28-day baseline—productive overload if paired with sleep.`;
  } else if (acwr < 0.8) {
    acwrLabel = "Deload / Taper";
    acwrExplanation = `Recent 7-day load is ${Math.round((1 - acwr) * 100)}% below the 28-day baseline, allowing acute fatigue to dissipate.`;
  }

  const tsbExplanation =
    tsb >= 3
      ? `Positive form (+${tsb.toFixed(1)}) means chronic fitness exceeds recent fatigue—favorable freshness for key sessions or races.`
      : tsb <= -5
      ? `Negative form (${tsb.toFixed(1)}) reflects heavy recent training strain relative to baseline fitness.`
      : `Near-neutral form (${tsb >= 0 ? "+" : ""}${tsb.toFixed(1)}) reflects steady day-to-day load absorption.`;

  // Slice CTL/ATL series for active window
  const ctlAtlSeries =
    range === "CUSTOM" && options?.customStartIso && options?.customEndIso
      ? dailyTimeline.filter((p) => p.isoDate >= options.customStartIso! && p.isoDate <= options.customEndIso!)
      : dailyTimeline.filter((p) => p.dayOffset >= anchorEndOffset && p.dayOffset < anchorEndOffset + windowDays);

  // Weekly / daily buckets
  const bucketCount = range === "7D" ? 7 : range === "30D" ? 5 : 12;
  const bucketSpan = Math.max(1, Math.ceil(windowDays / bucketCount));
  const weeklyBuckets = Array.from({ length: bucketCount }, (_, i) => {
    const startOff = anchorEndOffset + i * bucketSpan;
    const endOff = startOff + bucketSpan;
    const bucketRuns = inRange.filter((r) => r.dayOffset >= startOff && r.dayOffset < endOff);
    const km = Math.round(bucketRuns.reduce((s, r) => s + r.km, 0) * 10) / 10;
    const loadTss = Math.round(bucketRuns.reduce((s, r) => s + r.loadTss, 0) * 10) / 10;
    const dEnd = new Date(baseDate);
    dEnd.setUTCDate(baseDate.getUTCDate() - startOff);
    const label =
      bucketSpan === 1
        ? dEnd.toLocaleDateString("en-US", { weekday: "short", timeZone: "UTC" })
        : dEnd.toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
    return {
      label,
      km,
      loadTss,
      sessions: bucketRuns.length,
      targetKm: Math.round((weeklyTargetKm * (bucketSpan / 7)) * 10) / 10,
    };
  }).reverse();

  // Cumulative distance curve
  let runningTotal = 0;
  const cumulativeSeries = sortedAsc.map((r) => {
    runningTotal = Math.round((runningTotal + r.km) * 10) / 10;
    return {
      id: r.id,
      dateLabel: r.dateLabel,
      isoDate: r.isoDate,
      cumulativeKm: runningTotal,
      sessionKm: r.km,
    };
  });

  // Pace progression & HR vs Pace scatter
  const paceProgression = sortedAsc.map((r) => ({
    id: r.id,
    dateLabel: r.dateLabel,
    paceSecPerKm: r.paceSecPerKm,
    paceMinPerKm: Math.round((r.paceSecPerKm / 60) * 100) / 100,
    hr: r.hr,
    title: r.title,
    workoutType: r.workoutType,
  }));

  const hrVsPaceScatter = sortedAsc.map((r) => ({
    id: r.id,
    title: r.title,
    dateLabel: r.dateLabel,
    paceMinPerKm: Math.round((r.paceSecPerKm / 60) * 100) / 100,
    hr: r.hr,
    km: r.km,
    workoutType: r.workoutType,
  }));

  // Workout type distribution
  const workoutTypes: WorkoutType[] = ["Easy", "Long", "Tempo", "Intervals", "Recovery", "Race"];
  const workoutDistribution = workoutTypes
    .map((type) => {
      const subset = inRange.filter((r) => r.workoutType === type);
      const km = Math.round(subset.reduce((s, r) => s + r.km, 0) * 10) / 10;
      return {
        type,
        count: subset.length,
        km,
        pct: totalKm > 0 ? Math.round((km / totalKm) * 100) : 0,
        color: WORKOUT_COLORS[type],
      };
    })
    .filter((x) => x.count > 0);

  // Surface distribution
  const surfaces: SurfaceType[] = ["Road", "Track", "Treadmill"];
  const surfaceDistribution = surfaces
    .map((surface) => {
      const subset = inRange.filter((r) => r.surface === surface);
      const km = Math.round(subset.reduce((s, r) => s + r.km, 0) * 10) / 10;
      return {
        surface,
        count: subset.length,
        km,
        pct: totalKm > 0 ? Math.round((km / totalKm) * 100) : 0,
        color: SURFACE_COLORS[surface],
      };
    })
    .filter((x) => x.count > 0);

  // Duration histogram
  const durationBuckets = [
    { bucket: "< 30m", min: 0, max: 30 },
    { bucket: "30–45m", min: 30, max: 45 },
    { bucket: "45–60m", min: 45, max: 60 },
    { bucket: "60–90m", min: 60, max: 90 },
    { bucket: "90m+", min: 90, max: Infinity },
  ];
  const durationHistogram = durationBuckets.map((b) => {
    const sub = inRange.filter((r) => r.minutes >= b.min && r.minutes < b.max);
    return {
      bucket: b.bucket,
      count: sub.length,
      totalKm: Math.round(sub.reduce((s, r) => s + r.km, 0) * 10) / 10,
    };
  });

  // Monthly summary
  const monthMap = new Map<string, TrainingActivity[]>();
  for (const r of sortedAsc) {
    const d = new Date(r.isoDate + "T00:00:00Z");
    const label = d.toLocaleDateString("en-US", { month: "short", year: "numeric", timeZone: "UTC" });
    const list = monthMap.get(label) || [];
    list.push(r);
    monthMap.set(label, list);
  }
  const monthlySummary = Array.from(monthMap.entries()).map(([month, list]) => {
    const mKm = Math.round(list.reduce((s, r) => s + r.km, 0) * 10) / 10;
    const mMin = list.reduce((s, r) => s + r.minutes, 0);
    return {
      month,
      km: mKm,
      sessions: list.length,
      avgPaceSec: mKm > 0 ? Math.round((mMin * 60) / mKm) : 0,
      avgHr: Math.round(list.reduce((s, r) => s + r.hr, 0) / list.length),
      elevationM: Math.round(list.reduce((s, r) => s + r.elevationM, 0)),
    };
  });

  // 90-day calendar heatmap
  const calendarHeatmap: HeatmapCell[] = dailyTimeline.map((p) => {
    const dayRuns = runsByOffset.get(p.dayOffset) || [];
    let level: HeatmapCell["level"] = 0;
    if (p.dailyKm >= 18) level = 4;
    else if (p.dailyKm >= 11) level = 3;
    else if (p.dailyKm >= 6) level = 2;
    else if (p.dailyKm > 0) level = 1;
    return {
      isoDate: p.isoDate,
      dateLabel: p.dateLabel,
      dayOffset: p.dayOffset,
      km: p.dailyKm,
      loadTss: p.dailyTss,
      sessions: dayRuns.length,
      level,
      runIds: dayRuns.map((r) => r.id),
    };
  });

  // Contextual plain-English insights
  const insights: ComputedTrainingMetrics["insights"] = [];
  if (acwr > 1.25) {
    insights.push({
      title: "Acute Workload Spike Detected",
      category: "caution",
      metricTag: `ACWR ${acwr.toFixed(2)}`,
      summary: `7-day training load (${acuteLoad7d} TSS) is ${Math.round((acwr - 1) * 100)}% above your 28-day weekly average (${chronicLoad28d} TSS). Schedule an easy recovery day before your next quality session.`,
    });
  } else if (tsb >= 3) {
    insights.push({
      title: "Freshness Window Active",
      category: "recovery",
      metricTag: `TSB +${tsb.toFixed(1)}`,
      summary: `Recent volume reduction lifted Training Stress Balance to +${tsb.toFixed(1)}. You are retaining chronic aerobic fitness with low residual fatigue.`,
    });
  } else {
    insights.push({
      title: "Steady Aerobic Alignment",
      category: "performance",
      metricTag: `ACWR ${acwr.toFixed(2)}`,
      summary: `Your 7-day load (${acuteLoad7d} TSS) sits within the balanced 0.80–1.30 band against your 28-day baseline (${chronicLoad28d} TSS).`,
    });
  }

  if (delta.hasComparison && delta.paceDeltaSec !== null && Math.abs(delta.paceDeltaSec) >= 3) {
    const faster = delta.paceDeltaSec < 0;
    insights.push({
      title: faster ? "Average Pace Accelerating" : "Slower Average Block Pace",
      category: faster ? "performance" : "recovery",
      metricTag: `${faster ? "" : "+"}${delta.paceDeltaSec}s/km`,
      summary: faster
        ? `Average pace improved by ${Math.abs(delta.paceDeltaSec)} sec/km compared with the preceding ${windowDays}-day block.`
        : `Average pace shifted ${delta.paceDeltaSec} sec/km slower than the prior block, reflecting either more recovery miles or thermal/terrain load.`,
    });
  }

  const easyRecoveryKm = inRange
    .filter((r) => r.workoutType === "Easy" || r.workoutType === "Recovery" || r.workoutType === "Long")
    .reduce((s, r) => s + r.km, 0);
  if (totalKm > 0) {
    const aerobicPct = Math.round((easyRecoveryKm / totalKm) * 100);
    insights.push({
      title: "Intensity Polarization Check",
      category: aerobicPct >= 72 ? "performance" : "caution",
      metricTag: `${aerobicPct}% Aerobic`,
      summary: `${aerobicPct}% of your ${totalKm} km window was completed as Easy, Recovery, or aerobic Long mileage, keeping stress sustainable.`,
    });
  }

  return {
    range,
    windowDays,
    anchorEndOffset,
    sessions: inRange.length,
    totalKm,
    totalMin,
    totalElevationM,
    avgPaceSec,
    avgPaceText,
    avgHr,
    acuteLoad7d,
    chronicLoad28d,
    ctl,
    atl,
    tsb,
    acwr,
    readiness,
    readinessBand,
    acwrLabel,
    acwrExplanation,
    tsbExplanation,
    inRange: sortedDesc,
    delta,
    weeklyBuckets,
    cumulativeSeries,
    ctlAtlSeries,
    paceProgression,
    hrVsPaceScatter,
    workoutDistribution,
    surfaceDistribution,
    durationHistogram,
    monthlySummary,
    calendarHeatmap,
    insights,
  };
}

export type RaceDistanceKey = "5k" | "10k" | "half" | "marathon" | "custom";
export type PacingStrategy = "even" | "negative" | "positive" | "custom";

export const RACE_DISTANCES_KM: Record<Exclude<RaceDistanceKey, "custom">, number> = {
  "5k": 5,
  "10k": 10,
  half: 21.0975,
  marathon: 42.195,
};

export interface RaceSimulatorInput {
  distanceKey: RaceDistanceKey;
  customDistanceKm: number;
  mode: "target_time" | "riegel_from_recent";
  targetTimeSec: number;
  recentDistanceKm: number;
  recentTimeSec: number;
  strategy: PacingStrategy;
  customSkewPct: number; // -8 to +8: negative = start slower/finish faster (negative split)
}

export interface RaceSplitPoint {
  kmIndex: number;
  label: string;
  segmentKm: number;
  splitPaceSecPerKm: number;
  splitTimeSec: number;
  cumulativeTimeSec: number;
  deltaFromAvgSec: number;
}

export interface RaceSimulatorResult {
  distanceKm: number;
  predictedTotalSec: number;
  avgPaceSecPerKm: number;
  firstHalfTimeSec: number;
  secondHalfTimeSec: number;
  halfDiffSec: number;
  effectiveSkewPct: number;
  splits: RaceSplitPoint[];
  otherDistances: { key: Exclude<RaceDistanceKey, "custom">; label: string; distanceKm: number; timeSec: number; paceSec: number }[];
}

export function computeRaceSimulator(input: RaceSimulatorInput): RaceSimulatorResult {
  const distanceKm =
    input.distanceKey === "custom"
      ? Math.max(1, Math.min(100, input.customDistanceKm || 10))
      : RACE_DISTANCES_KM[input.distanceKey];

  let predictedTotalSec = Math.max(60, input.targetTimeSec);
  if (input.mode === "riegel_from_recent") {
    const d1 = Math.max(1, input.recentDistanceKm || 5);
    const t1 = Math.max(60, input.recentTimeSec || 1200);
    // Riegel endurance equivalence formula: T2 = T1 * (D2 / D1)^1.06
    predictedTotalSec = Math.round(t1 * Math.pow(distanceKm / d1, 1.06));
  }

  const avgPaceSecPerKm = predictedTotalSec / distanceKm;

  // Strategy skew: negative value means start slower (+paceSec), finish faster (-paceSec) => negative split
  let skewFrac = 0;
  if (input.strategy === "negative") skewFrac = -0.035; // 3.5% negative split
  else if (input.strategy === "positive") skewFrac = 0.035;
  else if (input.strategy === "custom") skewFrac = Math.max(-0.08, Math.min(0.08, input.customSkewPct / 100));

  // Build km segments (final segment can be fractional, e.g. 0.1 km for half marathon)
  const fullKms = Math.floor(distanceKm);
  const remainder = Math.round((distanceKm - fullKms) * 1000) / 1000;
  const segments: { kmIndex: number; segmentKm: number; label: string }[] = [];
  for (let i = 1; i <= fullKms; i++) {
    segments.push({ kmIndex: i, segmentKm: 1, label: `KM ${i}` });
  }
  if (remainder > 0.02) {
    segments.push({
      kmIndex: fullKms + 1,
      segmentKm: remainder,
      label: `KM ${distanceKm.toFixed(1)}`,
    });
  }

  // Compute raw weights linearly across progress [-1 .. +1], centered so weighted sum matches distanceKm
  const rawSplits = segments.map((seg, idx) => {
    const progress = segments.length > 1 ? (idx / (segments.length - 1)) * 2 - 1 : 0; // -1 at start, +1 at finish
    // For negative split (skewFrac < 0): start slower (+|skewFrac|), finish faster (-|skewFrac|)
    const paceMultiplier = 1 + progress * skewFrac;
    const rawPace = avgPaceSecPerKm * paceMultiplier;
    return { ...seg, rawTime: rawPace * seg.segmentKm };
  });

  // Normalize exact sum so splits always sum to predictedTotalSec
  const rawSum = rawSplits.reduce((s, r) => s + r.rawTime, 0);
  const normFactor = rawSum > 0 ? predictedTotalSec / rawSum : 1;

  let cumulative = 0;
  const splits: RaceSplitPoint[] = rawSplits.map((seg, idx) => {
    const exactTime =
      idx === rawSplits.length - 1
        ? Math.max(1, Math.round(predictedTotalSec - cumulative))
        : Math.max(1, Math.round(seg.rawTime * normFactor));
    cumulative += exactTime;
    const splitPace = exactTime / seg.segmentKm;
    return {
      kmIndex: seg.kmIndex,
      label: seg.label,
      segmentKm: seg.segmentKm,
      splitPaceSecPerKm: Math.round(splitPace),
      splitTimeSec: exactTime,
      cumulativeTimeSec: cumulative,
      deltaFromAvgSec: Math.round(splitPace - avgPaceSecPerKm),
    };
  });

  // Compute exact distance-based half splits (distanceKm / 2)
  const halfDistance = distanceKm / 2;
  let coveredKm = 0;
  let firstHalfExact = 0;
  for (const sp of splits) {
    if (coveredKm + sp.segmentKm <= halfDistance) {
      firstHalfExact += sp.splitTimeSec;
      coveredKm += sp.segmentKm;
    } else if (coveredKm < halfDistance) {
      const frac = (halfDistance - coveredKm) / sp.segmentKm;
      firstHalfExact += sp.splitTimeSec * frac;
      coveredKm = halfDistance;
      break;
    }
  }
  const firstHalfTimeSec = Math.round(firstHalfExact);
  const secondHalfTimeSec = Math.max(1, cumulative - firstHalfTimeSec);

  // Riegel equivalents across standard distances using current total as T1
  const otherDistances: RaceSimulatorResult["otherDistances"] = (
    [
      { key: "5k", label: "5K", distanceKm: 5 },
      { key: "10k", label: "10K", distanceKm: 10 },
      { key: "half", label: "Half Marathon", distanceKm: 21.0975 },
      { key: "marathon", label: "Marathon", distanceKm: 42.195 },
    ] as const
  ).map((d) => {
    const t = Math.round(predictedTotalSec * Math.pow(d.distanceKm / distanceKm, 1.06));
    return {
      key: d.key,
      label: d.label,
      distanceKm: d.distanceKm,
      timeSec: t,
      paceSec: Math.round(t / d.distanceKm),
    };
  });

  return {
    distanceKm,
    predictedTotalSec: cumulative,
    avgPaceSecPerKm: Math.round(avgPaceSecPerKm),
    firstHalfTimeSec,
    secondHalfTimeSec,
    halfDiffSec: secondHalfTimeSec - firstHalfTimeSec,
    effectiveSkewPct: Math.round(skewFrac * 1000) / 10,
    splits,
    otherDistances,
  };
}

export interface CoachStructuredResponse {
  mode: "rule_based_demo" | "gemini_backend";
  headline: string;
  answer: string;
  metricsCited: { label: string; value: string }[];
  referencedActivities: TrainingActivity[];
  suggestedRoute?: { label: string; href: string };
}

export function generateDeterministicCoachReply(
  query: string,
  athlete: AthleteProfile,
  metrics: ComputedTrainingMetrics
): CoachStructuredResponse {
  const q = query.toLowerCase();
  const longestRun = [...metrics.inRange].sort((a, b) => b.km - a.km)[0];
  const fastestRun = [...metrics.inRange].sort((a, b) => a.paceSecPerKm - b.paceSecPerKm)[0];
  const recentRuns = metrics.inRange.slice(0, 3);

  if (q.includes("longest") || q.includes("furthest")) {
    return {
      mode: "rule_based_demo",
      headline: longestRun ? `Longest session: ${longestRun.title}` : "No sessions in selected range",
      answer: longestRun
        ? `Within the selected ${metrics.range} window for ${athlete.shortName}, the longest run was **${longestRun.title}** on **${longestRun.dateLabel}** covering **${longestRun.km} km** in ${longestRun.minutes} min (${formatPaceFromSeconds(longestRun.paceSecPerKm)}, ${longestRun.hr} bpm, +${longestRun.elevationM} m climb).`
        : `No runs were logged in this window for ${athlete.shortName}. Expand the range to 30D or 90D to inspect endurance sessions.`,
      metricsCited: longestRun
        ? [
            { label: "Distance", value: `${longestRun.km} km` },
            { label: "Pace", value: formatPaceFromSeconds(longestRun.paceSecPerKm) },
            { label: "Load Proxy", value: `${longestRun.loadTss} TSS` },
          ]
        : [],
      referencedActivities: longestRun ? [longestRun] : [],
      suggestedRoute: { label: "Open Activity Explorer", href: "/activities" },
    };
  }

  if (q.includes("workload") || q.includes("acwr") || q.includes("tsb") || q.includes("readiness") || q.includes("fatigue")) {
    return {
      mode: "rule_based_demo",
      headline: `Workload status: ${metrics.acwrLabel} (ACWR ${metrics.acwr.toFixed(2)})`,
      answer: `${athlete.shortName}'s 7-day acute load is **${metrics.acuteLoad7d} TSS** compared against a 28-day weekly average of **${metrics.chronicLoad28d} TSS**, giving an **ACWR of ${metrics.acwr.toFixed(2)}** and **TSB of ${metrics.tsb >= 0 ? "+" : ""}${metrics.tsb.toFixed(1)}**. ${metrics.acwrExplanation} Note: these are training-load proxies, not medical evaluations.`,
      metricsCited: [
        { label: "Readiness Proxy", value: `${metrics.readiness}/100` },
        { label: "ACWR Ratio", value: metrics.acwr.toFixed(2) },
        { label: "TSB Balance", value: `${metrics.tsb >= 0 ? "+" : ""}${metrics.tsb.toFixed(1)}` },
      ],
      referencedActivities: recentRuns,
      suggestedRoute: { label: "Open Readiness Lab", href: "/readiness" },
    };
  }

  if (q.includes("pace") || q.includes("faster") || q.includes("progression") || q.includes("speed")) {
    const paceTrendMsg =
      metrics.delta.hasComparison && metrics.delta.paceDeltaSec !== null
        ? metrics.delta.paceDeltaSec < 0
          ? `Average pace improved by **${Math.abs(metrics.delta.paceDeltaSec)} sec/km** versus the prior ${metrics.windowDays}-day block.`
          : `Average pace shifted **${metrics.delta.paceDeltaSec} sec/km** slower versus the prior ${metrics.windowDays}-day block.`
        : `Across ${metrics.sessions} sessions, average pace is **${metrics.avgPaceText}**.`;

    return {
      mode: "rule_based_demo",
      headline: `Pace summary: ${metrics.avgPaceText}`,
      answer: `${paceTrendMsg} ${fastestRun ? `Fastest session in window: **${fastestRun.title}** (${fastestRun.dateLabel}) at **${formatPaceFromSeconds(fastestRun.paceSecPerKm)}**.` : ""}`,
      metricsCited: [
        { label: "Window Avg Pace", value: metrics.avgPaceText },
        { label: "Avg Heart Rate", value: `${metrics.avgHr} bpm` },
        ...(fastestRun ? [{ label: "Fastest Pace", value: formatPaceFromSeconds(fastestRun.paceSecPerKm) }] : []),
      ],
      referencedActivities: fastestRun ? [fastestRun, ...recentRuns.filter((r) => r.id !== fastestRun.id).slice(0, 2)] : recentRuns,
      suggestedRoute: { label: "View Pace Charts", href: "/analytics" },
    };
  }

  if (q.includes("compare") || q.includes("period") || q.includes("volume") || q.includes("changed")) {
    const deltaLine =
      metrics.delta.hasComparison && metrics.delta.distanceDeltaPct !== null
        ? `Total distance shifted **${metrics.delta.distanceDeltaPct >= 0 ? "+" : ""}${metrics.delta.distanceDeltaPct}%** (${metrics.delta.sessionsDelta! >= 0 ? "+" : ""}${metrics.delta.sessionsDelta} sessions) compared with the previous ${metrics.windowDays}-day period.`
        : `Expand or select 7D/30D to view period-over-period volume deltas (90D spans the full archive).`;

    return {
      mode: "rule_based_demo",
      headline: `${metrics.range} Volume: ${metrics.totalKm} km across ${metrics.sessions} runs`,
      answer: `${athlete.shortName} logged **${metrics.totalKm} km** over **${formatDuration(metrics.totalMin)}** (${metrics.sessions} sessions, +${metrics.totalElevationM} m elevation). ${deltaLine}`,
      metricsCited: [
        { label: "Distance", value: `${metrics.totalKm} km` },
        { label: "Sessions", value: `${metrics.sessions}` },
        { label: "Training Time", value: formatDuration(metrics.totalMin) },
      ],
      referencedActivities: recentRuns,
      suggestedRoute: { label: "Compare Athletes", href: "/compare" },
    };
  }

  // Default overview summary
  return {
    mode: "rule_based_demo",
    headline: `${athlete.shortName} — ${metrics.range} Training Brief`,
    answer: `Over **${metrics.range}**, ${athlete.shortName} logged **${metrics.totalKm} km** across **${metrics.sessions} runs** at an average pace of **${metrics.avgPaceText}** (${metrics.avgHr} bpm avg HR). Current workload sits at **ACWR ${metrics.acwr.toFixed(2)}** (${metrics.acwrLabel}) with a **Readiness Proxy of ${metrics.readiness}/100**.`,
    metricsCited: [
      { label: "Volume", value: `${metrics.totalKm} km` },
      { label: "Avg Pace", value: metrics.avgPaceText },
      { label: "Readiness", value: `${metrics.readiness}/100` },
    ],
    referencedActivities: recentRuns,
    suggestedRoute: { label: "Explore 25 Scenarios", href: "/scenarios" },
  };
}

export function activitiesToCsv(runs: TrainingActivity[]): string {
  const headers = [
    "id",
    "date",
    "athleteId",
    "title",
    "workoutType",
    "surface",
    "distance_km",
    "duration_min",
    "pace_sec_per_km",
    "avg_hr_bpm",
    "elevation_m",
    "load_tss",
    "scenarioId",
  ];
  const escape = (v: string | number) => {
    const s = String(v);
    return s.includes(",") || s.includes('"') || s.includes("\n") ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const rows = runs.map((r) =>
    [
      r.id,
      r.isoDate,
      r.athleteId,
      r.title,
      r.workoutType,
      r.surface,
      r.km,
      r.minutes,
      r.paceSecPerKm,
      r.hr,
      r.elevationM,
      r.loadTss,
      r.scenarioId,
    ]
      .map(escape)
      .join(",")
  );
  return [headers.join(","), ...rows].join("\n");
}

export function getAthleteById(id: string): AthleteProfile {
  return ATHLETE_PROFILES.find((a) => a.id === id) || ATHLETE_PROFILES[0];
}
