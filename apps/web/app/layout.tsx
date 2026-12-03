import type { Metadata } from "next";
import "./styles.css";

export const metadata: Metadata = {
  title: "Runlytics AI | Run with clarity",
  description: "Explainable intelligence for every run.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
