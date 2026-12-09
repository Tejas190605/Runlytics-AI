"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

interface MetricCardProps {
  label: string;
  value: string;
  subtext?: string;
  delta?: string | null;
  deltaPositive?: boolean | null;
  icon: React.ReactNode;
  accent?: "lime" | "blue" | "orange" | "ai";
  href?: string;
  onClick?: () => void;
}

const ACCENT_MAP = {
  lime: {
    bg: "var(--accent-lime-soft)",
    ink: "var(--accent-lime-ink)",
  },
  blue: {
    bg: "var(--accent-blue-soft)",
    ink: "var(--accent-blue)",
  },
  orange: {
    bg: "var(--accent-orange-soft)",
    ink: "var(--accent-orange)",
  },
  ai: {
    bg: "var(--accent-ai-soft)",
    ink: "var(--accent-ai)",
  },
};

export default function MetricCard({
  label,
  value,
  subtext,
  delta,
  deltaPositive,
  icon,
  accent = "blue",
  href,
  onClick,
}: MetricCardProps) {
  const a = ACCENT_MAP[accent];

  const inner = (
    <div className="surface-card p-5 h-full flex flex-col justify-between gap-3 transition-colors duration-150 hover:border-[var(--border-strong)] group">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-mono font-semibold uppercase tracking-wider text-[var(--text-muted)]">
          {label}
        </span>
        <span
          className="w-8 h-8 rounded-lg inline-flex items-center justify-center shrink-0"
          style={{ backgroundColor: a.bg, color: a.ink }}
        >
          {icon}
        </span>
      </div>

      <div>
        <div className="font-display text-2xl sm:text-[28px] font-bold tracking-tight tabular-nums text-[var(--text-primary)] leading-tight">
          {value}
        </div>
        <div className="mt-1.5 flex items-center justify-between gap-2">
          {subtext && <span className="text-xs text-[var(--text-muted)] truncate">{subtext}</span>}
          {delta && (
            <span
              className="text-[11px] font-mono font-semibold px-1.5 py-0.5 rounded tabular-nums shrink-0"
              style={{
                backgroundColor:
                  deltaPositive === true
                    ? "var(--accent-lime-soft)"
                    : deltaPositive === false
                    ? "var(--accent-orange-soft)"
                    : "var(--bg-elevated-2)",
                color:
                  deltaPositive === true
                    ? "var(--accent-lime-ink)"
                    : deltaPositive === false
                    ? "var(--accent-orange)"
                    : "var(--text-secondary)",
              }}
            >
              {delta}
            </span>
          )}
        </div>
      </div>

      {href && (
        <div className="pt-1 border-t border-[var(--border-subtle)] flex items-center justify-between text-[11px] font-medium text-[var(--text-muted)] group-hover:text-[var(--text-primary)] transition-colors">
          <span>Inspect detail</span>
          <ArrowUpRight size={13} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </div>
      )}
    </div>
  );

  if (href) {
    return (
      <Link href={href} className="block h-full rounded-2xl">
        {inner}
      </Link>
    );
  }
  if (onClick) {
    return (
      <button type="button" onClick={onClick} className="block w-full h-full text-left rounded-2xl cursor-pointer">
        {inner}
      </button>
    );
  }
  return inner;
}
