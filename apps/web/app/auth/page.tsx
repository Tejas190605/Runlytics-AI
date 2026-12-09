"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, CheckCircle2, Eye, EyeOff, Loader2 } from "lucide-react";
import { BrandMark } from "@/components/BrandMark";
import { useStore } from "@/store/useStore";

export default function AuthPage() {
  const router = useRouter();
  const { login, register, loginError, isLoading, backendHealthy, checkBackendHealth, apiBaseUrl } = useStore();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    checkBackendHealth();
  }, [checkBackendHealth]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const ok =
      mode === "login"
        ? await login(email, password)
        : await register({ email, password, display_name: displayName || "Runner" });
    if (ok) {
      router.push("/dashboard");
    }
  };

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] flex items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-md surface-card p-6 sm:p-8 space-y-6">
        <div className="flex flex-col items-center text-center space-y-2">
          <Link href="/">
            <BrandMark />
          </Link>
          <h1 className="font-display text-2xl font-bold pt-2">
            {mode === "login" ? "Sign in to Athlete Workspace" : "Create Athlete Account"}
          </h1>
          <p className="text-xs text-[var(--text-secondary)]">
            Authenticate against the FastAPI API for personal CSV uploads and goal persistence, or explore the public demo immediately without signing in.
          </p>
          <div className="inline-flex items-center gap-1.5 text-[11px] font-mono px-2.5 py-1 rounded-full bg-[var(--bg-surface)] border border-[var(--border-subtle)]">
            <CheckCircle2
              size={12}
              className={backendHealthy ? "text-[var(--accent-lime-ink)]" : "text-[var(--text-muted)]"}
            />
            <span>
              API: {backendHealthy === true ? "Online" : backendHealthy === false ? "Offline" : "Checking..."}
            </span>
            <span className="text-[var(--text-muted)] hidden sm:inline">({new URL(apiBaseUrl).host})</span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs">
          <button
            type="button"
            onClick={() => setMode("login")}
            className={`py-2 rounded-lg font-semibold cursor-pointer ${
              mode === "login" ? "bg-[var(--bg-elevated-2)] text-[var(--text-primary)]" : "text-[var(--text-muted)]"
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => setMode("register")}
            className={`py-2 rounded-lg font-semibold cursor-pointer ${
              mode === "register" ? "bg-[var(--bg-elevated-2)] text-[var(--text-primary)]" : "text-[var(--text-muted)]"
            }`}
          >
            Register
          </button>
        </div>

        {loginError && (
          <div className="p-3 rounded-xl bg-[var(--accent-danger-soft)] border border-[var(--accent-danger)]/30 text-xs text-[var(--accent-danger)]">
            {loginError}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === "register" && (
            <div>
              <label htmlFor="auth-fullname" className="block text-xs font-medium text-[var(--text-muted)] mb-1">
                Display Name
              </label>
              <input
                id="auth-fullname"
                name="displayName"
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                required
                className="w-full h-11 px-3.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-strong)] text-sm"
                placeholder="Aarav Deshmukh"
              />
            </div>
          )}

          <div>
            <label htmlFor="auth-email" className="block text-xs font-medium text-[var(--text-muted)] mb-1">
              Email Address
            </label>
            <input
              id="auth-email"
              name="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full h-11 px-3.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-strong)] text-sm"
              placeholder="runner@example.com"
            />
          </div>

          <div>
            <label htmlFor="auth-password" className="block text-xs font-medium text-[var(--text-muted)] mb-1">
              Password {mode === "register" ? "(minimum 12 characters)" : ""}
            </label>
            <div className="relative">
              <input
                id="auth-password"
                name="password"
                type={showPassword ? "text" : "password"}
                minLength={mode === "register" ? 12 : 1}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full h-11 pl-3.5 pr-10 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-strong)] text-sm"
                placeholder="••••••••••••"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3 rounded-xl bg-[var(--bg-elevated-2)] border border-[var(--border-strong)] text-sm font-semibold hover:border-[var(--accent-lime)] inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            {isLoading ? (
              <Loader2 size={16} className="animate-spin" />
            ) : mode === "login" ? (
              "Sign In to Backend"
            ) : (
              "Create Account"
            )}
          </button>
        </form>

        <div className="pt-4 border-t border-[var(--border-subtle)] space-y-2.5 text-center">
          <Link
            href="/dashboard"
            className="w-full py-3 rounded-xl bg-[#C6FA49] text-[#090D14] font-semibold text-sm inline-flex items-center justify-center gap-2 hover:brightness-95"
          >
            Explore Live Demo (No Login Required)
            <ArrowRight size={15} />
          </Link>
          <p className="text-[11px] text-[var(--text-muted)]">
            Demo mode includes 211 synthetic activities, 3 fictional athletes, 25 training scenarios, and Race Lab.
          </p>
        </div>
      </div>
    </div>
  );
}
