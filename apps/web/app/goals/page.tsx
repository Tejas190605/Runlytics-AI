"use client";

import React, { useState } from "react";
import { CheckCircle2, Circle, Plus, Target, Trash2, X } from "lucide-react";
import AppShell from "@/components/AppShell";
import { PageReveal } from "@/components/motion/MotionPrimitives";
import { useStore } from "@/store/useStore";

export default function GoalsPage() {
  const { demoGoals, backendGoals, isAuthenticated, createGoal, deleteGoal } = useStore();
  const [showModal, setShowModal] = useState(false);
  const [goalTitle, setGoalTitle] = useState("");
  const [goalType, setGoalType] = useState("weekly_distance");
  const [goalTarget, setGoalTarget] = useState("50");

  const normalizedGoals = isAuthenticated
    ? backendGoals.map((g) => {
        const pct = g.target_value > 0 ? Math.min(100, (g.current_value / g.target_value) * 100) : 0;
        return {
          id: g.id,
          title: g.title,
          type: g.unit,
          target_value: g.target_value,
          current_progress: g.current_value,
          completed: g.current_value >= g.target_value,
          progress_percent: pct,
          remaining_value: Math.max(0, g.target_value - g.current_value),
          unit: g.unit,
        };
      })
    : demoGoals;

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number(goalTarget);
    if (!num || num <= 0) return;
    const ok = await createGoal(goalTitle.trim(), goalType, num);
    if (ok) {
      setShowModal(false);
      setGoalTitle("");
      setGoalTarget("50");
    }
  };

  return (
    <AppShell
      title="Training Goals"
      subtitle="Configure distance, elevation, and consistency targets across demo and authenticated workspaces"
    >
      <PageReveal className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-[var(--text-secondary)]">
            Tracking <strong>{normalizedGoals.length}</strong> active goals ({isAuthenticated ? "Render FastAPI DB" : "Interactive Demo"}).
          </p>
          <button
            type="button"
            onClick={() => setShowModal(true)}
            className="px-4 py-2.5 rounded-xl bg-[#C6FA49] text-[#090D14] font-semibold text-xs sm:text-sm inline-flex items-center gap-1.5 hover:brightness-95 cursor-pointer"
          >
            <Plus size={16} /> New Goal
          </button>
        </div>

        {normalizedGoals.length === 0 ? (
          <div className="surface-card p-10 text-center space-y-3">
            <h2 className="font-display text-lg font-bold">No training goals configured</h2>
            <p className="text-sm text-[var(--text-secondary)]">Create a weekly mileage or streak goal to track progress.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {normalizedGoals.map((goal) => (
              <article key={goal.id} className="surface-card p-5 flex flex-col justify-between gap-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`w-9 h-9 rounded-xl inline-flex items-center justify-center shrink-0 ${
                        goal.completed
                          ? "bg-[var(--accent-lime-soft)] text-[var(--accent-lime-ink)]"
                          : "bg-[var(--accent-blue-soft)] text-[var(--accent-blue)]"
                      }`}
                    >
                      <Target size={17} />
                    </span>
                    <div className="min-w-0">
                      <h2 className="font-display text-base font-bold truncate">{goal.title}</h2>
                      <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)]">
                        {goal.type.replace("_", " ")}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => deleteGoal(goal.id)}
                      aria-label={`Delete ${goal.title}`}
                      className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--accent-danger)] cursor-pointer"
                    >
                      <Trash2 size={15} />
                    </button>
                    {goal.completed ? (
                      <CheckCircle2 size={18} className="text-[var(--accent-lime-ink)]" />
                    ) : (
                      <Circle size={18} className="text-[var(--border-strong)]" />
                    )}
                  </div>
                </div>

                <div className="space-y-2.5">
                  <div className="flex justify-between text-xs font-mono tabular-nums text-[var(--text-secondary)]">
                    <span>
                      Current:{" "}
                      <strong className="text-[var(--text-primary)]">
                        {goal.current_progress} {goal.unit}
                      </strong>
                    </span>
                    <span>
                      Target:{" "}
                      <strong className="text-[var(--text-primary)]">
                        {goal.target_value} {goal.unit}
                      </strong>
                    </span>
                  </div>

                  <div className="h-2.5 rounded-full bg-[var(--bg-surface)] border border-[var(--border-subtle)] overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${Math.min(100, goal.progress_percent)}%`,
                        backgroundColor: goal.completed ? "var(--accent-lime)" : "var(--accent-blue)",
                      }}
                    />
                  </div>

                  <div className="flex justify-between text-[11px] text-[var(--text-muted)]">
                    <span>
                      {goal.completed
                        ? "Target achieved"
                        : `Remaining: ${goal.remaining_value ?? Math.max(0, goal.target_value - goal.current_progress)} ${goal.unit}`}
                    </span>
                    <span className="font-mono font-semibold text-[var(--text-primary)]">
                      {Math.round(goal.progress_percent)}%
                    </span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </PageReveal>

      {showModal && (
        <div
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Create training goal"
        >
          <div className="w-full max-w-md surface-card p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold">Create Training Goal</h2>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                aria-label="Close modal"
                className="w-8 h-8 rounded-lg bg-[var(--bg-elevated-2)] inline-flex items-center justify-center cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label htmlFor="goal-title-input" className="block text-xs font-medium text-[var(--text-muted)] mb-1">
                  Goal Title
                </label>
                <input
                  id="goal-title-input"
                  name="goalTitle"
                  type="text"
                  value={goalTitle}
                  onChange={(e) => setGoalTitle(e.target.value)}
                  placeholder="e.g. Half-Marathon Volume Block"
                  className="w-full h-10 px-3 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-strong)] text-sm"
                />
              </div>

              <div>
                <label htmlFor="goal-type-select" className="block text-xs font-medium text-[var(--text-muted)] mb-1">
                  Goal Type
                </label>
                <select
                  id="goal-type-select"
                  name="goalType"
                  value={goalType}
                  onChange={(e) => setGoalType(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-strong)] text-sm"
                >
                  <option value="weekly_distance">Weekly Distance (km)</option>
                  <option value="monthly_distance">Monthly Distance (km)</option>
                  <option value="streak">Weekly Run Streak (runs)</option>
                  <option value="elevation">Elevation Gain (m)</option>
                </select>
              </div>

              <div>
                <label htmlFor="goal-target-input" className="block text-xs font-medium text-[var(--text-muted)] mb-1">
                  Target Value
                </label>
                <input
                  id="goal-target-input"
                  name="goalTarget"
                  type="number"
                  min="1"
                  step="0.5"
                  value={goalTarget}
                  onChange={(e) => setGoalTarget(e.target.value)}
                  required
                  className="w-full h-10 px-3 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-strong)] text-sm font-mono"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 py-2.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-[#C6FA49] text-[#090D14] text-xs font-semibold cursor-pointer"
                >
                  Create Goal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppShell>
  );
}
