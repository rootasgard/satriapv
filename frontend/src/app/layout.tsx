import type { Metadata } from "next";
import "./globals.css";
import { ThemeProvider } from "@/context/ThemeContext";

const basePath = process.env.NEXT_PUBLIC_BASE_PATH || (process.env.GITHUB_ACTIONS === "true" ? "/satriapv" : "");

export const metadata: Metadata = {
  title: "SATRIA-PV | Site-Adaptive Tropical Resilient Intelligent Architecture for Photovoltaics",
  description:
    "Sistem Pendukung Keputusan Berbasis AI untuk preskripsi rekayasa material sel surya Silicon Heterojunction (SHJ) dan perumusan kebijakan hilirisasi silika nasional di Indonesia.",
  keywords: [
    "SATRIA-PV",
    "Silicon Heterojunction",
    "SHJ",
    "Hilirisasi Silika",
    "Pasir Kuarsa",
    "Kepmen ESDM No. 296K/2023",
    "Solar Cells",
    "Machine Learning",
    "Indonesia",
  ],
  icons: {
    icon: [
      { url: `${basePath}/logo.png`, type: "image/png" },
      { url: `${basePath}/favicon.ico`, sizes: "any" },
    ],
    apple: `${basePath}/logo.png`,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id" suppressHydrationWarning>
      <head>
        <meta name="theme-color" content="#070c18" />
        <link rel="icon" href={`${basePath}/logo.png`} type="image/png" />
        <link rel="apple-touch-icon" href={`${basePath}/logo.png`} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen font-sans antialiased selection:bg-amber-500 selection:text-slate-950 transition-colors duration-200">
        <ThemeProvider>
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
