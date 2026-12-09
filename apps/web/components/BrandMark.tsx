"use client";

import React from "react";

export function BrandSymbol({ size = 28 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect x="1" y="1" width="34" height="34" rx="10" fill="#131B26" stroke="rgba(198,250,73,0.35)" strokeWidth="1.5" />
      <path
        d="M7 24.5L13.5 18L17.5 21L24 11.5L29 14"
        stroke="#C6FA49"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="24" cy="11.5" r="2.75" fill="#59AEFF" />
      <circle cx="13.5" cy="18" r="2" fill="#C6FA49" />
    </svg>
  );
}

export function BrandMark({ compact = false }: { compact?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <BrandSymbol size={compact ? 26 : 30} />
      {!compact && (
        <span className="inline-flex items-center gap-1.5">
          <span className="font-display font-bold tracking-tight text-base text-[var(--text-primary)]">
            RUNLYTICS
          </span>
          <span className="font-mono text-[10px] font-semibold tracking-wider uppercase px-1.5 py-0.5 rounded bg-[var(--accent-lime-soft)] text-[var(--accent-lime-ink)] border border-[var(--border-lime)]">
            AI
          </span>
        </span>
      )}
    </span>
  );
}
