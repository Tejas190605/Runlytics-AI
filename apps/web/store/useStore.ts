import { create } from "zustand";
import {
  ATHLETE_PROFILES,
  RangeKey,
  SYNTHETIC_ACTIVITIES,
  TRAINING_SCENARIOS,
  TrainingActivity,
} from "@/lib/training-scenarios";
import { BiometricInput, UnitSystem } from "@/lib/analytics";

export interface BackendUserProfile {
  id: string;
  email: string;
  display_name: string;
  profile?: {
    timezone: string;
    units: "metric" | "imperial";
    weekly_distance_goal_m: number | null;
  };
}

export interface BackendGoal {
  id: string;
  title: string;
  target_value: number;
  current_value: number;
  unit: string;
  due_at: string | null;
}

export interface BackendActivity {
  id: string;
  title: string;
  started_at: string;
  distance_m: number;
  duration_s: number;
  avg_heart_rate: number | null;
}

export interface BackendDashboardData {
  readiness: number | null;
  weekly_distance_m: number;
  activity_count: number;
  latest_activities: BackendActivity[];
  goals: BackendGoal[];
}

export interface DemoGoal {
  id: string;
  title: string;
  type: string;
  target_value: number;
  current_progress: number;
  completed: boolean;
  progress_percent: number;
  remaining_value?: number;
  unit: string;
}

export interface CoachMessage {
  id: string;
  sender: "user" | "coach";
  text: string;
  headline?: string;
  mode?: "rule_based_demo" | "gemini_backend";
  metricsCited?: { label: string; value: string }[];
  activityIds?: string[];
  suggestedRoute?: { label: string; href: string };
  timestamp: string;
}

export type ThemeMode = "dark" | "light";

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL || "https://runlytics-api.onrender.com/api/v1";

interface AppState {
  // Workspace / Demo Explore state (always ready without login)
  athleteId: string;
  compareAthleteId: string;
  range: RangeKey;
  anchorEndOffset: number;
  customStartIso: string;
  customEndIso: string;
  activeScenarioId: string | null;
  unitSystem: UnitSystem;
  theme: ThemeMode;
  reducedMotion: boolean;
  sidebarCollapsed: boolean;
  tourDismissed: boolean;
  tourOpen: boolean;
  biometricsByAthlete: Record<string, BiometricInput>;
  customDemoActivities: TrainingActivity[];
  demoGoals: DemoGoal[];

  // Live Render FastAPI backend state (services/api)
  apiBaseUrl: string;
  backendHealthy: boolean | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  userProfile: BackendUserProfile | null;
  backendDashboard: BackendDashboardData | null;
  backendActivities: BackendActivity[];
  backendGoals: BackendGoal[];
  loginError: string | null;

  // Workspace actions
  hydratePreferences: () => void;
  setAthleteId: (id: string) => void;
  setCompareAthleteId: (id: string) => void;
  setRange: (range: RangeKey) => void;
  setCustomDates: (startIso: string, endIso: string) => void;
  applyScenario: (scenarioId: string) => void;
  clearScenarioAnchor: () => void;
  setUnitSystem: (unit: UnitSystem) => void;
  setTheme: (theme: ThemeMode) => void;
  setReducedMotion: (reduced: boolean) => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
  dismissTour: () => void;
  openTour: () => void;
  updateDemoBiometrics: (athleteId: string, input: BiometricInput) => void;
  addDemoActivity: (act: Omit<TrainingActivity, "id">) => void;
  resetDemoState: () => void;

  // Backend actions (services/api OpenAPI contract)
  checkBackendHealth: () => Promise<boolean>;
  login: (email: string, password: string) => Promise<boolean>;
  register: (payload: { email: string; password: string; display_name: string }) => Promise<boolean>;
  logout: () => void;
  fetchBackendWorkspace: () => Promise<void>;
  importCsvToBackend: (file: File) => Promise<{ created: number; skipped: number; rows: number } | null>;
  createBackendActivity: (payload: {
    title: string;
    started_at: string;
    distance_m: number;
    duration_s: number;
    avg_heart_rate?: number | null;
  }) => Promise<boolean>;
  logMetrics: (hrv: number, rhr: number, sleep: number, soreness: number) => Promise<boolean>;
  createGoal: (title: string, type: string, target_value: number) => Promise<boolean>;
  deleteGoal: (goalId: string) => Promise<boolean>;
}

