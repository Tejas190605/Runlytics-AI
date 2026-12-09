"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Database,
  LogOut,
  RotateCcw,
  Shield,
  Sliders,
  Upload,
} from "lucide-react";
import AppShell from "@/components/AppShell";
import { PageReveal } from "@/components/motion/MotionPrimitives";
import { useStore } from "@/store/useStore";

export default function SettingsPage() {
  const {
    theme,
    setTheme,
    reducedMotion,
    setReducedMotion,
    unitSystem,
    setUnitSystem,
    openTour,
    resetDemoState,
    isAuthenticated,
    userProfile,
    backendHealthy,
    checkBackendHealth,
    apiBaseUrl,
    logout,
    importCsvToBackend,
    isLoading,
  } = useStore();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [importStatus, setImportStatus] = useState<string | null>(null);
  const [resetNotice, setResetNotice] = useState(false);

  useEffect(() => {
    checkBackendHealth();
  }, [checkBackendHealth]);

  const handleFileUpload = async (file: File) => {
    setImportStatus(null);
    if (!isAuthenticated) {
      setImportStatus("Sign in to the FastAPI backend first to import and persist CSV activity logs.");
      return;
    }
    if (!file.name.toLowerCase().endsWith(".csv")) {
      setImportStatus("Hosted backend ingestion currently accepts CSV files (with title, started_at, distance_m, duration_s).");
      return;
    }
    const result = await importCsvToBackend(file);
    if (result) {
      setImportStatus(
        `CSV processed: ${result.created} created, ${result.skipped} skipped (${result.rows} rows total).`
      );
    } else {
      setImportStatus("CSV import failed. Ensure headers include started_at, distance_m, and duration_s.");
    }
  };

  return (
    <AppShell
      title="Settings & Data Controls"
      subtitle="Appearance, accessibility preferences, synthetic demo controls, and FastAPI CSV ingestion"
    >
      <PageReveal className="max-w-4xl space-y-6">
        <section className="surface-card p-6 space-y-5">
          <div className="flex items-center gap-2">
            <Sliders size={17} className="text-[var(--accent-lime-ink)]" />
            <h2 className="font-display text-lg font-bold">Appearance & Accessibility</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-4 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] space-y-2">
              <span className="text-xs font-mono uppercase text-[var(--text-muted)] block">Theme</span>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => setTheme("dark")}
                  aria-pressed={theme === "dark"}
                  className={`py-2 rounded-lg text-xs font-semibold cursor-pointer ${
                    theme === "dark" ? "bg-[#C6FA49] text-[#090D14]" : "bg-[var(--bg-elevated)] border border-[var(--border-subtle)]"
                  }`}
                >
                  Midnight
                </button>
                <button
                  type="button"
                  onClick={() => setTheme("light")}
                  aria-pressed={theme === "light"}
                  className={`py-2 rounded-lg text-xs font-semibold cursor-pointer ${
                    theme === "light" ? "bg-[#C6FA49] text-[#090D14]" : "bg-[var(--bg-elevated)] border border-[var(--border-subtle)]"
                  }`}
                >
                  Daylight
                </button>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] space-y-2">
              <span className="text-xs font-mono uppercase text-[var(--text-muted)] block">Distance Units</span>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => setUnitSystem("km")}
                  aria-pressed={unitSystem === "km"}
                  className={`py-2 rounded-lg text-xs font-semibold font-mono cursor-pointer ${
                    unitSystem === "km" ? "bg-[#C6FA49] text-[#090D14]" : "bg-[var(--bg-elevated)] border border-[var(--border-subtle)]"
                  }`}
                >
                  km (/km)
                </button>
                <button
                  type="button"
                  onClick={() => setUnitSystem("mi")}
                  aria-pressed={unitSystem === "mi"}
                  className={`py-2 rounded-lg text-xs font-semibold font-mono cursor-pointer ${
                    unitSystem === "mi" ? "bg-[#C6FA49] text-[#090D14]" : "bg-[var(--bg-elevated)] border border-[var(--border-subtle)]"
                  }`}
                >
                  mi (/mi)
                </button>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] space-y-2">
              <span className="text-xs font-mono uppercase text-[var(--text-muted)] block">Motion Preference</span>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => setReducedMotion(false)}
                  aria-pressed={!reducedMotion}
                  className={`py-2 rounded-lg text-xs font-semibold cursor-pointer ${
                    !reducedMotion ? "bg-[#C6FA49] text-[#090D14]" : "bg-[var(--bg-elevated)] border border-[var(--border-subtle)]"
                  }`}
                >
                  Standard
                </button>
                <button
                  type="button"
                  onClick={() => setReducedMotion(true)}
                  aria-pressed={reducedMotion}
                  className={`py-2 rounded-lg text-xs font-semibold cursor-pointer ${
                    reducedMotion ? "bg-[#C6FA49] text-[#090D14]" : "bg-[var(--bg-elevated)] border border-[var(--border-subtle)]"
                  }`}
                >
                  Reduced
                </button>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-[var(--border-subtle)]">
            <button
              type="button"
              onClick={openTour}
              className="px-4 py-2 rounded-xl bg-[var(--bg-elevated-2)] border border-[var(--border-subtle)] text-xs font-semibold cursor-pointer"
            >
              Replay Guided Tour
            </button>
            <button
              type="button"
              onClick={() => {
                resetDemoState();
                setResetNotice(true);
                setTimeout(() => setResetNotice(false), 2500);
              }}
              className="px-4 py-2 rounded-xl bg-[var(--bg-elevated-2)] border border-[var(--border-subtle)] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw size={13} /> Reset Demo Data
            </button>
            {resetNotice && (
              <span className="text-xs text-[var(--accent-lime-ink)] inline-flex items-center gap-1">
                <CheckCircle2 size={14} /> Demo state restored.
              </span>
            )}
          </div>
        </section>

        <section className="surface-card p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Database size={17} className="text-[var(--accent-blue)]" />
                <h2 className="font-display text-lg font-bold">FastAPI Backend & CSV Ingestion</h2>
              </div>
              <p className="text-xs font-mono text-[var(--text-muted)]">
                Endpoint: {apiBaseUrl} • Status:{" "}
                <strong className={backendHealthy ? "text-[var(--accent-lime-ink)]" : "text-[var(--text-primary)]"}>
                  {backendHealthy === true ? "Healthy" : backendHealthy === false ? "Unreachable" : "Checking..."}
                </strong>
              </p>
            </div>

            {isAuthenticated ? (
              <button
                type="button"
                onClick={logout}
                className="px-3.5 py-2 rounded-xl bg-[var(--accent-danger-soft)] text-[var(--accent-danger)] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <LogOut size={14} /> Sign Out ({userProfile?.email || "Account"})
              </button>
            ) : (
              <Link href="/auth" className="px-4 py-2 rounded-xl bg-[#C6FA49] text-[#090D14] text-xs font-semibold">
                Sign In / Register
              </Link>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] space-y-3">
              <div className="text-sm font-semibold">Idempotent CSV Activity Import</div>
              <p className="text-xs text-[var(--text-muted)]">
                Uploads UTF-8 CSV runs via <code className="font-mono">POST /api/v1/activities/import/csv</code> with duplicate protection.
              </p>
              <input
                ref={fileInputRef}
                type="file"
                accept=".csv"
                onChange={(e) => {
                  if (e.target.files?.[0]) handleFileUpload(e.target.files[0]);
                }}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={isLoading}
                className="px-4 py-2 rounded-xl bg-[var(--bg-elevated-2)] border border-[var(--border-strong)] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Upload size={14} /> Upload CSV File
              </button>
              {importStatus && <p className="text-xs text-[var(--text-secondary)]">{importStatus}</p>}
            </div>

            <div className="p-4 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] space-y-2">
              <div className="text-sm font-semibold">Planned Ecosystem Connectors</div>
              <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                Strava OAuth and automated wearable webhooks are reserved for an upcoming release milestone and are not enabled in this public build. No synthetic data is presented as live Strava telemetry.
              </p>
            </div>
          </div>
        </section>

        <section className="surface-card p-6 space-y-2">
          <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[var(--text-muted)]">
            <Shield size={14} /> Data & Medical Boundary
          </div>
          <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
            Synthetic demo telemetry is generated deterministically in the browser for portfolio demonstration and is separated from authenticated FastAPI database records. Readiness scores, ACWR, and race projections are educational analytics proxies and not medical diagnoses.
          </p>
        </section>
      </PageReveal>
    </AppShell>
  );
}
