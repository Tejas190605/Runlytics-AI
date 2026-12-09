"use client";

import React, { useRef, useState } from "react";
import { BarChart3, Download, Table2 } from "lucide-react";

interface TableColumn {
  key: string;
  label: string;
}

interface ChartCardProps {
  title: string;
  subtitle?: string;
  badge?: string;
  explanation: string;
  columns: TableColumn[];
  rows: object[];
  exportFilename?: string;
  children: React.ReactNode;
}

export default function ChartCard({
  title,
  subtitle,
  badge,
  explanation,
  columns,
  rows,
  exportFilename,
  children,
}: ChartCardProps) {
  const [viewMode, setViewMode] = useState<"chart" | "table">("chart");
  const chartWrapRef = useRef<HTMLDivElement>(null);

  const handleExportSvg = () => {
    if (!chartWrapRef.current || !exportFilename) return;
    const svg = chartWrapRef.current.querySelector("svg");
    if (!svg) return;
    const serializer = new XMLSerializer();
    const source = serializer.serializeToString(svg);
    const blob = new Blob([source], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${exportFilename}.svg`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section className="surface-card p-5 sm:p-6 flex flex-col justify-between gap-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="font-display text-base font-semibold text-[var(--text-primary)]">{title}</h3>
            {badge && (
              <span className="text-[11px] font-mono font-medium px-2 py-0.5 rounded-full bg-[var(--bg-elevated-2)] border border-[var(--border-subtle)] text-[var(--text-secondary)]">
                {badge}
              </span>
            )}
          </div>
          {subtitle && <p className="text-xs text-[var(--text-muted)] mt-0.5">{subtitle}</p>}
        </div>

        <div className="flex items-center gap-1.5">
          {exportFilename && viewMode === "chart" && (
            <button
              type="button"
              onClick={handleExportSvg}
              title="Export chart as SVG"
              aria-label={`Export ${title} as SVG`}
              className="px-2.5 py-1.5 rounded-lg text-xs font-medium bg-[var(--bg-elevated-2)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] transition-colors inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Download size={13} />
              <span className="hidden sm:inline">SVG</span>
            </button>
          )}
          <div
            className="inline-flex rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-subtle)] p-0.5"
            role="group"
            aria-label={`${title} view mode`}
          >
            <button
              type="button"
              onClick={() => setViewMode("chart")}
              aria-pressed={viewMode === "chart"}
              className={`px-2.5 py-1 rounded-md text-xs font-medium inline-flex items-center gap-1 transition-colors cursor-pointer ${
                viewMode === "chart"
                  ? "bg-[var(--bg-elevated-2)] text-[var(--text-primary)]"
                  : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              }`}
            >
              <BarChart3 size={13} />
              Chart
            </button>
            <button
              type="button"
              onClick={() => setViewMode("table")}
              aria-pressed={viewMode === "table"}
              className={`px-2.5 py-1 rounded-md text-xs font-medium inline-flex items-center gap-1 transition-colors cursor-pointer ${
                viewMode === "table"
                  ? "bg-[var(--bg-elevated-2)] text-[var(--text-primary)]"
                  : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              }`}
            >
              <Table2 size={13} />
              Table
            </button>
          </div>
        </div>
      </div>

      {viewMode === "chart" ? (
        <div ref={chartWrapRef} className="w-full min-h-[240px]">
          {children}
        </div>
      ) : (
        <div className="overflow-x-auto max-h-[270px] border border-[var(--border-subtle)] rounded-xl">
          <table className="w-full text-left text-xs tabular-nums">
            <thead className="bg-[var(--bg-elevated-2)] text-[var(--text-muted)] sticky top-0">
              <tr>
                {columns.map((c) => (
                  <th key={c.key} className="py-2.5 px-3 font-semibold uppercase tracking-wider text-[10px]">
                    {c.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={columns.length} className="py-6 px-3 text-center text-[var(--text-muted)]">
                    No data points in current filter window.
                  </td>
                </tr>
              ) : (
                rows.map((row, idx) => (
                  <tr key={idx} className="hover:bg-[var(--bg-elevated-2)]/60">
                    {columns.map((c) => {
                      const val = (row as Record<string, unknown>)[c.key];
                      return (
                        <td key={c.key} className="py-2 px-3 text-[var(--text-secondary)] whitespace-nowrap">
                          {Array.isArray(val) ? val.join(", ") : String(val ?? "")}
                        </td>
                      );
                    })}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      <p className="text-xs text-[var(--text-muted)] leading-relaxed border-t border-[var(--border-subtle)] pt-3">
        {explanation}
      </p>
    </section>
  );
}