const DEFAULT_DEMO_GOALS: DemoGoal[] = [
  {
    id: "demo-g1",
    title: "Weekly Aerobic Target",
    type: "weekly_distance",
    target_value: 54.0,
    current_progress: 51.3,
    completed: false,
    progress_percent: 95.0,
    remaining_value: 2.7,
    unit: "km",
  },
  {
    id: "demo-g2",
    title: "30-Day Half-Marathon Block",
    type: "monthly_distance",
    target_value: 220.0,
    current_progress: 214.2,
    completed: false,
    progress_percent: 97.4,
    remaining_value: 5.8,
    unit: "km",
  },
  {
    id: "demo-g3",
    title: "Consistency Streak",
    type: "streak",
    target_value: 5.0,
    current_progress: 5.0,
    completed: true,
    progress_percent: 100,
    remaining_value: 0,
    unit: "runs",
  },
];

const DEFAULT_BIOMETRICS: Record<string, BiometricInput> = {
  "ath-aarav": { hrv: 74, rhr: 50, sleepScore: 86, soreness: 2 },
  "ath-maya": { hrv: 64, rhr: 49, sleepScore: 79, soreness: 4 },
  "ath-dev": { hrv: 68, rhr: 58, sleepScore: 83, soreness: 2 },
};

function persistPref(key: string, val: string) {
  if (typeof window !== "undefined") {
    try {
      localStorage.setItem(key, val);
    } catch {
      // ignore storage quota errors
    }
  }
}

