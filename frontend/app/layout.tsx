import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SATRIA-PV | SHJ Solar Cell Architecture Advisor",
  description:
    "Prescriptive ML and physics triangulation framework for Silicon Heterojunction solar cell optimization in tropical Indonesia climates.",
  keywords: ["solar cell", "SHJ", "photovoltaics", "machine learning", "Indonesia", "SATRIA-PV"],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
