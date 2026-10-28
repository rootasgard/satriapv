"use client";

import React, { useState } from "react";
import {
  Award,
  TrendingUp,
  FileText,
  ShieldCheck,
  CheckCircle2,
  DollarSign,
  Globe2,
  Factory,
} from "lucide-react";
import { NationalPolicyAlignment } from "@/types/satriapv";

interface HilirisasiPolicyCardProps {
  siteName: string;
  policy?: NationalPolicyAlignment;
  indiumSavings?: number;
  unmitigatedPlr?: number;
  mitigatedPlr?: number;
}

export function HilirisasiPolicyCard({
  siteName,
  policy,
  indiumSavings = 14.3,
  unmitigatedPlr = 1.85,
  mitigatedPlr = 0.69,
}: HilirisasiPolicyCardProps) {
  const [activeTab, setActiveTab] = useState<"mandate" | "sdgs">("mandate");

  return (
    <div className="bg-white rounded-3xl border border-slate-200 p-5 shadow-sm overflow-hidden flex flex-col justify-between">
      <div>
        {/* Header */}
        <div className="flex items-center justify-between mb-3 border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center font-bold">
              <Award className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-slate-900 tracking-tight">
                  Validasi Dampak Kebijakan Hilirisasi Silika Nasional
                </h3>
                <span className="text-[10px] font-extrabold bg-amber-100 text-amber-900 px-2 py-0.5 rounded-full border border-amber-200">
                  Nilai Tambah 25x
                </span>
              </div>
              <p className="text-[11px] text-slate-500">
                Kepmen ESDM 296.K/2023 • RPJMN 2025–2029 (Prioritas 5) • Lokasi: {siteName}
              </p>
            </div>
          </div>
        </div>

        {/* Tab Selection */}
        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl mb-3 text-xs">
          <button
            onClick={() => setActiveTab("mandate")}
            className={`flex-1 py-1.5 rounded-lg font-bold transition ${
              activeTab === "mandate"
                ? "bg-white text-slate-900 shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Mandat Regulasi & Nilai Tambah
          </button>
          <button
            onClick={() => setActiveTab("sdgs")}
            className={`flex-1 py-1.5 rounded-lg font-bold transition ${
              activeTab === "sdgs"
                ? "bg-white text-slate-900 shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Pencapaian Target SDGs (7, 9, 12, 13)
          </button>
        </div>

        {/* Tab 1: Mandat Regulasi & Nilai Tambah */}
        {activeTab === "mandate" && (
          <div className="space-y-2.5 text-xs">
            {/* Regulation Card */}
            <div className="p-3 rounded-2xl bg-amber-50/60 border border-amber-200/70 space-y-1">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-amber-700" />
                <span className="font-extrabold text-amber-900 text-[11px]">
                  Kepmen ESDM No. 296.K/MB.01/MEM/B/2023
                </span>
              </div>
              <p className="text-[11px] text-amber-950/80 leading-relaxed">
                Pasir kuarsa/silika ditetapkan sebagai <strong>mineral kritis strategis nasional</strong>. Total sumber daya 2,1 miliar ton dengan cadangan terbukti 332 juta ton diprioritaskan untuk rantai pasok energi bersih domestik.
              </p>
            </div>

            {/* 3 Metric Badges */}
            <div className="grid grid-cols-3 gap-2">
              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                <span className="text-[9px] font-bold text-slate-400 uppercase block">
                  Lonjakan Nilai
                </span>
                <span className="text-base font-extrabold text-slate-900 font-mono">
                  25x Lipat
                </span>
                <span className="text-[9px] text-slate-500 block">
                  Pasir mentah ke SHJ
                </span>
              </div>

              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                <span className="text-[9px] font-bold text-slate-400 uppercase block">
                  Penghematan Indium
                </span>
                <span className="text-base font-extrabold text-emerald-700 font-mono">
                  {indiumSavings}%
                </span>
                <span className="text-[9px] text-slate-500 block">
                  10 nm ZnO buffer
                </span>
              </div>

              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                <span className="text-[9px] font-bold text-slate-400 uppercase block">
                  Penekanan PLR
                </span>
                <span className="text-base font-extrabold text-sky-700 font-mono">
                  -{((unmitigatedPlr - mitigatedPlr) / unmitigatedPlr * 100).toFixed(0)}%
                </span>
                <span className="text-[9px] text-slate-500 block">
                  Laju degradasi tahunan
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: SDGs Grid */}
        {activeTab === "sdgs" && (
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="p-2.5 rounded-xl bg-sky-50 border border-sky-100">
              <div className="font-extrabold text-sky-800 text-[11px] mb-0.5">
                SDG 7: Energi Bersih
              </div>
              <p className="text-[10px] text-slate-600 leading-tight">
                Efisiensi konversi daya stabil pada PCE 18,5% di bawah radiasi tropis Indonesia.
              </p>
            </div>

            <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-100">
              <div className="font-extrabold text-amber-800 text-[11px] mb-0.5">
                SDG 9: Inovasi Industri
              </div>
              <p className="text-[10px] text-slate-600 leading-tight">
                Machine Learning preskriptif mempercepat adopsi manufaktur fotovoltaik silika dalam negeri.
              </p>
            </div>

            <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-100">
              <div className="font-extrabold text-emerald-800 text-[11px] mb-0.5">
                SDG 12: Konsumsi Bertanggung Jawab
              </div>
              <p className="text-[10px] text-slate-600 leading-tight">
                Mengurangi pemakaian mineral langka Indium sebesar 14,3% tanpa mereduksi konduktivitas.
              </p>
            </div>

            <div className="p-2.5 rounded-xl bg-teal-50 border border-teal-100">
              <div className="font-extrabold text-teal-800 text-[11px] mb-0.5">
                SDG 13: Aksi Iklim
              </div>
              <p className="text-[10px] text-slate-600 leading-tight">
                Infrastruktur sel surya tahan stresor tropis (climate-resilient) akselerasi target Net Zero.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Footer Info */}
      <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
        <span className="flex items-center gap-1.5 text-amber-800 font-semibold">
          <Factory className="w-3.5 h-3.5" />
          <span>Prioritas Nasional 5 • RPJMN 2025–2029</span>
        </span>
        <span className="text-slate-400">Visi Indonesia Emas 2045</span>
      </div>
    </div>
  );
}

