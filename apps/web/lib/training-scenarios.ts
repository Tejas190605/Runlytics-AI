export type RangeKey = "7D" | "30D" | "90D";

export interface AthleteProfile {
  id: string;
  name: string;
  focus: string;
  weeklyTargetKm: number;
  thresholdPaceSec: number;
}

export interface TrainingActivity {
  id: string;
  athleteId: string;
  dayOffset: number; // 0 = today, 89 = 90 days ago
  dateLabel: string;
  title: string;
  scenarioId: string;
  scenarioCategory: string;
  workoutType: "Easy" | "Long" | "Tempo" | "Intervals" | "Recovery" | "Race";
  surface: "Road" | "Treadmill" | "Track";
  km: number;
  minutes: number;
  elevationM: number;
  hr: number;
}

export interface TrainingScenario {
  id: string;
  title: string;
  category: "Volume Block" | "Race Prep" | "Workout Type" | "Progression" | "Load Analytics";
  athleteId: string;
  recommendedRange: RangeKey;
  description: string;
  expectedSignal: string;
}

export const ATHLETE_PROFILES: AthleteProfile[] = [
  { id: "ath-aarav", name: "Aarav Deshmukh (Synthetic)", focus: "Half-Marathon & 10K Build", weeklyTargetKm: 54, thresholdPaceSec: 278 },
  { id: "ath-maya", name: "Maya Iyer (Synthetic)", focus: "Marathon Base & High Volume", weeklyTargetKm: 72, thresholdPaceSec: 292 },
  { id: "ath-dev", name: "Dev Kapoor (Synthetic)", focus: "Beginner 5K & Return-to-Run", weeklyTargetKm: 28, thresholdPaceSec: 345 },
];

