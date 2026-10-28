"use client";

import React from "react";
import {
  TrendingDown,
  Layers,
  Award,
  ShieldCheck,
  AlertTriangle,
  Zap,
  ArrowDownRight,
  Sparkles,
} from "lucide-react";
import { AnalysisResult } from "@/types/satriapv";

interface ExecutiveKPIRibbonProps {
  siteName: string;
  result: AnalysisResult | null;
  onOpenDetails?: () => void;
}

export function ExecutiveKPIRibbon({
  siteName,
  result,
  onOpenDetails,
}: ExecutiveKPIRibbonProps) {
  const prescription = result?.prescription;
  const arch = prescription?.prescribed_material_architecture;
  const unmitigated = prescription?.unmitigated_predictions;
  const mitigated = prescription?.mitigated_target_performance;

  const baselinePlr = unmitigated?.predicted_annual_plr_percent ?? 1.85;
  const targetPlr = mitigated?.target_mitigated_plr_percent ?? 0.69;
  const reductionPct = Math.round(((baselinePlr - targetPlr) / baselinePlr) * 100);
  const indiumSaving = arch?.indium_consumption_savings_percent ?? 14.28;
  const stabilizedPce = mitigated?.target_stabilized_pce_percent ?? 18.52;
  const tcoStack = arch?.tco_stack_type ?? "Trilayer ITO/ZnO/ITO (70 nm)";
  const boronDoping = arch?.p_type_emitter_boron_doping_percent ?? 2.0;

  return (
    <div className="w-full bg-white border-b border-slate-200/80 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        {/* Banner context */}
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3 pb-2.5 border-b border-slate-100 text-xs">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 font-extrabold text-[10px] tracking-wider uppercase bg-sky-100 text-sky-800 px-2 py-0.5 rounded-md border border-sky-200">
              <Zap className="w-3 h-3 text-sky-600" />
              Preskripsi Terintegrasi
            </span>
            <span className="text-slate-600 font-medium">
              Stasiun <strong>{siteName}</strong>: Multi-stresor Faiman & Kinetika Arrhenius UVID terpantau aktif.
            </span>
          </div>

          <div className="flex items-center gap-3 text-slate-500 text-[11px]">
            <span>Wafer Silikon SHJ: <strong>n-type c-Si 150 µm</strong></span>
            <span>•</span>
            <span>PCE Awal: <strong>22.4%</strong></span>
            <span>•</span>
            <button
              onClick={onOpenDetails}
              className="text-sky-600 hover:text-sky-800 font-bold hover:underline transition"
            >
              Lihat Rincian Fisis →
            </button>
          </div>
        </div>

        {/* 4 Core Scientific KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {/* KPI 1: Baseline PLR */}
          <div className="p-3.5 rounded-2xl bg-slate-50/80 border border-slate-200/90 flex flex-col justify-between hover:border-slate-300 transition">
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wide">
                1. Degradasi Baseline Tropis
              </span>
              <AlertTriangle className="w-4 h-4 text-amber-500" />
            </div>
            <div className="flex items-baseline gap-2 my-1">
              <span className="text-2xl font-extrabold text-slate-900 font-mono-numbers">
                {baselinePlr.toFixed(2)}%
              </span>
              <span className="text-xs font-semibold text-slate-500">/ tahun</span>
            </div>
            <div className="text-[11px] text-slate-500 flex items-center justify-between pt-1 border-t border-slate-200/60">
              <span>Tanpa Mitigasi Fisis</span>
              <span className="font-semibold text-amber-700 bg-amber-50 px-1.5 py-0.2 rounded">
                Stres Tropis Tinggi
              </span>
            </div>
          </div>

          {/* KPI 2: Target Mitigated PLR */}
          <div className="p-3.5 rounded-2xl bg-emerald-50/50 border border-emerald-200/80 flex flex-col justify-between hover:border-emerald-300 transition">
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="text-[11px] font-bold text-emerald-800 uppercase tracking-wide">
                2. Target Termitigasi SATRIA
              </span>
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
            </div>
            <div className="flex items-baseline gap-2 my-1">
              <span className="text-2xl font-extrabold text-emerald-700 font-mono-numbers">
                {targetPlr.toFixed(2)}%
              </span>
              <span className="text-xs font-semibold text-emerald-600">/ tahun</span>
              <span className="ml-auto text-[11px] font-extrabold text-emerald-700 bg-emerald-100 px-1.5 py-0.5 rounded-md flex items-center">
                <ArrowDownRight className="w-3 h-3 mr-0.5" />
                {reductionPct}%
              </span>
            </div>
            <div className="text-[11px] text-emerald-900/80 flex items-center justify-between pt-1 border-t border-emerald-200/60 font-medium">
              <span>Target Stabilisasi PCE</span>
              <strong className="font-mono text-emerald-800">≥ {stabilizedPce.toFixed(1)}%</strong>
            </div>
          </div>

          {/* KPI 3: Prescribed Architecture */}
          <div className="p-3.5 rounded-2xl bg-sky-50/50 border border-sky-200/80 flex flex-col justify-between hover:border-sky-300 transition">
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="text-[11px] font-bold text-sky-800 uppercase tracking-wide">
                3. Arsitektur TCO Preskriptif
              </span>
              <Layers className="w-4 h-4 text-sky-600" />
            </div>
            <div className="my-1">
              <div className="text-sm font-extrabold text-slate-900 leading-snug truncate" title={tcoStack}>
                {tcoStack}
              </div>
              <div className="text-[11px] font-semibold text-sky-700 mt-0.5">
                Doping Boron Emiter: {boronDoping.toFixed(1)}%
              </div>
            </div>
            <div className="text-[11px] text-slate-600 flex items-center justify-between pt-1 border-t border-sky-200/60">
              <span>Buffer Sputtering</span>
              <span className="font-bold text-sky-800">10 nm ZnO</span>
            </div>
          </div>

          {/* KPI 4: Hilirisasi & Critical Minerals */}
          <div className="p-3.5 rounded-2xl bg-amber-50/50 border border-amber-200/80 flex flex-col justify-between hover:border-amber-300 transition">
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="text-[11px] font-bold text-amber-800 uppercase tracking-wide">
                4. Hilirisasi Pasir Silika
              </span>
              <Award className="w-4 h-4 text-amber-600" />
            </div>
            <div className="flex items-baseline gap-2 my-1">
              <span className="text-2xl font-extrabold text-amber-900 font-mono-numbers">
                25x Lipat
              </span>
              <span className="text-[10px] font-bold text-amber-700 bg-amber-100 px-1.5 py-0.5 rounded">
                Nilai Tambah
              </span>
            </div>
            <div className="text-[11px] text-amber-950/80 flex items-center justify-between pt-1 border-t border-amber-200/60 font-medium">
              <span>Penghematan Indium</span>
              <strong className="font-mono text-emerald-700">{indiumSaving.toFixed(1)}%</strong>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

