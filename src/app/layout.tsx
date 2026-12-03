import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AI Creator Studio Pro — 2D Animation SaaS",
  description: "BYOK AI Content & 2D Animation Studio for Reels & Shorts",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-slate-950 text-slate-100 min-h-screen">{children}</body>
    </html>
  );
}