export const TRAINING_SCENARIOS: TrainingScenario[] = [
  { id: "RL-01", title: "Beginner Running Week", category: "Volume Block", athleteId: "ath-dev", recommendedRange: "7D", description: "Low-impact 3-session starter microcycle with walk/jog intervals.", expectedSignal: "Low acute strain, ACWR ~0.85–1.00." },
  { id: "RL-02", title: "Deload / Recovery Week", category: "Volume Block", athleteId: "ath-aarav", recommendedRange: "7D", description: "Planned 30% volume reduction allowing positive TSB rebound.", expectedSignal: "Positive TSB (+4 to +9) & reduced fatigue." },
  { id: "RL-03", title: "High-Volume Peak Week", category: "Volume Block", athleteId: "ath-maya", recommendedRange: "7D", description: "Peak marathon mileage block with 28km Sunday long run.", expectedSignal: "Elevated acute load & ACWR near 1.15–1.30." },
  { id: "RL-04", title: "Low-Volume Maintenance Week", category: "Volume Block", athleteId: "ath-dev", recommendedRange: "7D", description: "Compact 20–25km maintenance week preserving aerobic base.", expectedSignal: "Balanced readiness score >= 85." },
  { id: "RL-05", title: "Consistent Training Month", category: "Volume Block", athleteId: "ath-aarav", recommendedRange: "30D", description: "Four consecutive weeks within +/-8% of target mileage.", expectedSignal: "Stable ACWR in 0.95–1.10 sweet spot." },
  { id: "RL-06", title: "Rapid Mileage Ramp-Up", category: "Load Analytics", athleteId: "ath-maya", recommendedRange: "30D", description: "Aggressive week-over-week build testing acute-chronic spike alert.", expectedSignal: "ACWR > 1.25 workload caution flag." },
  { id: "RL-07", title: "Taper / Reduced Training Period", category: "Load Analytics", athleteId: "ath-maya", recommendedRange: "30D", description: "Pre-race 14-day taper shedding acute fatigue while keeping fitness.", expectedSignal: "Rising TSB toward +8 peak freshness." },
  { id: "RL-08", title: "5K Speed Preparation", category: "Race Prep", athleteId: "ath-dev", recommendedRange: "30D", description: "Short VO2max track repeats paired with easy aerobic mileage.", expectedSignal: "Faster average pace trend in recent 14 days." },
  { id: "RL-09", title: "10K Threshold Preparation", category: "Race Prep", athleteId: "ath-aarav", recommendedRange: "30D", description: "Sustained cruise intervals targeting 4:35/km threshold rhythm.", expectedSignal: "Heart rate ~162–168 bpm on threshold days." },
  { id: "RL-10", title: "Half-Marathon Build Block", category: "Race Prep", athleteId: "ath-aarav", recommendedRange: "90D", description: "12-week progressive long runs up to 21km with tempo finishes.", expectedSignal: "Steady 90D cumulative mileage growth." },
  { id: "RL-11", title: "Marathon Endurance Cycle", category: "Race Prep", athleteId: "ath-maya", recommendedRange: "90D", description: "90-day high-mileage durability cycle across road & track.", expectedSignal: "Highest 90D volume (>750 km) & CTL build." },
  { id: "RL-12", title: "Aerobic Easy Run", category: "Workout Type", athleteId: "ath-aarav", recommendedRange: "7D", description: "Conversational Zone 2 effort building mitochondrial density.", expectedSignal: "Sub-145 bpm heart rate with steady cadence." },
  { id: "RL-13", title: "Weekend Long Run", category: "Workout Type", athleteId: "ath-maya", recommendedRange: "7D", description: "24–28km endurance anchor session on rolling road loop.", expectedSignal: "Highest single-session training load & elevation." },
  { id: "RL-14", title: "Lactate Tempo Run", category: "Workout Type", athleteId: "ath-aarav", recommendedRange: "7D", description: "Continuous 25-minute tempo segment at threshold pace.", expectedSignal: "Balanced high aerobic stimulus without anaerobic spikes." },
  { id: "RL-15", title: "Track Interval Session (6x800m)", category: "Workout Type", athleteId: "ath-aarav", recommendedRange: "7D", description: "High-intensity track repeats with 90s active jog recovery.", expectedSignal: "Fastest min/km split and peak HR > 165 bpm." },
  { id: "RL-16", title: "Active Recovery Shakeout", category: "Workout Type", athleteId: "ath-maya", recommendedRange: "7D", description: "Short 4.5km low-HR flush day after long run.", expectedSignal: "Low HR (<132 bpm) keeping streak intact." },
  { id: "RL-17", title: "Treadmill Controlled Session", category: "Workout Type", athleteId: "ath-dev", recommendedRange: "30D", description: "Indoor 1% incline treadmill run during heavy rain.", expectedSignal: "0m GPS elevation change, uniform pace." },
  { id: "RL-18", title: "Rolling Road Loop", category: "Workout Type", athleteId: "ath-aarav", recommendedRange: "30D", description: "Hilly outdoor road route with +185m elevation gain.", expectedSignal: "Pace-adjusted effort reflected in elevated HR." },
  { id: "RL-19", title: "90-Day Pace Improvement", category: "Progression", athleteId: "ath-aarav", recommendedRange: "90D", description: "Measured 18 sec/km aerobic pace gain at matched heart rate.", expectedSignal: "Positive pace delta comparing early vs recent 30D." },
  { id: "RL-20", title: "Heat-Induced Pace Regression", category: "Progression", athleteId: "ath-maya", recommendedRange: "30D", description: "Higher ambient temperature causing +12 sec/km cardiac drift.", expectedSignal: "Elevated HR relative to pace in mid-block." },
  { id: "RL-21", title: "Mid-Block Training Interruption", category: "Progression", athleteId: "ath-dev", recommendedRange: "90D", description: "10-day travel gap followed by structured ramp-in.", expectedSignal: "Temporary CTL dip and low ACWR upon restart." },
  { id: "RL-22", title: "Return-to-Training Ramp", category: "Progression", athleteId: "ath-dev", recommendedRange: "30D", description: "Gradual 15% weekly mileage rebuild post-break.", expectedSignal: "Controlled ACWR below 1.10 threshold." },
  { id: "RL-23", title: "ACWR Sweet-Spot Comparison", category: "Load Analytics", athleteId: "ath-aarav", recommendedRange: "30D", description: "Compares 7-day acute load against 28-day chronic baseline.", expectedSignal: "ACWR inside 0.80–1.30 optimal zone." },
  { id: "RL-24", title: "Fitness (CTL) vs Fatigue (ATL)", category: "Load Analytics", athleteId: "ath-maya", recommendedRange: "90D", description: "Tracks long-term fitness accumulation against short-term fatigue.", expectedSignal: "CTL & ATL curves + derived TSB." },
  { id: "RL-25", title: "10K Time-Trial Race Analysis", category: "Race Prep", athleteId: "ath-aarav", recommendedRange: "30D", description: "Simulated 10K benchmark effort evaluating peak race readiness.", expectedSignal: "Peak pace output & post-race recovery load." },
];

