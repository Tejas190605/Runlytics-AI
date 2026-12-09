"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  BarChart3,
  BrainCircuit,
  ChevronLeft,
  ChevronRight,
  FlaskConical,
  Gauge,
  GitCompare,
  HelpCircle,
  Home,
  LayoutDashboard,
  Menu,
  Moon,
  Settings,
  Sparkles,
  Sun,
  Target,
  Timer,
  X,
} from "lucide-react";
import { BrandMark } from "./BrandMark";
import { useStore } from "@/store/useStore";
import { ATHLETE_PROFILES, RangeKey, TRAINING_SCENARIOS } from "@/lib/training-scenarios";

const NAV_GROUPS = [
  {
    label: "Workspace",
    items: [
      { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
      { href: "/analytics", label: "Analytics", icon: BarChart3 },
      { href: "/activities", label: "Activities", icon: Activity },
      { href: "/readiness", label: "Readiness Lab", icon: Gauge },
    ],
  },
  {
    label: "Intelligence Labs",
    items: [
      { href: "/scenarios", label: "25 Scenarios", icon: FlaskConical },
      { href: "/compare", label: "Compare", icon: GitCompare },
      { href: "/race-lab", label: "Race Lab", icon: Timer },
      { href: "/coach", label: "Insight Coach", icon: BrainCircuit },
    ],
  },
  {
    label: "Account & Controls",
    items: [
      { href: "/goals", label: "Goals", icon: Target },
      { href: "/settings", label: "Settings & Data", icon: Settings },
    ],
  },
];

const MOBILE_PRIMARY = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/activities", label: "Activities", icon: Activity },
  { href: "/scenarios", label: "Scenarios", icon: FlaskConical },
];

const TOUR_STEPS = [
  {
    title: "1. Switch Synthetic Athletes",
    body: "Use the Athlete Switcher in the top bar to compare Aarav (Half-Marathon), Maya (Marathon High-Volume), and Dev (Beginner 5K & Return-to-Run).",
  },
  {
    title: "2. Inspect Executive Readiness & Metrics",
    body: "The Overview summarizes distance, pace, workload balance (ACWR / TSB), and recent insights—each card drills down to its dedicated lab.",
  },
  {
    title: "3. Filter Training Windows (7D / 30D / 90D)",
    body: "Change the global date range selector to recalculate rolling charts, period deltas, and workload ratios across the entire app.",
  },
  {
    title: "4. Explore 12 Interactive Charts",
    body: "Visit Analytics for mileage, CTL/ATL/TSB, pace progression, HR vs pace scatter, and a 90-day calendar heatmap—every chart has an accessible Table toggle.",
  },
  {
    title: "5. Apply Any of the 25 Training Scenarios",
    body: "Open the Scenario Lab to search, filter, and apply microcycles like Deload Week (RL-02), Rapid Ramp-Up (RL-06), or Taper (RL-07).",
  },
  {
    title: "6. Test Race Lab & Athlete Comparison",
    body: "Simulate Riegel race equivalents and negative/positive splits in Race Lab, or overlay two distinct athletes in Compare.",
  },
];

