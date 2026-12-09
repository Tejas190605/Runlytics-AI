import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Runlytics AI — Endurance Intelligence Platform",
    short_name: "Runlytics AI",
    description:
      "Endurance training analytics, readiness workload modeling, 25 training scenarios, athlete comparison, and Race Lab.",
    start_url: "/",
    display: "standalone",
    background_color: "#090D14",
    theme_color: "#090D14",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
    ],
  };
}