export function generateSyntheticActivities(): TrainingActivity[] {
  const activities: TrainingActivity[] = [];
  const baseDate = new Date(Date.UTC(2026, 11, 4));
  let idSeq = 1;

  for (const ath of ATHLETE_PROFILES) {
    const scale = ath.id === "ath-maya" ? 1.32 : ath.id === "ath-dev" ? 0.54 : 1.0;
    const basePaceSec = ath.thresholdPaceSec;

    // 60+ sessions per athlete across 90 days = 189 total activities
    for (let dayOffset = 0; dayOffset < 90; dayOffset++) {
      // Simulate realistic rest days + 10-day interruption for Dev around day 45-54
      if (dayOffset % 7 === 4) continue;
      if (ath.id === "ath-dev" && dayOffset >= 45 && dayOffset <= 54) continue;
      if (ath.id === "ath-dev" && dayOffset % 7 === 1) continue;

      const d = new Date(baseDate);
      d.setUTCDate(baseDate.getUTCDate() - dayOffset);
      const dateLabel = d.toLocaleDateString("en-US", { month: "short", day: "2-digit", timeZone: "UTC" });

      const slot = dayOffset % 7;
      let workoutType: TrainingActivity["workoutType"] = "Easy";
      let title = "Aerobic Base";
      let km = 7.2 * scale;
      let paceSec = basePaceSec + 42;
      let hr = 142;
      let elev = 45;
      let surface: TrainingActivity["surface"] = "Road";

      if (slot === 0) {
        workoutType = "Long";
        title = ath.id === "ath-maya" ? "Marathon Long Run" : "Weekend Long Run";
        km = 15.5 * scale;
        paceSec = basePaceSec + 28;
        hr = 151;
        elev = 145;
      } else if (slot === 2) {
        workoutType = "Intervals";
        title = "Track Speed Intervals";
        km = 9.5 * scale;
        paceSec = basePaceSec - 14;
        hr = 166;
        elev = 12;
        surface = "Track";
      } else if (slot === 5) {
        workoutType = dayOffset === 7 ? "Race" : "Tempo";
        title = dayOffset === 7 ? "10K Benchmark Effort" : "Lactate Tempo Run";
        km = 9.0 * scale;
        paceSec = basePaceSec + 4;
        hr = 160;
        elev = 68;
      } else if (slot === 6) {
        workoutType = "Recovery";
        title = "Active Recovery Shakeout";
        km = 4.6 * scale;
        paceSec = basePaceSec + 62;
        hr = 130;
        elev = 18;
        surface = dayOffset % 14 === 6 ? "Treadmill" : "Road";
      }

      // Progression over 90 days (slightly faster in recent 30 days)
      const improvementFactor = 1 - (90 - dayOffset) * 0.0005;
      const finalKm = Math.round(km * 10) / 10;
      const finalMinutes = Math.max(18, Math.round((finalKm * paceSec * improvementFactor) / 60));
      const sc = TRAINING_SCENARIOS[(idSeq - 1) % TRAINING_SCENARIOS.length];

      activities.push({
        id: `ACT-${String(idSeq).padStart(3, "0")}`,
        athleteId: ath.id,
        dayOffset,
        dateLabel,
        title,
        scenarioId: sc.id,
        scenarioCategory: sc.category,
        workoutType,
        surface,
        km: finalKm,
        minutes: finalMinutes,
        elevationM: surface === "Treadmill" ? 0 : elev,
        hr,
      });
      idSeq += 1;
    }
  }
  return activities;
}

export function formatPace(km: number, minutes: number): string {
  if (km <= 0) return "0:00 /km";
  const secPerKm = Math.round((minutes * 60) / km);
  const mins = Math.floor(secPerKm / 60);
  const secs = secPerKm % 60;
  return `${mins}:${String(secs).padStart(2, "0")} /km`;
}

export function computeTrainingMetrics(allAthleteRuns: TrainingActivity[], range: RangeKey) {
  const days = range === "7D" ? 7 : range === "30D" ? 30 : 90;
  const inRange = allAthleteRuns.filter((r) => r.dayOffset < days);
  const totalKm = Math.round(inRange.reduce((s, r) => s + r.km, 0) * 10) / 10;
  const totalMin = inRange.reduce((s, r) => s + r.minutes, 0);
  const avgHr = inRange.length > 0 ? Math.round(inRange.reduce((s, r) => s + r.hr, 0) / inRange.length) : 0;

  // Genuine Acute (last 7d) vs Chronic (28d weekly avg) workload calculations
  const acuteKm = allAthleteRuns.filter((r) => r.dayOffset < 7).reduce((s, r) => s + r.km, 0);
  const chronic28Km = allAthleteRuns.filter((r) => r.dayOffset < 28).reduce((s, r) => s + r.km, 0) / 4;
  const acwrVal = chronic28Km > 0 ? acuteKm / chronic28Km : 1.0;

  // Derived ATL / CTL / TSB proxy from real synthetic mileage
  const atl = Math.round(acuteKm * 7.8);
  const ctl = Math.round(chronic28Km * 7.8);
  const tsb = Math.round((ctl - atl) * 0.12 * 10) / 10;
  const readiness = Math.max(52, Math.min(96, Math.round(82 + tsb * 1.1)));

  // Build 7 chart buckets over selected range
  const bucketSize = Math.max(1, Math.floor(days / 7));
  const bars = Array.from({ length: 7 }, (_, idx) => {
    const start = idx * bucketSize;
    const end = idx === 6 ? days : (idx + 1) * bucketSize;
    const sum = inRange
      .filter((r) => r.dayOffset >= start && r.dayOffset < end)
      .reduce((s, r) => s + r.km, 0);
    return Math.round(sum * 10) / 10;
  }).reverse();

  return {
    sessions: inRange.length,
    totalKm,
    totalMin,
    avgPace: formatPace(totalKm, totalMin),
    avgHr,
    acuteLoad: atl,
    chronicLoad: ctl,
    acwr: acwrVal.toFixed(2),
    tsb: `${tsb >= 0 ? "+" : ""}${tsb.toFixed(1)}`,
    readiness,
    bars,
    inRange,
  };
}
