import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SATRIA-PV | AI Decision Support System untuk Sel Surya SHJ & Hilirisasi Silika",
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
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id" className="dark">
      <head>
        <meta name="theme-color" content="#090d16" />
      </head>
      <body className="bg-[#090d16] text-slate-100 min-h-screen antialiased selection:bg-amber-500 selection:text-slate-950">
        {children}
      </body>
    </html>
  );
}

