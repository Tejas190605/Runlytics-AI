import type { MetadataRoute } from "next";
import { TRAINING_SCENARIOS } from "@/lib/training-scenarios";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = "https://runlytics-ai.vercel.app";
  const lastModified = new Date("2026-12-10T00:00:00Z");

  const staticRoutes = [
    "",
    "/features",
    "/about",
    "/case-study",
    "/dashboard",
    "/analytics",
    "/activities",
    "/readiness",
    "/scenarios",
    "/compare",
    "/race-lab",
    "/coach",
    "/goals",
    "/settings",
    "/auth",
  ];

  const entries: MetadataRoute.Sitemap = staticRoutes.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified,
    changeFrequency: route === "" || route === "/case-study" ? "weekly" : "monthly",
    priority: route === "" ? 1 : route === "/dashboard" || route === "/case-study" ? 0.9 : 0.75,
  }));

  const scenarioEntries: MetadataRoute.Sitemap = TRAINING_SCENARIOS.map((sc) => ({
    url: `${baseUrl}/scenarios/${sc.id}`,
    lastModified,
    changeFrequency: "monthly",
    priority: 0.65,
  }));

  return [...entries, ...scenarioEntries];
}
