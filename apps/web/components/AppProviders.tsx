"use client";

import React, { useEffect } from "react";
import { MotionConfig } from "framer-motion";
import { useStore } from "@/store/useStore";

export default function AppProviders({ children }: { children: React.ReactNode }) {
  const hydratePreferences = useStore((s) => s.hydratePreferences);
  const reducedMotion = useStore((s) => s.reducedMotion);

  useEffect(() => {
    hydratePreferences();
  }, [hydratePreferences]);

  return <MotionConfig reducedMotion={reducedMotion ? "always" : "user"}>{children}</MotionConfig>;
}