export default function AppShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const {
    athleteId,
    setAthleteId,
    range,
    setRange,
    activeScenarioId,
    clearScenarioAnchor,
    theme,
    setTheme,
    sidebarCollapsed,
    setSidebarCollapsed,
    isAuthenticated,
    userProfile,
    tourOpen,
    openTour,
    dismissTour,
  } = useStore();

  const [moreOpen, setMoreOpen] = useState(false);
  const [tourStepIdx, setTourStepIdx] = useState(0);

  const activeScenario = activeScenarioId
    ? TRAINING_SCENARIOS.find((s) => s.id === activeScenarioId)
    : null;

  return (
    <div className="min-h-screen flex bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      {/* Desktop / Tablet Sidebar */}
      <aside
        aria-label="Application navigation"
        className={`hidden md:flex flex-col justify-between border-r border-[var(--border-subtle)] bg-[var(--bg-surface)] sticky top-0 h-screen shrink-0 transition-[width] duration-200 ${
          sidebarCollapsed ? "w-[76px]" : "w-[244px]"
        }`}
      >
        <div className="p-4 space-y-6 overflow-y-auto">
          <div className="flex items-center justify-between gap-2">
            <Link href="/" aria-label="Runlytics AI Landing Page" className="rounded-lg">
              <BrandMark compact={sidebarCollapsed} />
            </Link>
            <button
              type="button"
              onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
              aria-label={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
              className="w-7 h-7 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-muted)] hover:text-[var(--text-primary)] inline-flex items-center justify-center cursor-pointer"
            >
              {sidebarCollapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
            </button>
          </div>

          <nav className="space-y-5">
            {NAV_GROUPS.map((group) => (
              <div key={group.label} className="space-y-1">
                {!sidebarCollapsed && (
                  <p className="px-3 text-[10px] font-mono font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                    {group.label}
                  </p>
                )}
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active =
                    pathname === item.href ||
                    (item.href !== "/dashboard" && pathname.startsWith(item.href + "/"));
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      title={sidebarCollapsed ? item.label : undefined}
                      className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                        active
                          ? "bg-[var(--accent-lime-soft)] text-[var(--accent-lime-ink)] border border-[var(--border-lime)]"
                          : "text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated-2)]/70 border border-transparent"
                      }`}
                    >
                      <Icon size={17} className="shrink-0" />
                      {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
                    </Link>
                  );
                })}
              </div>
            ))}
          </nav>
        </div>

        <div className="p-4 border-t border-[var(--border-subtle)] space-y-2">
          <Link
            href="/"
            title={sidebarCollapsed ? "Public Home" : undefined}
            className="flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated-2)] transition-colors"
          >
            <Home size={15} className="shrink-0" />
            {!sidebarCollapsed && <span>Back to Landing Page</span>}
          </Link>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex-1 min-w-0 flex flex-col pb-20 md:pb-0">
        {/* Persistent Workspace Topbar */}
        <header className="sticky top-0 z-30 border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]/90 backdrop-blur-md">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <Link href="/" className="md:hidden" aria-label="Runlytics AI Home">
                <BrandMark compact />
              </Link>
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="font-display text-lg sm:text-xl font-bold tracking-tight text-[var(--text-primary)] truncate">
                    {title}
                  </h1>
                  <span
                    className={`text-[10px] font-mono font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full border ${
                      isAuthenticated
                        ? "bg-[var(--accent-blue-soft)] text-[var(--accent-blue)] border-[var(--accent-blue)]/30"
                        : "bg-[var(--accent-lime-soft)] text-[var(--accent-lime-ink)] border-[var(--border-lime)]"
                    }`}
                  >
                    {isAuthenticated ? `Account: ${userProfile?.display_name || "Athlete"}` : "Explore Demo"}
                  </span>
                </div>
                {subtitle && (
                  <p className="text-xs text-[var(--text-muted)] truncate hidden sm:block">{subtitle}</p>
                )}
              </div>
            </div>

            {/* Global Controls */}
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center">
                <label htmlFor="global-athlete-select" className="sr-only">
                  Active synthetic athlete
                </label>
                <select
                  id="global-athlete-select"
                  name="athleteId"
                  value={athleteId}
                  onChange={(e) => setAthleteId(e.target.value)}
                  className="h-9 px-3 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-strong)] text-xs sm:text-sm font-medium text-[var(--text-primary)]"
                >
                  {ATHLETE_PROFILES.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>

              <div
                className="inline-flex items-center bg-[var(--bg-elevated)] border border-[var(--border-subtle)] rounded-lg p-0.5 h-9"
                role="group"
                aria-label="Global date range selector"
              >
                {(["7D", "30D", "90D"] as Exclude<RangeKey, "CUSTOM">[]).map((key) => {
                  const active = range === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setRange(key)}
                      aria-pressed={active}
                      className={`px-2.5 h-7 rounded-md font-mono text-xs font-semibold transition-colors cursor-pointer ${
                        active
                          ? "bg-[#C6FA49] text-[#090D14]"
                          : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                      }`}
                    >
                      {key}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
                className="w-9 h-9 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] inline-flex items-center justify-center cursor-pointer"
              >
                {theme === "dark" ? <Sun size={15} /> : <Moon size={15} />}
              </button>

              <button
                type="button"
                onClick={() => {
                  setTourStepIdx(0);
                  openTour();
                }}
                aria-label="Open guided product tour"
                title="Guided tour & help"
                className="w-9 h-9 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] inline-flex items-center justify-center cursor-pointer"
              >
                <HelpCircle size={15} />
              </button>
            </div>
          </div>

          {/* Active Scenario Context Bar */}
          {activeScenario && (
            <div className="border-t border-[var(--border-lime)] bg-[var(--accent-lime-soft)]">
              <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2 text-[var(--text-primary)]">
                  <Sparkles size={14} className="text-[var(--accent-lime-ink)] shrink-0" />
                  <span>
                    Scenario Active: <strong>{activeScenario.id} — {activeScenario.title}</strong> ({activeScenario.recommendedRange} block)
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Link
                    href={`/scenarios/${activeScenario.id}`}
                    className="underline font-medium text-[var(--accent-lime-ink)]"
                  >
                    Scenario Brief
                  </Link>
                  <button
                    type="button"
                    onClick={clearScenarioAnchor}
                    className="px-2 py-0.5 rounded bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                  >
                    Reset to Today
                  </button>
                </div>
              </div>
            </div>
          )}
        </header>

        {/* Main Workspace Content */}
        <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 backdrop-blur-md px-2 py-1.5 flex items-center justify-around"
      >
        {MOBILE_PRIMARY.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href || pathname.startsWith(item.href + "/");
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center justify-center px-3 py-1.5 rounded-xl text-[11px] font-medium min-w-[60px] ${
                active ? "text-[var(--accent-lime-ink)]" : "text-[var(--text-muted)]"
              }`}
            >
              <Icon size={18} />
              <span className="mt-0.5">{item.label}</span>
            </Link>
          );
        })}
        <button
          type="button"
          onClick={() => setMoreOpen(true)}
          className="flex flex-col items-center justify-center px-3 py-1.5 rounded-xl text-[11px] font-medium text-[var(--text-muted)] min-w-[60px] cursor-pointer"
        >
          <Menu size={18} />
          <span className="mt-0.5">More</span>
        </button>
      </nav>

      {/* Mobile "More" Drawer */}
      {moreOpen && (
        <div
          className="md:hidden fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-end"
          role="dialog"
          aria-modal="true"
          aria-label="Additional navigation routes"
        >
          <div className="w-full bg-[var(--bg-surface)] border-t border-[var(--border-subtle)] rounded-t-3xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <span className="font-display font-semibold text-base">More Labs & Tools</span>
              <button
                type="button"
                onClick={() => setMoreOpen(false)}
                aria-label="Close navigation menu"
                className="w-9 h-9 rounded-lg bg-[var(--bg-elevated)] inline-flex items-center justify-center cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              {[
                { href: "/readiness", label: "Readiness Lab", icon: Gauge },
                { href: "/compare", label: "Compare", icon: GitCompare },
                { href: "/race-lab", label: "Race Lab", icon: Timer },
                { href: "/coach", label: "Insight Coach", icon: BrainCircuit },
                { href: "/goals", label: "Goals", icon: Target },
                { href: "/settings", label: "Settings & Data", icon: Settings },
                { href: "/", label: "Landing Page", icon: Home },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMoreOpen(false)}
                    className="flex items-center gap-2.5 p-3 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-sm font-medium"
                  >
                    <Icon size={16} className="text-[var(--accent-lime-ink)]" />
                    {item.label}
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Skippable Guided Tour Modal */}
      {tourOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Runlytics AI Guided Demo Tour"
        >
          <div className="w-full max-w-lg surface-card p-6 space-y-5 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="text-[11px] font-mono uppercase tracking-wider text-[var(--accent-lime-ink)] font-semibold">
                  Interactive Tour • Step {tourStepIdx + 1} of {TOUR_STEPS.length}
                </span>
                <h2 className="font-display text-lg font-bold mt-1">{TOUR_STEPS[tourStepIdx].title}</h2>
              </div>
              <button
                type="button"
                onClick={dismissTour}
                aria-label="Skip guided tour"
                className="w-8 h-8 rounded-lg bg-[var(--bg-elevated-2)] text-[var(--text-muted)] hover:text-[var(--text-primary)] inline-flex items-center justify-center cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
              {TOUR_STEPS[tourStepIdx].body}
            </p>

            <div className="flex items-center gap-1.5">
              {TOUR_STEPS.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setTourStepIdx(i)}
                  aria-label={`Jump to tour step ${i + 1}`}
                  className={`h-1.5 rounded-full transition-all cursor-pointer ${
                    i === tourStepIdx ? "w-6 bg-[#C6FA49]" : "w-2 bg-[var(--border-strong)]"
                  }`}
                />
              ))}
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-[var(--border-subtle)]">
              <button
                type="button"
                onClick={dismissTour}
                className="text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                Skip Tour
              </button>
              <div className="flex items-center gap-2">
                {tourStepIdx > 0 && (
                  <button
                    type="button"
                    onClick={() => setTourStepIdx((i) => i - 1)}
                    className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-[var(--bg-elevated-2)] border border-[var(--border-subtle)] cursor-pointer"
                  >
                    Previous
                  </button>
                )}
                {tourStepIdx < TOUR_STEPS.length - 1 ? (
                  <button
                    type="button"
                    onClick={() => setTourStepIdx((i) => i + 1)}
                    className="px-4 py-2 rounded-lg text-xs font-semibold bg-[#C6FA49] text-[#090D14] cursor-pointer"
                  >
                    Next
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={dismissTour}
                    className="px-4 py-2 rounded-lg text-xs font-semibold bg-[#C6FA49] text-[#090D14] cursor-pointer"
                  >
                    Start Exploring
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
