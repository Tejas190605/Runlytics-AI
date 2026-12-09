export type RangeKey = "7D" | "30D" | "90D" | "CUSTOM";

export type WorkoutType = "Easy" | "Long" | "Tempo" | "Intervals" | "Recovery" | "Race";
export type SurfaceType = "Road" | "Treadmill" | "Track";
export type ScenarioCategory =
  | "Volume Block"
  | "Race Prep"
  | "Workout Type"
  | "Progression"
  | "Load Analytics";

export interface AthleteProfile {
  id: string;
  name: string;
  shortName: string;
  focus: string;
  weeklyTargetKm: number;
  thresholdPaceSec: number;
  restingHr: number;
  maxHr: number;
  weightKg: number;
  accentColor: string;
  bio: string;
}

export interface TrainingActivity {
  id: string;
  athleteId: string;
  dayOffset: number; // 0 = Dec 04, 2026; 89 = Sep 06, 2026
  isoDate: string; // YYYY-MM-DD
  dateLabel: string; // e.g. "Dec 04"
  title: string;
  scenarioId: string;
  scenarioCategory: ScenarioCategory;
  workoutType: WorkoutType;
  surface: SurfaceType;
  km: number;
  minutes: number;
  paceSecPerKm: number;
  elevationM: number;
  hr: number;
  loadTss: number;
  notes: string;
}

export interface TrainingScenario {
  id: string;
  title: string;
  category: ScenarioCategory;
  athleteId: string;
  recommendedRange: Exclude<RangeKey, "CUSTOM">;
  focusEndDayOffset: number; // 0 = today, >0 = specific historical block anchor
  difficulty: "Foundational" | "Intermediate" | "Advanced";
  description: string;
  expectedSignal: string;
  interpretation: string;
  limitation: string;
  relatedIds: string[];
}

export const ATHLETE_PROFILES: AthleteProfile[] = [
  {
    id: "ath-aarav",
    name: "Aarav Deshmukh (Synthetic)",
    shortName: "Aarav Deshmukh",
    focus: "Half-Marathon & 10K Build",
    weeklyTargetKm: 54,
    thresholdPaceSec: 278,
    restingHr: 50,
    maxHr: 192,
    weightKg: 68,
    accentColor: "#C6FA49",
    bio: "Consistent 6-day/week half-marathon builder balancing threshold cruise intervals and progressive weekend long runs.",
  },
  {
    id: "ath-maya",
    name: "Maya Iyer (Synthetic)",
    shortName: "Maya Iyer",
    focus: "Marathon Base & High Volume",
    weeklyTargetKm: 72,
    thresholdPaceSec: 292,
    restingHr: 48,
    maxHr: 188,
    weightKg: 58,
    accentColor: "#59AEFF",
    bio: "High-mileage marathon athlete testing peak long runs, acute ramp-up alerts, and pre-race taper dynamics.",
  },
  {
    id: "ath-dev",
    name: "Dev Kapoor (Synthetic)",
    shortName: "Dev Kapoor",
    focus: "Beginner 5K & Return-to-Run",
    weeklyTargetKm: 28,
    thresholdPaceSec: 345,
    restingHr: 58,
    maxHr: 196,
    weightKg: 74,
    accentColor: "#FF7547",
    bio: "5K recreational runner navigating a 10-day travel gap, indoor treadmill blocks, and a structured return-to-run ramp.",
  },
];

