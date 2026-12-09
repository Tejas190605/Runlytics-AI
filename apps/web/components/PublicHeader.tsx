"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, Menu, Moon, Sun, X } from "lucide-react";
import { BrandMark } from "./BrandMark";
import { useStore } from "@/store/useStore";

export default function PublicHeader() {
  const pathname = usePathname();
  const { theme, setTheme } = useStore();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { href: "/", label: "Overview" },
    { href: "/features", label: "Features" },
    { href: "/scenarios", label: "Scenarios" },
    { href: "/race-lab", label: "Race Lab" },
    { href: "/case-study", label: "Case Study" },
    { href: "/about", label: "Methodology" },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]/85 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-2">
        <Link href="/" aria-label="Runlytics AI Home" className="rounded-lg shrink-0">
          <BrandMark />
        </Link>

        <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-0.5 xl:gap-1">
          {navItems.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`px-2.5 xl:px-3.5 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
                  active
                    ? "text-[var(--text-primary)] bg-[var(--bg-elevated)] border border-[var(--border-subtle)]"
                    : "text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]/60"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
            className="hidden sm:inline-flex w-9 h-9 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] items-center justify-center transition-colors cursor-pointer"
          >
            {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
          </button>

          <Link
            href="/auth"
            className="hidden xl:inline-flex px-3 py-2 rounded-lg text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] whitespace-nowrap transition-colors"
          >
            Sign In
          </Link>

          <Link
            href="/dashboard"
            aria-label="Explore Live Demo"
            className="inline-flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold bg-[#C6FA49] text-[#090D14] hover:brightness-95 transition-all whitespace-nowrap"
          >
            <span className="hidden sm:inline">Explore </span>Live Demo
            <ArrowRight size={14} />
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            className="lg:hidden w-9 h-9 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-primary)] inline-flex items-center justify-center cursor-pointer"
          >
            {mobileOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="lg:hidden border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-4 space-y-1.5">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={`block px-3.5 py-2.5 rounded-xl text-sm font-medium ${
                pathname === item.href
                  ? "bg-[var(--bg-elevated-2)] text-[var(--accent-lime-ink)]"
                  : "text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)]"
              }`}
            >
              {item.label}
            </Link>
          ))}
          <Link
            href="/auth"
            onClick={() => setMobileOpen(false)}
            className="block px-3.5 py-2.5 rounded-xl text-sm font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)]"
          >
            Sign In / Backend Workspace
          </Link>
          <button
            type="button"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] cursor-pointer"
          >
            <span>Appearance Theme</span>
            <span className="inline-flex items-center gap-1.5 text-xs font-mono">
              {theme === "dark" ? <Sun size={14} /> : <Moon size={14} />}
              {theme === "dark" ? "Midnight" : "Daylight"}
            </span>
          </button>
        </div>
      )}
    </header>
  );
}
