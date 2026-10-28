"use client";

import React, { useState } from "react";
import {
  Globe2,
  Database,
  FileText,
  HelpCircle,
  ExternalLink,
  Code2,
  Sparkles,
  Layers,
  Award,
  RotateCcw,
  Sun,
  ShieldCheck,
} from "lucide-react";

interface NASAHeaderProps {
  onReset?: () => void;
  backendOnline: boolean;
  onOpenReport?: () => void;
}

export function NASAHeader({
  onReset,
  backendOnline,
  onOpenReport,
}: NASAHeaderProps) {
  const [showAboutModal, setShowAboutModal] = useState(false);

  return (
    <>
      <header className="w-full bg-[#0b1d3a] text-white border-b border-slate-700/80 px-4 sm:px-6 h-14 flex items-center justify-between z-30 select-none shadow-md">
        {/* Left: Brand Identity matching NASA POWER DAV */}
        <div className="flex items-center gap-3">
          {/* Logo Badge */}
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-sky-500 via-blue-600 to-indigo-700 flex items-center justify-center font-black text-sm tracking-tighter shadow-sm border border-sky-400/40">
              <Sun className="w-4 h-4 text-amber-300 animate-spin-slow" />
            </div>
            <div className="flex flex-col">
              <div className="flex items-center gap-1.5">
                <span className="font-extrabold text-sm sm:text-base tracking-wide text-white font-mono">
                  SATRIA-PV
                </span>
                <span className="text-[11px] font-semibold text-sky-300">
                  DAV
                </span>
                <span className="text-[9px] uppercase font-bold bg-amber-500/20 text-amber-300 border border-amber-400/40 px-1.5 py-0.2 rounded hidden md:inline">
                  Hilirisasi Silika ESDM
                </span>
              </div>
              <span className="text-[9.5px] text-slate-300 tracking-wider font-light hidden sm:inline">
                Data Access Viewer • Prediction & Prescriptive SHJ Architecture
              </span>
            </div>
          </div>
        </div>

        {/* Center: Community Notice */}
        <div className="hidden lg:flex items-center gap-2 text-xs text-slate-300">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span>NASA POWER & Open-Meteo Ingestion Pipeline Active</span>
          <span className="text-slate-500">•</span>
          <span className="text-sky-300 font-mono text-[11px]">Kepmen ESDM 296.K/2023</span>
        </div>

        {/* Right: Quick Actions & Documentation */}
        <div className="flex items-center gap-2 sm:gap-3 text-xs">
          {/* Backend Status */}
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-800/80 border border-slate-700 text-[11px]">
            <span
              className={`w-2 h-2 rounded-full ${
                backendOnline ? "bg-emerald-400 shadow-xs shadow-emerald-400" : "bg-amber-400"
              }`}
            />
            <span className="text-slate-300 hidden sm:inline">
              {backendOnline ? "API Online :8000" : "Standby Mode"}
            </span>
          </div>

          <button
            onClick={() => setShowAboutModal(true)}
            className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition"
            title="About SATRIA-PV DAV"
          >
            <HelpCircle className="w-3.5 h-3.5 text-sky-400" />
            <span className="hidden md:inline">Methodology</span>
          </button>

          {onReset && (
            <button
              onClick={onReset}
              className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition"
              title="Reset Parameters & Map View"
            >
              <RotateCcw className="w-3.5 h-3.5 text-amber-400" />
              <span className="hidden sm:inline">Reset</span>
            </button>
          )}

          <a
            href="https://power.larc.nasa.gov/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-sky-600 hover:bg-sky-500 text-white font-medium transition shadow-sm"
          >
            <span>NASA POWER</span>
            <ExternalLink className="w-3 h-3 text-sky-200" />
          </a>
        </div>
      </header>

      {/* About & Methodology Modal */}
      {showAboutModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden text-slate-800">
            <div className="bg-[#0b1d3a] text-white p-5 flex items-center justify-between border-b border-slate-700">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-sky-600 flex items-center justify-center text-white">
                  <Sun className="w-4 h-4 text-amber-300" />
                </div>
                <div>
                  <h3 className="text-sm font-bold">SATRIA-PV Data Access Viewer (DAV)</h3>
                  <p className="text-xs text-sky-300">
                    Site-Adaptive Tropical Resilient Intelligent Architecture for Photovoltaics
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowAboutModal(false)}
                className="w-7 h-7 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center"
              >
                ✕
              </button>
            </div>

            <div className="p-6 space-y-4 max-h-[75vh] overflow-y-auto text-xs leading-relaxed text-slate-600">
              <div>
                <h4 className="font-bold text-slate-900 text-sm mb-1">
                  Apa itu SATRIA-PV Data Access Viewer?
                </h4>
                <p>
                  SATRIA-PV DAV mengadopsi arsitektur <strong>NASA POWER Data Access Viewer (DAV)</strong> untuk pemetaan, ekstraksi data cuaca radiasi matahari, dan analisis preskriptif mitigasi degradasi sel surya <em>Silicon Heterojunction</em> (SHJ) di wilayah tropis Indonesia.
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-sky-50 border border-sky-100 space-y-1">
                <strong className="text-sky-900 font-bold block">Integrasi Multikonektor Data Cuaca:</strong>
                <ul className="list-disc list-inside space-y-0.5 text-slate-700">
                  <li><strong>NASA POWER API:</strong> Data klimatologi radiasi multi-dekade harian/bulanan.</li>
                  <li><strong>Open-Meteo Reanalysis API:</strong> Data jam-jaman GHI, UV-B, Ta, v, dan RH.</li>
                  <li><strong>BMKG AWS Data Exchange:</strong> Kalibrasi sensor stasiun darat lokal Indonesia.</li>
                </ul>
              </div>

              <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 space-y-1">
                <strong className="text-amber-900 font-bold block">
                  Mandat Hilirisasi Pasir Silika (Kepmen ESDM 296.K/2023):
                </strong>
                <p className="text-slate-700">
                  Mendukung peningkatan nilai tambah pasir kuarsa/silika hingga <strong>25 kali lipat</strong> menjadi silikon kelas fotovoltaik, menekan laju degradasi tropis dari 1,8% – 2,0%/thn menjadi <strong>≤ 1,0%/tahun</strong> via formulasi trilayer TCO ITO/ZnO/ITO 70 nm dan doping boron 2%.
                </p>
              </div>
            </div>

            <div className="bg-slate-50 px-6 py-3 border-t border-slate-200 flex justify-end">
              <button
                onClick={() => setShowAboutModal(false)}
                className="px-4 py-1.5 rounded-xl bg-[#0b1d3a] hover:bg-slate-800 text-white text-xs font-bold transition"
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