export const useStore = create<AppState>((set, get) => ({
  athleteId: ATHLETE_PROFILES[0].id,
  compareAthleteId: ATHLETE_PROFILES[1].id,
  range: "30D",
  anchorEndOffset: 0,
  customStartIso: "2026-11-05",
  customEndIso: "2026-12-04",
  activeScenarioId: null,
  unitSystem: "km",
  theme: "dark",
  reducedMotion: false,
  sidebarCollapsed: false,
  tourDismissed: false,
  tourOpen: false,
  biometricsByAthlete: DEFAULT_BIOMETRICS,
  customDemoActivities: [],
  demoGoals: DEFAULT_DEMO_GOALS,

  apiBaseUrl: API_BASE,
  backendHealthy: null,
  token: null,
  isAuthenticated: false,
  isLoading: false,
  userProfile: null,
  backendDashboard: null,
  backendActivities: [],
  backendGoals: [],
  loginError: null,

  hydratePreferences: () => {
    if (typeof window === "undefined") return;
    try {
      const storedTheme = localStorage.getItem("rl_theme") as ThemeMode | null;
      const storedUnit = localStorage.getItem("rl_unit") as UnitSystem | null;
      const storedAthlete = localStorage.getItem("rl_athlete");
      const storedRange = localStorage.getItem("rl_range") as RangeKey | null;
      const storedMotion = localStorage.getItem("rl_reduced_motion");
      const storedTour = localStorage.getItem("rl_tour_dismissed");
      const storedToken = localStorage.getItem("runlytics_token");

      const systemReduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
      const nextTheme = storedTheme === "light" || storedTheme === "dark" ? storedTheme : "dark";
      const nextMotion = storedMotion !== null ? storedMotion === "true" : systemReduced;

      document.documentElement.dataset.theme = nextTheme;

      const validToken = storedToken && storedToken !== "demo_token" ? storedToken : null;

      set({
        theme: nextTheme,
        unitSystem: storedUnit === "mi" ? "mi" : "km",
        athleteId:
          storedAthlete && ATHLETE_PROFILES.some((a) => a.id === storedAthlete)
            ? storedAthlete
            : ATHLETE_PROFILES[0].id,
        range: storedRange && ["7D", "30D", "90D", "CUSTOM"].includes(storedRange) ? storedRange : "30D",
        reducedMotion: nextMotion,
        tourDismissed: storedTour === "true",
        token: validToken,
        isAuthenticated: !!validToken,
      });

      if (validToken) {
        get().fetchBackendWorkspace().catch(() => {});
      }
    } catch {
      // ignore storage errors
    }
  },

  setAthleteId: (id) => {
    const valid = ATHLETE_PROFILES.some((a) => a.id === id) ? id : ATHLETE_PROFILES[0].id;
    persistPref("rl_athlete", valid);
    const currentCompare = get().compareAthleteId;
    const nextCompare =
      currentCompare === valid
        ? ATHLETE_PROFILES.find((a) => a.id !== valid)?.id || ATHLETE_PROFILES[1].id
        : currentCompare;
    set({ athleteId: valid, compareAthleteId: nextCompare, activeScenarioId: null, anchorEndOffset: 0 });
  },

  setCompareAthleteId: (id) => {
    const currentPrimary = get().athleteId;
    if (id === currentPrimary) {
      const fallback = ATHLETE_PROFILES.find((a) => a.id !== currentPrimary)?.id || ATHLETE_PROFILES[1].id;
      set({ compareAthleteId: fallback });
      return;
    }
    set({ compareAthleteId: id });
  },

  setRange: (range) => {
    persistPref("rl_range", range);
    set({ range, anchorEndOffset: 0, activeScenarioId: null });
  },

  setCustomDates: (startIso, endIso) => {
    set({
      range: "CUSTOM",
      customStartIso: startIso,
      customEndIso: endIso,
      anchorEndOffset: 0,
      activeScenarioId: null,
    });
  },

  applyScenario: (scenarioId) => {
    const sc = TRAINING_SCENARIOS.find((s) => s.id === scenarioId);
    if (!sc) return;
    persistPref("rl_athlete", sc.athleteId);
    persistPref("rl_range", sc.recommendedRange);
    const nextCompare =
      get().compareAthleteId === sc.athleteId
        ? ATHLETE_PROFILES.find((a) => a.id !== sc.athleteId)?.id || ATHLETE_PROFILES[1].id
        : get().compareAthleteId;

    set({
      athleteId: sc.athleteId,
      compareAthleteId: nextCompare,
      range: sc.recommendedRange,
      anchorEndOffset: sc.focusEndDayOffset,
      activeScenarioId: sc.id,
    });
  },

  clearScenarioAnchor: () => set({ activeScenarioId: null, anchorEndOffset: 0 }),

  setUnitSystem: (unit) => {
    persistPref("rl_unit", unit);
    set({ unitSystem: unit });
  },

  setTheme: (theme) => {
    persistPref("rl_theme", theme);
    if (typeof document !== "undefined") {
      document.documentElement.dataset.theme = theme;
    }
    set({ theme });
  },

  setReducedMotion: (reduced) => {
    persistPref("rl_reduced_motion", String(reduced));
    set({ reducedMotion: reduced });
  },

  setSidebarCollapsed: (collapsed) => set({ sidebarCollapsed: collapsed }),

  dismissTour: () => {
    persistPref("rl_tour_dismissed", "true");
    set({ tourDismissed: true, tourOpen: false });
  },

  openTour: () => set({ tourOpen: true }),

  updateDemoBiometrics: (athleteId, input) => {
    set((s) => ({
      biometricsByAthlete: {
        ...s.biometricsByAthlete,
        [athleteId]: input,
      },
    }));
  },

  addDemoActivity: (act) => {
    const nextId = `ACT-USR-${SYNTHETIC_ACTIVITIES.length + get().customDemoActivities.length + 1}`;
    set((s) => ({
      customDemoActivities: [{ ...act, id: nextId }, ...s.customDemoActivities],
    }));
  },

  resetDemoState: () => {
    persistPref("rl_athlete", ATHLETE_PROFILES[0].id);
    persistPref("rl_range", "30D");
    set({
      athleteId: ATHLETE_PROFILES[0].id,
      compareAthleteId: ATHLETE_PROFILES[1].id,
      range: "30D",
      anchorEndOffset: 0,
      activeScenarioId: null,
      biometricsByAthlete: DEFAULT_BIOMETRICS,
      customDemoActivities: [],
      demoGoals: DEFAULT_DEMO_GOALS,
    });
  },

  // --- Live FastAPI Backend Actions (services/api) ---
  checkBackendHealth: async () => {
    try {
      const res = await fetch(`${API_BASE}/health`);
      const ok = res.ok;
      set({ backendHealthy: ok });
      return ok;
    } catch {
      set({ backendHealthy: false });
      return false;
    }
  },

  login: async (email, password) => {
    set({ isLoading: true, loginError: null });
    try {
      const res = await fetch(`${API_BASE}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.detail || "Invalid email or password");
      }

      const data = await res.json();
      localStorage.setItem("runlytics_token", data.access_token);
      set({
        token: data.access_token,
        isAuthenticated: true,
        isLoading: false,
      });
      await get().fetchBackendWorkspace();
      return true;
    } catch (err) {
      set({
        loginError: err instanceof Error ? err.message : "Unable to reach backend API",
        isLoading: false,
      });
      return false;
    }
  },

  register: async ({ email, password, display_name }) => {
    set({ isLoading: true, loginError: null });
    try {
      const res = await fetch(`${API_BASE}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, display_name }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        const detail = Array.isArray(err.detail)
          ? err.detail.map((d: { msg?: string }) => d.msg).join(", ")
          : err.detail;
        throw new Error(detail || "Registration failed (password must be at least 12 characters)");
      }
      const data = await res.json();
      localStorage.setItem("runlytics_token", data.access_token);
      set({
        token: data.access_token,
        isAuthenticated: true,
        isLoading: false,
      });
      await get().fetchBackendWorkspace();
      return true;
    } catch (err) {
      set({
        loginError: err instanceof Error ? err.message : "Registration failed",
        isLoading: false,
      });
      return false;
    }
  },

  logout: () => {
    if (typeof window !== "undefined") {
      localStorage.removeItem("runlytics_token");
    }
    set({
      token: null,
      isAuthenticated: false,
      userProfile: null,
      backendDashboard: null,
      backendActivities: [],
      backendGoals: [],
    });
  },

  fetchBackendWorkspace: async () => {
    const { token, isAuthenticated } = get();
    if (!token || !isAuthenticated) return;
    set({ isLoading: true });
    try {
      const headers = { Authorization: `Bearer ${token}` };
      const [meRes, dashRes, actRes, goalsRes] = await Promise.all([
        fetch(`${API_BASE}/me`, { headers }),
        fetch(`${API_BASE}/dashboard`, { headers }),
        fetch(`${API_BASE}/activities`, { headers }),
        fetch(`${API_BASE}/goals`, { headers }),
      ]);
      if (meRes.status === 401 || dashRes.status === 401) {
        get().logout();
        set({ isLoading: false });
        return;
      }
      const [userProfile, backendDashboard, backendActivities, backendGoals] = await Promise.all([
        meRes.ok ? meRes.json() : null,
        dashRes.ok ? dashRes.json() : null,
        actRes.ok ? actRes.json() : [],
        goalsRes.ok ? goalsRes.json() : [],
      ]);
      set({
        userProfile,
        backendDashboard,
        backendActivities: Array.isArray(backendActivities) ? backendActivities : [],
        backendGoals: Array.isArray(backendGoals) ? backendGoals : [],
        backendHealthy: true,
        isLoading: false,
      });
    } catch {
      set({ isLoading: false });
    }
  },

  importCsvToBackend: async (file) => {
    const { token, isAuthenticated } = get();
    if (!token || !isAuthenticated) return null;
    set({ isLoading: true });
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch(`${API_BASE}/activities/import/csv`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.detail || "CSV import failed");
      }
      const summary = await res.json();
      await get().fetchBackendWorkspace();
      return summary;
    } catch {
      set({ isLoading: false });
      return null;
    }
  },

  createBackendActivity: async (payload) => {
    const { token, isAuthenticated } = get();
    if (!token || !isAuthenticated) return false;
    try {
      const res = await fetch(`${API_BASE}/activities`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });
      if (!res.ok) return false;
      await get().fetchBackendWorkspace();
      return true;
    } catch {
      return false;
    }
  },

  logMetrics: async (hrv, rhr, sleep, soreness) => {
    const { athleteId } = get();
    get().updateDemoBiometrics(athleteId, { hrv, rhr, sleepScore: sleep, soreness });
    return true;
  },

  createGoal: async (title, type, target_value) => {
    const { token, isAuthenticated } = get();
    const unit = type === "streak" ? "runs" : type === "elevation" ? "m" : "km";
    if (!token || !isAuthenticated) {
      const nextGoal: DemoGoal = {
        id: `demo-${Date.now()}`,
        title: title || type.replace("_", " "),
        type,
        target_value,
        current_progress: 0,
        completed: false,
        progress_percent: 0,
        remaining_value: target_value,
        unit,
      };
      set((s) => ({ demoGoals: [nextGoal, ...s.demoGoals] }));
      return true;
    }

    set({ isLoading: true });
    try {
      const res = await fetch(`${API_BASE}/goals`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ title: title || "Training Goal", target_value, unit }),
      });
      if (!res.ok) throw new Error("Goal creation failed");
      await get().fetchBackendWorkspace();
      return true;
    } catch {
      set({ isLoading: false });
      return false;
    }
  },

  deleteGoal: async (goalId) => {
    const { token, isAuthenticated } = get();
    if (!token || !isAuthenticated) {
      set((s) => ({ demoGoals: s.demoGoals.filter((g) => g.id !== goalId) }));
      return true;
    }
    set({ isLoading: true });
    try {
      const res = await fetch(`${API_BASE}/goals/${goalId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Goal deletion failed");
      await get().fetchBackendWorkspace();
      return true;
    } catch {
      set({ isLoading: false });
      return false;
    }
  },
}));