export const TRAINING_SCENARIOS: TrainingScenario[] = [
  {
    id: "RL-01",
    title: "Beginner Running Week",
    category: "Volume Block",
    athleteId: "ath-dev",
    recommendedRange: "7D",
    focusEndDayOffset: 70,
    difficulty: "Foundational",
    description: "Low-impact starter microcycle with gentle aerobic mileage and controlled heart rate ceiling.",
    expectedSignal: "Low acute strain with stable ACWR inside 0.85–1.05.",
    interpretation: "Demonstrates how conservative weekly spacing builds tendon resilience without spiking short-term fatigue.",
    limitation: "Synthetic volume proxy assumes consistent sleep and nutrition outside recorded sessions.",
    relatedIds: ["RL-04", "RL-22"],
  },
  {
    id: "RL-02",
    title: "Deload / Recovery Week",
    category: "Volume Block",
    athleteId: "ath-aarav",
    recommendedRange: "7D",
    focusEndDayOffset: 21,
    difficulty: "Intermediate",
    description: "Planned 30% volume reduction following consecutive build weeks, allowing positive TSB rebound.",
    expectedSignal: "Positive TSB (+4 to +10) and reduced 7-day acute fatigue.",
    interpretation: "Dropping weekly mileage by roughly 30% preserves 28-day chronic fitness (CTL) while rapidly shedding acute fatigue (ATL).",
    limitation: "TSB is a mathematical training-load balance proxy rather than direct neuromuscular recovery measurement.",
    relatedIds: ["RL-07", "RL-05"],
  },
  {
    id: "RL-03",
    title: "High-Volume Peak Week",
    category: "Volume Block",
    athleteId: "ath-maya",
    recommendedRange: "7D",
    focusEndDayOffset: 7,
    difficulty: "Advanced",
    description: "Peak marathon mileage block anchored by a 26–28 km Sunday endurance long run.",
    expectedSignal: "Elevated acute load and ACWR near 1.10–1.30.",
    interpretation: "High single-week load drives peak aerobic stimulus; staying below ~1.30 ACWR requires gradual prior build.",
    limitation: "Does not capture non-running life stress or glycogen depletion directly.",
    relatedIds: ["RL-11", "RL-13"],
  },
  {
    id: "RL-04",
    title: "Low-Volume Maintenance Week",
    category: "Volume Block",
    athleteId: "ath-dev",
    recommendedRange: "7D",
    focusEndDayOffset: 14,
    difficulty: "Foundational",
    description: "Compact 20–25 km maintenance week preserving aerobic rhythm with low strain.",
    expectedSignal: "Balanced readiness proxy >= 80 with steady ACWR.",
    interpretation: "Shows how minimal consistent frequency maintains baseline fitness during busy work or travel weeks.",
    limitation: "Readiness proxy reflects load balance only without real-time HRV wearables.",
    relatedIds: ["RL-01", "RL-16"],
  },
  {
    id: "RL-05",
    title: "Consistent Training Month",
    category: "Volume Block",
    athleteId: "ath-aarav",
    recommendedRange: "30D",
    focusEndDayOffset: 0,
    difficulty: "Intermediate",
    description: "Sustained 30-day endurance block balancing easy aerobic volume, weekly tempo, and long runs.",
    expectedSignal: "Stable ACWR in the 0.85–1.15 sweet spot.",
    interpretation: "Consistent multi-week volume keeps acute fatigue closely aligned with chronic fitness adaptation.",
    limitation: "Monthly averages can mask single-day spikes; inspect individual sessions in Activity Explorer.",
    relatedIds: ["RL-23", "RL-10"],
  },
  {
    id: "RL-06",
    title: "Rapid Mileage Ramp-Up",
    category: "Load Analytics",
    athleteId: "ath-maya",
    recommendedRange: "30D",
    focusEndDayOffset: 21,
    difficulty: "Advanced",
    description: "Aggressive week-over-week build after two lighter recovery weeks, triggering an ACWR caution signal.",
    expectedSignal: "ACWR > 1.25 workload caution flag with negative TSB.",
    interpretation: "When 7-day load jumps sharply above the 28-day rolling baseline, ACWR rises above 1.25–1.30, signaling elevated strain.",
    limitation: "ACWR is a descriptive workload ratio, not a deterministic injury predictor.",
    relatedIds: ["RL-03", "RL-24"],
  },
  {
    id: "RL-07",
    title: "Taper / Reduced Training Period",
    category: "Load Analytics",
    athleteId: "ath-maya",
    recommendedRange: "30D",
    focusEndDayOffset: 14,
    difficulty: "Intermediate",
    description: "Pre-race volume taper shedding acute fatigue while keeping chronic aerobic fitness high.",
    expectedSignal: "Rising positive TSB toward +6 to +12 peak freshness.",
    interpretation: "Reducing total volume while keeping brief threshold touches lets CTL decay slowly while ATL drops quickly.",
    limitation: "Optimal taper duration varies individually between 10 and 21 days.",
    relatedIds: ["RL-02", "RL-25"],
  },
  {
    id: "RL-08",
    title: "5K Speed Preparation",
    category: "Race Prep",
    athleteId: "ath-dev",
    recommendedRange: "30D",
    focusEndDayOffset: 0,
    difficulty: "Intermediate",
    description: "Short VO2max track repeats paired with easy Zone 2 mileage ahead of a 5K goal.",
    expectedSignal: "Faster average pace trend across recent 14 days.",
    interpretation: "Targeted track sessions pull down average block pace without requiring high total marathon mileage.",
    limitation: "Synthetic sessions lack split-by-split interval rest timing.",
    relatedIds: ["RL-15", "RL-22"],
  },
  {
    id: "RL-09",
    title: "10K Threshold Preparation",
    category: "Race Prep",
    athleteId: "ath-aarav",
    recommendedRange: "30D",
    focusEndDayOffset: 0,
    difficulty: "Intermediate",
    description: "Sustained tempo runs targeting ~4:35–4:45/km lactate threshold rhythm.",
    expectedSignal: "Controlled threshold HR (~158–166 bpm) on tempo days.",
    interpretation: "Raising lactate threshold speed allows faster sustainable race paces at manageable cardiovascular cost.",
    limitation: "Blood lactate is inferred from pace/HR zones rather than lab blood draws.",
    relatedIds: ["RL-14", "RL-25"],
  },
  {
    id: "RL-10",
    title: "Half-Marathon Build Block",
    category: "Race Prep",
    athleteId: "ath-aarav",
    recommendedRange: "90D",
    focusEndDayOffset: 0,
    difficulty: "Intermediate",
    description: "12-week progressive half-marathon build featuring regular 14–18 km weekend long runs.",
    expectedSignal: "Steady 90D cumulative mileage growth toward ~650+ km.",
    interpretation: "90-day macro perspective reveals how small weekly progressions compound into durable half-marathon readiness.",
    limitation: "Synthetic 90-day window omits strength training and cross-training load.",
    relatedIds: ["RL-19", "RL-11"],
  },
  {
    id: "RL-11",
    title: "Marathon Endurance Cycle",
    category: "Race Prep",
    athleteId: "ath-maya",
    recommendedRange: "90D",
    focusEndDayOffset: 0,
    difficulty: "Advanced",
    description: "90-day high-mileage durability cycle across road and track surfaces.",
    expectedSignal: "Highest 90D volume (>800 km) and elevated chronic fitness (CTL).",
    interpretation: "Illustrates high-volume aerobic base accumulation and how CTL scales with multi-month consistency.",
    limitation: "High mileage alone does not guarantee marathon pacing success without fueling simulation.",
    relatedIds: ["RL-03", "RL-24"],
  },
  {
    id: "RL-12",
    title: "Aerobic Easy Run",
    category: "Workout Type",
    athleteId: "ath-aarav",
    recommendedRange: "7D",
    focusEndDayOffset: 0,
    difficulty: "Foundational",
    description: "Conversational Zone 2 effort supporting mitochondrial density and capillary adaptation.",
    expectedSignal: "Sub-145 bpm heart rate with controlled aerobic pacing.",
    interpretation: "Easy runs form ~70–80% of endurance volume, driving aerobic base without accumulating excess fatigue.",
    limitation: "Heart rate zones vary with temperature, hydration, and caffeine intake.",
    relatedIds: ["RL-16", "RL-05"],
  },
  {
    id: "RL-13",
    title: "Weekend Long Run",
    category: "Workout Type",
    athleteId: "ath-maya",
    recommendedRange: "7D",
    focusEndDayOffset: 7,
    difficulty: "Advanced",
    description: "24–28 km endurance anchor session on an undulating road loop.",
    expectedSignal: "Highest single-session training load and elevation gain.",
    interpretation: "The weekend long run creates the single largest acute stimulus of the microcycle, demanding lighter recovery days adjacent to it.",
    limitation: "Session-level averages conceal late-run cardiac drift.",
    relatedIds: ["RL-03", "RL-16"],
  },
  {
    id: "RL-14",
    title: "Lactate Tempo Run",
    category: "Workout Type",
    athleteId: "ath-aarav",
    recommendedRange: "7D",
    focusEndDayOffset: 0,
    difficulty: "Intermediate",
    description: "Continuous tempo effort hovering near lactate threshold intensity.",
    expectedSignal: "Elevated sustained aerobic stimulus (~160 bpm) without max-HR spikes.",
    interpretation: "Tempo work bridges easy base miles and peak VO2max intervals with high metabolic efficiency.",
    limitation: "Warm-up and cool-down miles are blended into session averages.",
    relatedIds: ["RL-09", "RL-15"],
  },
  {
    id: "RL-15",
    title: "Track Interval Session (6x800m)",
    category: "Workout Type",
    athleteId: "ath-aarav",
    recommendedRange: "7D",
    focusEndDayOffset: 0,
    difficulty: "Advanced",
    description: "High-intensity track repeats on a flat 400m oval with active jog recovery.",
    expectedSignal: "Fastest min/km session pace and peak HR > 165 bpm on Track surface.",
    interpretation: "Track surfaces remove elevation noise, making pace and heart-rate progression easier to benchmark.",
    limitation: "Session average HR understates peak interval heart rate reached during the final reps.",
    relatedIds: ["RL-08", "RL-14"],
  },
  {
    id: "RL-16",
    title: "Active Recovery Shakeout",
    category: "Workout Type",
    athleteId: "ath-maya",
    recommendedRange: "7D",
    focusEndDayOffset: 0,
    difficulty: "Foundational",
    description: "Short low-HR flush run scheduled immediately after high-load weekend mileage.",
    expectedSignal: "Low HR (<= 133 bpm) keeping aerobic circulation active with minimal TSS.",
    interpretation: "Disciplined recovery pacing prevents easy days from drifting into moderate-fatigue grey zones.",
    limitation: "A complete rest day may still outperform a shakeout during acute soreness.",
    relatedIds: ["RL-12", "RL-04"],
  },
  {
    id: "RL-17",
    title: "Treadmill Controlled Session",
    category: "Workout Type",
    athleteId: "ath-dev",
    recommendedRange: "30D",
    focusEndDayOffset: 0,
    difficulty: "Foundational",
    description: "Indoor controlled treadmill run during inclement weather.",
    expectedSignal: "0 m elevation gain and controlled indoor aerobic pace.",
    interpretation: "Surface tagging separates indoor treadmill consistency from hilly outdoor effort.",
    limitation: "Treadmill calibration and 1% incline equivalency are not encoded in summary distance.",
    relatedIds: ["RL-18", "RL-01"],
  },
  {
    id: "RL-18",
    title: "Rolling Road Loop",
    category: "Workout Type",
    athleteId: "ath-aarav",
    recommendedRange: "30D",
    focusEndDayOffset: 14,
    difficulty: "Intermediate",
    description: "Hilly outdoor road route with +185 m climbing affecting raw pace.",
    expectedSignal: "Higher elevation gain accompanied by elevated cardiovascular effort.",
    interpretation: "Comparing elevation against raw pace explains why hilly runs read slower even at equal aerobic output.",
    limitation: "Summary elevation gain does not distinguish steep short hills from gradual rollers.",
    relatedIds: ["RL-17", "RL-13"],
  },
  {
    id: "RL-19",
    title: "90-Day Pace Improvement",
    category: "Progression",
    athleteId: "ath-aarav",
    recommendedRange: "90D",
    focusEndDayOffset: 0,
    difficulty: "Intermediate",
    description: "Measured aerobic pace gain comparing the opening 30 days against the most recent 30 days.",
    expectedSignal: "Positive pace improvement (~15–22 sec/km faster) in recent 30D.",
    interpretation: "Progressive consistency yields measurable pace efficiency gains at comparable submaximal heart rates.",
    limitation: "Weather and course profiles can bias raw pace deltas across months.",
    relatedIds: ["RL-10", "RL-25"],
  },
  {
    id: "RL-20",
    title: "Heat-Induced Pace Regression",
    category: "Progression",
    athleteId: "ath-maya",
    recommendedRange: "30D",
    focusEndDayOffset: 28,
    difficulty: "Intermediate",
    description: "Mid-block warm conditions causing cardiac drift (+10–14 sec/km slower at higher HR).",
    expectedSignal: "Elevated HR relative to slower pace during mid-block sessions.",
    interpretation: "Separates environmental thermal strain from genuine fitness loss—CTL remains intact despite slower clock pace.",
    limitation: "Ambient temperature and humidity fields are simulated context rather than weather-API telemetry.",
    relatedIds: ["RL-06", "RL-11"],
  },
  {
    id: "RL-21",
    title: "Mid-Block Training Interruption",
    category: "Progression",
    athleteId: "ath-dev",
    recommendedRange: "90D",
    focusEndDayOffset: 35,
    difficulty: "Foundational",
    description: "10-day travel gap (days 45–54) followed by a cautious return-to-running restart.",
    expectedSignal: "Visible CTL dip and low ACWR (<0.80) immediately following the 10-day break.",
    interpretation: "Highlights why post-travel restarts must respect lowered chronic fitness rather than jumping straight back to prior volume.",
    limitation: "Zero-activity days indicate no logged runs rather than verified total inactivity.",
    relatedIds: ["RL-22", "RL-01"],
  },
  {
    id: "RL-22",
    title: "Return-to-Training Ramp",
    category: "Progression",
    athleteId: "ath-dev",
    recommendedRange: "30D",
    focusEndDayOffset: 14,
    difficulty: "Foundational",
    description: "Gradual post-break mileage rebuild keeping weekly escalation controlled.",
    expectedSignal: "Controlled ACWR progression moving smoothly back toward 0.90–1.15.",
    interpretation: "Stepwise 10–15% weekly rebuilds restore chronic fitness safely after an interruption.",
    limitation: "Individual tissue recovery rates vary based on injury history and age.",
    relatedIds: ["RL-21", "RL-08"],
  },
  {
    id: "RL-23",
    title: "ACWR Sweet-Spot Comparison",
    category: "Load Analytics",
    athleteId: "ath-aarav",
    recommendedRange: "30D",
    focusEndDayOffset: 0,
    difficulty: "Intermediate",
    description: "Evaluates 7-day acute workload against 28-day chronic baseline across recent training.",
    expectedSignal: "ACWR hovering inside the 0.80–1.30 balanced adaptation zone.",
    interpretation: "When acute load stays close to chronic load, athletes build capacity with lower risk of sudden overload.",
    limitation: "Rolling 7:28 averages use simplified session load proxies (distance × intensity).",
    relatedIds: ["RL-05", "RL-24"],
  },
  {
    id: "RL-24",
    title: "Fitness (CTL) vs Fatigue (ATL)",
    category: "Load Analytics",
    athleteId: "ath-maya",
    recommendedRange: "90D",
    focusEndDayOffset: 0,
    difficulty: "Advanced",
    description: "Tracks long-term chronic fitness accumulation (CTL) against short-term acute fatigue (ATL) and form (TSB).",
    expectedSignal: "Dynamic CTL, ATL, and TSB curves reflecting peak, ramp, and taper weeks.",
    interpretation: "Visualizes the core Banister impulse-response concept: fitness builds slowly while fatigue reacts sharply to single hard weeks.",
    limitation: "Uses 7D/28D rolling proxies rather than exponential decay constants tuned to lab testing.",
    relatedIds: ["RL-06", "RL-07"],
  },
  {
    id: "RL-25",
    title: "10K Time-Trial Race Analysis",
    category: "Race Prep",
    athleteId: "ath-aarav",
    recommendedRange: "30D",
    focusEndDayOffset: 0,
    difficulty: "Advanced",
    description: "Benchmark 10K effort evaluating peak race pacing output and subsequent recovery load.",
    expectedSignal: "Peak race pace output with elevated HR and high single-day TSS.",
    interpretation: "A 10K benchmark calibrates training zones and feeds Riegel race-equivalence projections for Half Marathon and Marathon.",
    limitation: "Single time-trial efforts reflect race-day pacing conditions and course flatness.",
    relatedIds: ["RL-09", "RL-19"],
  },
];

