"use client";

import React from "react";
import Link from "next/link";
import { Code2, ExternalLink } from "lucide-react";
import { BrandMark } from "./BrandMark";

export default function PublicFooter() {
  return (
    <footer className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-2 space-y-3">
            <BrandMark />
            <p className="text-sm text-[var(--text-secondary)] max-w-md leading-relaxed">
              Endurance intelligence platform designed and engineered by Tejas Sawant. Transforms running logs into clear workload balance, scenario diagnostics, and pacing simulations.
            </p>
            <p className="text-xs text-[var(--text-muted)]">
              Synthetic demonstration telemetry (211 activities across 3 fictional athletes) is clearly labeled and non-medical.
            </p>
          </div>

          <div className="space-y-2.5">
            <h4 className="text-xs font-mono font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Platform
            </h4>
            <ul className="space-y-2 text-sm text-[var(--text-secondary)]">
              <li>
                <Link href="/dashboard" className="hover:text-[var(--text-primary)] transition-colors">
                  Live Demo Dashboard
                </Link>
              </li>
              <li>
                <Link href="/analytics" className="hover:text-[var(--text-primary)] transition-colors">
                  Analytics Suite
                </Link>
              </li>
              <li>
                <Link href="/scenarios" className="hover:text-[var(--text-primary)] transition-colors">
                  25 Training Scenarios
                </Link>
              </li>
              <li>
                <Link href="/race-lab" className="hover:text-[var(--text-primary)] transition-colors">
                  Race Pacing Lab
                </Link>
              </li>
              <li>
                <Link href="/compare" className="hover:text-[var(--text-primary)] transition-colors">
                  Athlete Comparison
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-2.5">
            <h4 className="text-xs font-mono font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Documentation & Code
            </h4>
            <ul className="space-y-2 text-sm text-[var(--text-secondary)]">
              <li>
                <Link href="/features" className="hover:text-[var(--text-primary)] transition-colors">
                  Capabilities & Architecture
                </Link>
              </li>
              <li>
                <Link href="/case-study" className="hover:text-[var(--text-primary)] transition-colors">
                  UI/UX Case Study
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-[var(--text-primary)] transition-colors">
                  Project Story & Methodology
                </Link>
              </li>
              <li>
                <Link href="/coach" className="hover:text-[var(--text-primary)] transition-colors">
                  Training Insight Assistant
                </Link>
              </li>
              <li>
                <a
                  href="https://github.com/Tejas190605/Runlytics-AI"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 hover:text-[var(--text-primary)] transition-colors"
                >
                  <Code2 size={14} />
                  GitHub Repository
                  <ExternalLink size={12} />
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-[var(--border-subtle)] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[var(--text-muted)]">
          <span>© 2026 Runlytics AI • Portfolio & Engineering Showcase by Tejas Sawant</span>
          <span>Next.js • TypeScript • Recharts • Motion • FastAPI</span>
        </div>
      </div>
    </footer>
  );
}
