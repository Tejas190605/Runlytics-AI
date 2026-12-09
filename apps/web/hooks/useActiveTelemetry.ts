"use client";

import { useMemo } from "react";
import { useStore } from "@/store/useStore";
import { ATHLETE_PROFILES, SYNTHETIC_ACTIVITIES, TRAINING_SCENARIOS } from "@/lib/training-scenarios";
import { computeTrainingMetrics } from "@/lib/analytics";

export function useActiveTelemetry() {
  const {
    athleteId,
    compareAthleteId,
    range,
    anchorEndOffset,
    customStartIso,
    customEndIso,
    activeScenarioId,
    biometricsByAthlete,
    customDemoActivities,
    unitSystem,
  } = useStore();

  const allActivities = useMemo(
    () => [...customDemoActivities, ...SYNTHETIC_ACTIVITIES],
    [customDemoActivities]
  );

  const athlete = useMemo(
    () => ATHLETE_PROFILES.find((a) => a.id === athleteId) || ATHLETE_PROFILES[0],
    [athleteId]
  );

  const compareAthlete = useMemo(
    () =>
      ATHLETE_PROFILES.find((a) => a.id === compareAthleteId && a.id !== athlete.id) ||
      ATHLETE_PROFILES.find((a) => a.id !== athlete.id) ||
      ATHLETE_PROFILES[1],
    [compareAthleteId, athlete.id]
  );

  const athleteRuns = useMemo(
    () => allActivities.filter((a) => a.athleteId === athlete.id),
    [allActivities, athlete.id]
  );

  const compareRuns = useMemo(
    () => allActivities.filter((a) => a.athleteId === compareAthlete.id),
    [allActivities, compareAthlete.id]
  );

  const metrics = useMemo(
    () =>
      computeTrainingMetrics(athleteRuns, range, {
        anchorEndOffset,
        customStartIso,
        customEndIso,
        biometrics: biometricsByAthlete[athlete.id],
        weeklyTargetKm: athlete.weeklyTargetKm,
      }),
    [athleteRuns, range, anchorEndOffset, customStartIso, customEndIso, biometricsByAthlete, athlete]
  );

  const compareMetrics = useMemo(
    () =>
      computeTrainingMetrics(compareRuns, range, {
        anchorEndOffset: 0,
        customStartIso,
        customEndIso,
        biometrics: biometricsByAthlete[compareAthlete.id],
        weeklyTargetKm: compareAthlete.weeklyTargetKm,
      }),
    [compareRuns, range, customStartIso, customEndIso, biometricsByAthlete, compareAthlete]
  );

  const activeScenario = useMemo(
    () => (activeScenarioId ? TRAINING_SCENARIOS.find((s) => s.id === activeScenarioId) || null : null),
    [activeScenarioId]
  );

  return {
    allActivities,
    athlete,
    compareAthlete,
    athleteRuns,
    compareRuns,
    metrics,
    compareMetrics,
    activeScenario,
    unitSystem,
    biometrics: biometricsByAthlete[athlete.id],
  };
}