// Periodized weekly volume multipliers (week 0 = most recent 7 days .. week 12 = 84-89 days ago)
// Engineered so CTL, ATL, TSB, ACWR, and Readiness respond realistically to build, ramp, taper, and interruption blocks.
const AARAV_WEEK_SCALE = [1.06, 1.02, 0.98, 0.66, 1.04, 1.02, 0.96, 1.04, 0.98, 0.92, 0.88, 0.86, 0.82];
const MAYA_WEEK_SCALE = [1.18, 1.24, 0.72, 1.32, 0.86, 0.88, 1.08, 1.12, 1.04, 1.10, 0.98, 1.02, 0.94];
const DEV_WEEK_SCALE = [1.08, 1.02, 0.98, 0.92, 0.84, 0.72, 0.25, 0.45, 0.88, 0.84, 0.80, 0.78, 0.75];

function computeSessionLoad(km: number, minutes: number, hr: number, maxHr: number): number {
  const speedKmh = minutes > 0 ? km / (minutes / 60) : 10;
  const hrRatio = Math.min(1.0, Math.max(0.5, hr / maxHr));
  return Math.round(minutes * speedKmh * hrRatio * 0.14 * 10) / 10;
}

export function generateSyntheticActivities(): TrainingActivity[] {
  const activities: TrainingActivity[] = [];
  // Deterministic UTC anchor matching Dec 04, 2026 so SSR & client never diverge
  const baseDate = new Date(Date.UTC(2026, 11, 4));
  let idSeq = 1;

  for (const ath of ATHLETE_PROFILES) {
    const athleteScale = ath.id === "ath-maya" ? 1.32 : ath.id === "ath-dev" ? 0.54 : 1.0;
    const basePaceSec = ath.thresholdPaceSec;
    const weekScales =
      ath.id === "ath-maya" ? MAYA_WEEK_SCALE : ath.id === "ath-dev" ? DEV_WEEK_SCALE : AARAV_WEEK_SCALE;

    for (let dayOffset = 0; dayOffset < 90; dayOffset++) {
      // Standard rest day pattern + Dev's 10-day travel interruption
      if (dayOffset % 7 === 4) continue;
      if (ath.id === "ath-dev" && dayOffset >= 45 && dayOffset <= 54) continue;
      if (ath.id === "ath-dev" && dayOffset % 7 === 1) continue;

      const d = new Date(baseDate);
      d.setUTCDate(baseDate.getUTCDate() - dayOffset);
      const isoDate = d.toISOString().slice(0, 10);
      const dateLabel = d.toLocaleDateString("en-US", {
        month: "short",
        day: "2-digit",
        timeZone: "UTC",
      });

      const weekIdx = Math.min(weekScales.length - 1, Math.floor(dayOffset / 7));
      const weekMult = weekScales[weekIdx];
      const slot = dayOffset % 7;

      let workoutType: WorkoutType = "Easy";
      let title = "Aerobic Base Run";
      let km = 7.4 * athleteScale * weekMult;
      let paceSec = basePaceSec + 42;
      let hr = 141;
      let elev = 45;
      let surface: SurfaceType = "Road";
      let notes = "Controlled aerobic effort focusing on relaxed cadence and steady breathing.";

      if (slot === 0) {
        workoutType = "Long";
        title = ath.id === "ath-maya" ? "Marathon Endurance Long Run" : "Weekend Long Run";
        km = 15.8 * athleteScale * weekMult;
        paceSec = basePaceSec + 28;
        hr = 150;
        elev = dayOffset === 14 && ath.id === "ath-aarav" ? 185 : 140;
        if (ath.id === "ath-maya" && dayOffset === 7) {
          km = 28.0;
          title = "Peak 28K Marathon Simulation";
          notes = "Flagship 28 km long run anchor session with steady negative finish over closing 5 km.";
        } else if (ath.id === "ath-aarav" && dayOffset === 14) {
          title = "Rolling Road Loop";
          notes = "Hilly weekend loop (+185 m climb) holding controlled effort on gradients.";
        } else {
          notes = "Sustained weekend endurance anchor building mitochondrial and muscular durability.";
        }
      } else if (slot === 2) {
        workoutType = "Intervals";
        title = ath.id === "ath-dev" ? "5K Track Repeats" : "Track Intervals (6x800m)";
        km = 9.2 * athleteScale * weekMult;
        paceSec = basePaceSec - 16;
        hr = 167;
        elev = 8;
        surface = "Track";
        notes = "Structured track speed session with controlled 90s jog recoveries on flat 400m oval.";
      } else if (slot === 5) {
        if (ath.id === "ath-aarav" && dayOffset === 5) {
          workoutType = "Race";
          title = "10K Time-Trial Benchmark";
          km = 10.0;
          paceSec = basePaceSec - 8;
          hr = 173;
          elev = 32;
          notes = "Benchmark 10K effort validating threshold rhythm and post-effort recovery load.";
        } else {
          workoutType = "Tempo";
          title = "Lactate Tempo Run";
          km = 9.0 * athleteScale * weekMult;
          paceSec = basePaceSec + 4;
          hr = 160;
          elev = 68;
          notes = "Sustained threshold tempo segment maintaining smooth turnover without anaerobic drift.";
        }
      } else if (slot === 6) {
        workoutType = "Recovery";
        title = "Active Recovery Shakeout";
        km = 4.6 * athleteScale * weekMult;
        paceSec = basePaceSec + 62;
        hr = 130;
        elev = 16;
        if (ath.id === "ath-dev" && dayOffset % 14 === 6) {
          surface = "Treadmill";
          title = "Treadmill Controlled Session";
          notes = "Indoor 1% incline treadmill run maintaining uniform cadence in heavy rain.";
        } else {
          notes = "Short low-HR flush run preserving circulation after high-load weekend mileage.";
        }
      }

      // 90-day progression: early 30D slightly slower (+18s/km for Aarav, +12s/km for others)
      const progressDrift = (dayOffset / 89) * (ath.id === "ath-aarav" ? 20 : 12);
      // Mid-block heat regression for Maya around days 28-38
      const isMayaHeat = ath.id === "ath-maya" && dayOffset >= 28 && dayOffset <= 38;
      if (isMayaHeat) {
        paceSec += 13;
        hr += 8;
        notes = "Warm humid morning conditions producing mild thermal cardiac drift.";
      }

      const finalKm = Math.max(2.8, Math.round(km * 10) / 10);
      const effectivePace = Math.round(paceSec + progressDrift);
      const finalMinutes = Math.max(16, Math.round((finalKm * effectivePace) / 60));
      const actualPaceSec = Math.round((finalMinutes * 60) / finalKm);
      const finalElev = surface === "Treadmill" ? 0 : Math.round(elev * (0.8 + ((dayOffset % 3) * 0.15)));

      // Contextual scenario linkage
      let scenario = TRAINING_SCENARIOS[(idSeq - 1) % TRAINING_SCENARIOS.length];
      if (ath.id === "ath-aarav" && dayOffset === 5) {
        scenario = TRAINING_SCENARIOS.find((s) => s.id === "RL-25") || scenario;
      } else if (ath.id === "ath-aarav" && dayOffset === 14) {
        scenario = TRAINING_SCENARIOS.find((s) => s.id === "RL-18") || scenario;
      } else if (ath.id === "ath-aarav" && dayOffset >= 21 && dayOffset <= 27) {
        scenario = TRAINING_SCENARIOS.find((s) => s.id === "RL-02") || scenario;
      } else if (ath.id === "ath-maya" && dayOffset === 7) {
        scenario = TRAINING_SCENARIOS.find((s) => s.id === "RL-03") || scenario;
      } else if (ath.id === "ath-maya" && dayOffset >= 14 && dayOffset <= 20) {
        scenario = TRAINING_SCENARIOS.find((s) => s.id === "RL-07") || scenario;
      } else if (ath.id === "ath-maya" && dayOffset >= 21 && dayOffset <= 27) {
        scenario = TRAINING_SCENARIOS.find((s) => s.id === "RL-06") || scenario;
      } else if (isMayaHeat) {
        scenario = TRAINING_SCENARIOS.find((s) => s.id === "RL-20") || scenario;
      } else if (ath.id === "ath-dev" && surface === "Treadmill") {
        scenario = TRAINING_SCENARIOS.find((s) => s.id === "RL-17") || scenario;
      } else if (ath.id === "ath-dev" && dayOffset >= 28 && dayOffset <= 44) {
        scenario = TRAINING_SCENARIOS.find((s) => s.id === "RL-22") || scenario;
      }

      activities.push({
        id: `ACT-${String(idSeq).padStart(3, "0")}`,
        athleteId: ath.id,
        dayOffset,
        isoDate,
        dateLabel,
        title,
        scenarioId: scenario.id,
        scenarioCategory: scenario.category,
        workoutType,
        surface,
        km: finalKm,
        minutes: finalMinutes,
        paceSecPerKm: actualPaceSec,
        elevationM: finalElev,
        hr,
        loadTss: computeSessionLoad(finalKm, finalMinutes, hr, ath.maxHr),
        notes,
      });
      idSeq += 1;
    }
  }

  return activities;
}

export const SYNTHETIC_ACTIVITIES: TrainingActivity[] = generateSyntheticActivities();
