"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, BrainCircuit, Loader2, RefreshCw, Send, ShieldCheck } from "lucide-react";
import AppShell from "@/components/AppShell";
import { PageReveal } from "@/components/motion/MotionPrimitives";
import { useActiveTelemetry } from "@/hooks/useActiveTelemetry";
import { formatDistance, formatPaceFromSeconds, generateDeterministicCoachReply } from "@/lib/analytics";
import { CoachMessage } from "@/store/useStore";

const SUGGESTED_QUESTIONS = [
  "How has my training volume changed?",
  "Compare my recent training periods",
  "Which workout was my longest?",
  "Explain my recent workload",
  "Summarize my pace progression",
];

export default function CoachPage() {
  const { athlete, metrics, unitSystem } = useActiveTelemetry();

  const [messages, setMessages] = useState<CoachMessage[]>([
    {
      id: "welcome",
      sender: "coach",
      mode: "rule_based_demo",
      headline: "Deterministic Training Insights Mode (No External LLM Key Required)",
      text: "Ask questions about your training volume, longest workout, workload ratio (ACWR / TSB), or pace trend. Every answer is computed directly from the selected athlete's underlying sessions with clickable links to supporting activities—never guessing or impersonating a clinical diagnosis.",
      metricsCited: [
        { label: "Active Athlete", value: athlete.shortName },
        { label: "Window", value: metrics.range },
        { label: "Readiness Proxy", value: `${metrics.readiness}/100` },
      ],
      timestamp: "Ready",
    },
  ]);

  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleAsk = async (queryText: string) => {
    const trimmed = queryText.trim();
    if (!trimmed || loading) return;
    setErrorMsg(null);
    setInput("");

    const userMessage: CoachMessage = {
      id: `u-${Date.now()}`,
      sender: "user",
      text: trimmed,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    setMessages((prev) => [...prev, userMessage]);
    setLoading(true);

    try {
      const structured = generateDeterministicCoachReply(trimmed, athlete, metrics);
      setMessages((prev) => [
        ...prev,
        {
          id: `c-${Date.now()}`,
          sender: "coach",
          mode: structured.mode,
          headline: structured.headline,
          text: structured.answer,
          metricsCited: structured.metricsCited,
          activityIds: structured.referencedActivities.map((a) => a.id),
          suggestedRoute: structured.suggestedRoute,
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        },
      ]);
    } catch {
      setErrorMsg("Unable to compute insight response right now. Retry below.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppShell
      title="Training Insight Assistant"
      subtitle={`Grounded in ${athlete.shortName}'s ${metrics.range} telemetry (${metrics.sessions} sessions)`}
    >
      <PageReveal className="max-w-4xl mx-auto space-y-5">
        <div className="surface-card p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2.5 text-[var(--text-secondary)]">
            <ShieldCheck size={16} className="text-[var(--accent-ai)] shrink-0" />
            <span>
              Mode:{" "}
              <strong className="text-[var(--text-primary)]">
                Deterministic Rule-Based Insights
              </strong>{" "}
              — Computed from session telemetry, no external LLM key required, non-medical scope.
            </span>
          </div>
          <span className="font-mono text-[11px] text-[var(--text-muted)]">
            Context: {athlete.shortName} • {metrics.range}
          </span>
        </div>

        <div className="surface-card p-5 sm:p-6 space-y-5 min-h-[380px] max-h-[540px] overflow-y-auto">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex flex-col gap-2 ${msg.sender === "user" ? "items-end" : "items-start"}`}
            >
              <div
                className={`max-w-2xl rounded-2xl p-4 space-y-3 border ${
                  msg.sender === "user"
                    ? "bg-[var(--bg-elevated-2)] border-[var(--border-strong)]"
                    : "bg-[var(--bg-surface)] border-[var(--border-subtle)]"
                }`}
              >
                {msg.sender === "coach" && (
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-ai)]">
                      <BrainCircuit size={14} />
                      {msg.headline || "Training Insight"}
                    </span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[var(--accent-ai-soft)] text-[var(--accent-ai)]">
                      Rule-Based Metrics
                    </span>
                  </div>
                )}

                <p className="text-sm text-[var(--text-secondary)] leading-relaxed whitespace-pre-line">
                  {msg.text.replace(/\*\*/g, "")}
                </p>

                {msg.metricsCited && msg.metricsCited.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {msg.metricsCited.map((m) => (
                      <span
                        key={m.label}
                        className="px-2.5 py-1 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-[11px] font-mono"
                      >
                        <span className="text-[var(--text-muted)]">{m.label}: </span>
                        <strong className="text-[var(--text-primary)]">{m.value}</strong>
                      </span>
                    ))}
                  </div>
                )}

                {msg.activityIds && msg.activityIds.length > 0 && (
                  <div className="pt-2 border-t border-[var(--border-subtle)] space-y-1.5">
                    <span className="text-[10px] font-mono uppercase text-[var(--text-muted)] block">
                      Supporting Sessions
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {msg.activityIds.map((id) => {
                        const act = metrics.inRange.find((r) => r.id === id);
                        if (!act) return null;
                        return (
                          <Link
                            key={id}
                            href={`/activities/${id}`}
                            className="px-2.5 py-1 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)] hover:border-[var(--accent-lime)] text-[11px] inline-flex items-center gap-1.5"
                          >
                            <span>{act.title}</span>
                            <span className="font-mono text-[var(--text-muted)]">
                              ({formatDistance(act.km, unitSystem)}, {formatPaceFromSeconds(act.paceSecPerKm, unitSystem)})
                            </span>
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                )}

                {msg.suggestedRoute && (
                  <Link
                    href={msg.suggestedRoute.href}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-lime-ink)] hover:underline"
                  >
                    {msg.suggestedRoute.label} <ArrowRight size={13} />
                  </Link>
                )}
              </div>
              <span className="text-[10px] font-mono text-[var(--text-muted)] px-1">{msg.timestamp}</span>
            </div>
          ))}

          {loading && (
            <div className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs text-[var(--text-muted)]">
              <Loader2 size={14} className="animate-spin text-[var(--accent-ai)]" />
              Evaluating {athlete.shortName}&apos;s metrics...
            </div>
          )}

          {errorMsg && (
            <div className="p-3 rounded-xl bg-[var(--accent-danger-soft)] border border-[var(--accent-danger)]/30 text-xs flex items-center justify-between gap-3">
              <span>{errorMsg}</span>
              <button
                type="button"
                onClick={() => handleAsk(messages[messages.length - 1]?.text || SUGGESTED_QUESTIONS[0])}
                className="inline-flex items-center gap-1 font-semibold underline cursor-pointer"
              >
                <RefreshCw size={12} /> Retry
              </button>
            </div>
          )}
        </div>

        <div className="space-y-3">
          <div className="flex flex-wrap gap-2">
            {SUGGESTED_QUESTIONS.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => handleAsk(q)}
                disabled={loading}
                className="px-3.5 py-1.5 rounded-full bg-[var(--bg-elevated)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer disabled:opacity-40"
              >
                {q}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleAsk(input);
            }}
            className="flex items-center gap-2"
          >
            <label htmlFor="coach-query-input" className="sr-only">
              Ask a question about training metrics
            </label>
            <input
              id="coach-query-input"
              name="coachQuery"
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={loading}
              placeholder="Ask about training volume, longest workout, workload ratio, or pace trend..."
              className="flex-1 h-12 px-4 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-strong)] text-sm"
            />
            <button
              type="submit"
              disabled={!input.trim() || loading}
              aria-label="Send question"
              className="h-12 px-5 rounded-xl bg-[#C6FA49] text-[#090D14] font-semibold text-sm inline-flex items-center gap-1.5 hover:brightness-95 disabled:opacity-40 cursor-pointer"
            >
              <Send size={15} />
              <span className="hidden sm:inline">Ask</span>
            </button>
          </form>
        </div>
      </PageReveal>
    </AppShell>
  );
}
