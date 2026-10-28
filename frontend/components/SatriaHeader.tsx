"use client";

import React, { useState } from "react";
import {
  Sun,
  HelpCircle,
  RotateCcw,
  ExternalLink,
  ShieldCheck,
  Layers,
  Award,
} from "lucide-react";

interface SatriaHeaderProps {
  onReset?: () => void;
  backendOnline: boolean;
}

export function SatriaHeader({
  onReset,
  backendOnline,
}: SatriaHeaderProps) {
  const [showMethodology, setShowMethodology] = useState(false);

  return (
    <>
      <header className="w-full bg-[#0a192f] text-white border-b border-slate-700/80 px-4 sm:px-6 h-14 flex items-center justify-between z-30 select-none shadow-md">
        {/* Left: Brand Identity (SATRIA-PV Data Access Viewer) */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-sky-500 via-blue-600 to-cyan-500 flex items-center justify-center font-black text-sm tracking-tighter shadow-sm border border-sky-400/40">
              <Sun className="w-4 h-4 text-amber-300 animate-spin-slow" />
            </div>
            <div className="flex flex-col">
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-sm sm:text-base tracking-wide text-white font-mono">
                  SATRIA<span className="text-sky-400">.PV</span>
                </span>
                <span className="text-[10px] uppercase font-bold tracking-wider bg-sky-950 text-sky-300 border border-sky-500/30 px-1.5 py-0.5 rounded">
                  Data Access Viewer
                </span>
                <span className="text-[9px] uppercase font-bold bg-amber-500/20 text-amber-300 border border-amber-400/40 px-1.5 py-0.2 rounded hidden md:inline">
                  ESDM 296.K/2023
                </span>
              </div>
              <span className="text-[9.5px] text-slate-300 tracking-wider font-light hidden sm:inline">
                Site-Adaptive Tropical Resilient Intelligent Architecture for Photovoltaics
              </span>
            </div>
          </div>
        </div>

        {/* Center: Real-time Pipeline Status */}
        <div className="hidden lg:flex items-center gap-2 text-xs text-slate-300">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span>Klimatologi Terintegrasi (NASA POWER • Open-Meteo • BMKG)</span>
          <span className="text-slate-500">•</span>
          <span className="text-sky-300 font-mono text-[11px]">Hilirisasi Silika Nasional</span>
        </div>

        {/* Right: Quick Controls & Documentation */}
        <div className="flex items-center gap-2 sm:gap-3 text-xs">
          {/* Backend Status Indicator */}
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-800/80 border border-slate-700 text-[11px]">
            <span
              className={`w-2 h-2 rounded-full ${
                backendOnline ? "bg-emerald-400 shadow-xs shadow-emerald-400" : "bg-amber-400"
              }`}
            />
            <span className="text-slate-300 hidden sm:inline">
              {backendOnline ? "API Online :8000" : "Mode Standalone"}
            </span>
          </div>

          <button
            onClick={() => setShowMethodology(true)}
            className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition"
            title="Metodologi & Regulasi"
          >
            <HelpCircle className="w-3.5 h-3.5 text-sky-400" />
            <span className="hidden md:inline">Metodologi</span>
          </button>

          {onReset && (
            <button
              onClick={onReset}
              className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition"
              title="Reset Parameter & Sudut Peta"
            >
              <RotateCcw className="w-3.5 h-3.5 text-amber-400" />
              <span className="hidden sm:inline">Reset</span>
            </button>
          )}

          <a
            href="https://power.larc.nasa.gov/data-access-viewer/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-sky-600 hover:bg-sky-500 text-white font-medium transition shadow-sm"
            title="Referensi UI/UX NASA POWER DAV"
          >
            <span className="hidden sm:inline">Referensi DAV</span>
            <ExternalLink className="w-3 h-3 text-sky-200" />
          </a>
        </div>
      </header>

      {/* Methodology & Policy Modal */}
      {showMethodology && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden text-slate-800">
            <div className="bg-[#0a192f] text-white p-5 flex items-center justify-between border-b border-slate-700">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-sky-600 flex items-center justify-center text-white">
                  <Sun className="w-4 h-4 text-amber-300" />
                </div>
                <div>
                  <h3 className="text-sm font-bold">SATRIA-PV Data Access Viewer</h3>
                  <p className="text-xs text-sky-300">
                    Site-Adaptive Tropical Resilient Intelligent Architecture for Photovoltaics
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowMethodology(false)}
                className="w-7 h-7 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center font-bold"
              >
                ✕
              </button>
            </div>

            <div className="p-6 space-y-4 max-h-[75vh] overflow-y-auto text-xs leading-relaxed text-slate-600">
              <div>
                <h4 className="font-bold text-slate-900 text-sm mb-1">
                  Arsitektur Sistem SATRIA-PV
                </h4>
                <p>
                  SATRIA-PV mengadopsi pola antarmuka <strong>Data Access Viewer (DAV)</strong> untuk mempermudah insinyur dan pembuat kebijakan meneliti cuaca radiasi matahari, mengekstraksi data spasial, serta menghasilkan rekomendasi rekayasa material preskriptif sel surya <em>Silicon Heterojunction</em> (SHJ) di wilayah khatulistiwa Indonesia.
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-sky-50 border border-sky-100 space-y-1">
                <strong className="text-sky-900 font-bold block">1. Model Termofisis Faiman & Kinetika Arrhenius UVID:</strong>
                <p className="text-slate-700">
                  Suhu operasional modul Tm = Ta + GHI / (u0 + u1 * v) (u0 = 25,0, u1 = 6,8) dan kinetika degradasi fototermal k = A exp(-Ea / (kB * Tm)) [UV-B] (Ea = 0,45 eV) memodelkan disosiasi ikatan Si-H pada antarmuka pasivasi a-Si:H/c-Si.
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 space-y-1">
                <strong className="text-emerald-900 font-bold block">
                  2. Preskripsi Material Adaptif Lokasi:
                </strong>
                <p className="text-slate-700">
                  Menggantikan kontak TCO standar dengan <strong>Trilayer ITO/ZnO/ITO (70 nm)</strong> dan mengunci doping boron pada emiter p-type sebesar <strong>2,0%</strong>. Langkah ini menekan laju degradasi (PLR) dari 1,85%/thn menjadi <strong>0,69%/tahun</strong>, mempertahankan PCE &ge; 18,5%, dan menghemat konsumsi mineral kritis Indium sebesar <strong>14,3%</strong>.
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 space-y-1">
                <strong className="text-amber-900 font-bold block">
                  3. Mandat Hilirisasi Pasir Silika (Kepmen ESDM 296.K/2023):
                </strong>
                <p className="text-slate-700">
                  Mendukung peningkatan nilai tambah pasir kuarsa/silika hingga <strong>25 kali lipat</strong> menjadi silikon berderajat fotovoltaik (*solar-grade silicon*) dalam prioritas RPJMN 2025–2029 (Prioritas 5) dan capaian SDGs (7, 9, 12, 13).
                </p>
              </div>
            </div>

            <div className="bg-slate-50 px-6 py-3 border-t border-slate-200 flex justify-end">
              <button
                onClick={() => setShowMethodology(false)}
                className="px-4 py-1.5 rounded-xl bg-[#0a192f] hover:bg-slate-800 text-white text-xs font-bold transition"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
