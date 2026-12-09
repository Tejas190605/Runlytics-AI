import type { Metadata } from "next";
import "@fontsource-variable/inter";
import "@fontsource-variable/space-grotesk";
import "@fontsource-variable/jetbrains-mono";
import "./globals.css";
import AppProviders from "@/components/AppProviders";

export const metadata: Metadata = {
  metadataBase: new URL("https://runlytics-ai.vercel.app"),
  title: {
    default: "Runlytics AI — Endurance Intelligence & Running Analytics",
    template: "%s | Runlytics AI",
  },
  description:
    "Runlytics AI transforms running training logs into clear readiness, workload balance, 25 training scenarios, race pacing simulations, and explainable insights.",
  alternates: {
    canonical: "./",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://runlytics-ai.vercel.app",
    siteName: "Runlytics AI",
    title: "Runlytics AI — Endurance Intelligence & Running Analytics",
    description:
      "Interactive running analytics, 25 training scenarios, ACWR/TSB workload tracking, athlete comparison, and Race Lab by Tejas Sawant.",
    images: [
      {
        url: "/og-preview.png",
        width: 1200,
        height: 630,
        alt: "Runlytics AI V2 Endurance Intelligence Platform preview",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Runlytics AI — Endurance Intelligence & Running Analytics",
    description:
      "Transform training data into clearer insights, workload balance, 25 scenarios, and race pacing simulations.",
    images: ["/og-preview.png"],
  },
  icons: {
    icon: "/icon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-theme="dark" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)]">
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
