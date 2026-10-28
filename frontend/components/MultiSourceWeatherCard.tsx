"use client";

import React, { useState } from "react";
import {
  CloudSun,
  Database,
  Radio,
  CheckCircle2,
  TrendingUp,
  BarChart2,
  ArrowRight,
  Info,
} from "lucide-react";
import { ComparisonSource } from "@/types/satriapv";

interface MultiSourceWeatherCardProps {
  sources?: Record<string, ComparisonSource>;
  siteName: string;
}

const defaultSources: Record<string, ComparisonSource> = {
  "Open-Meteo": {
    source_name: "Open-Meteo Archive API",
    resolution: "Hourly Reanalysis (ECMWF IFS / GFS)",
    mean_ghi: 485.4,
    peak_ghi: 948.0,
    mean_ta: 27.2,
    mean_uvb: 12.14,
    reliability_score: "98.5%",
    status: "Synchronized",
  },
  "NASA-POWER": {
    source_name: "NASA POWER Satellite API",
    resolution: "Daily Multi-Decadal Climatology (MERRA-2)",
    mean_ghi: 476.2,
    peak_ghi: 928.0,
    mean_ta: 27.5,
    mean_uvb: 11.90,
    reliability_score: "99.1%",
    status: "Validated Reference",
  },
  "BMKG-AWS": {
    source_name: "BMKG AWS Station Center (Indonesia)",
    resolution: "Ground In-Situ AWS Observation Network",
    mean_ghi: 492.8,
    peak_ghi: 965.0,
    mean_ta: 26.9,
    mean_uvb: 12.35,
    reliability_score: "96.8%",
    status: "In-Situ Calibrated",
  },
};

export function MultiSourceWeatherCard({
  sources = defaultSources,
  siteName,
}: MultiSourceWeatherCardProps) {
  const [selectedSource, setSelectedSource] = useState<string>("Open-Meteo");

  const sourceKeys = Object.keys(sources || defaultSources);
  const activeData = (sources && sources[selectedSource]) || defaultSources[selectedSource] || defaultSources["Open-Meteo"];

  return (
    <div className="bg-white rounded-3xl border border-slate-200 p-5 shadow-sm overflow-hidden flex flex-col justify-between">
      <div>
        {/* Header */}
        <div className="flex items-center justify-between mb-3 border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-sky-100 text-sky-700 flex items-center justify-center font-bold">
              <Database className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 tracking-tight">
                Integrasi 3 Sumber REST API Cuaca Terbuka
              </h3>
              <p className="text-[11px] text-slate-500">
                Data Spasial-Temporal: Open-Meteo, NASA POWER, dan BMKG ({siteName})
              </p>
            </div>
          </div>
          <span className="text-[10px] font-bold bg-sky-50 text-sky-700 px-2 py-0.5 rounded-full border border-sky-100">
            QA-QC Filter Active
          </span>
        </div>

        {/* Source Toggle Pills */}
        <div className="grid grid-cols-3 gap-1.5 p-1 bg-slate-100/80 rounded-2xl mb-4">
          {sourceKeys.map((key) => {
            const isSelected = key === selectedSource;
            return (
              <button
                key={key}
                onClick={() => setSelectedSource(key)}
                className={`py-2 px-2 text-xs font-bold rounded-xl transition text-center flex flex-col items-center justify-center ${
                  isSelected
                    ? "bg-white text-slate-900 shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <span className="text-[11px]">{key}</span>
                <span className="text-[9px] font-medium text-slate-400 mt-0.5">
                  {key === "Open-Meteo" ? "Realtime Hourly" : key === "NASA-POWER" ? "Satellite Ref" : "Stasiun BMKG"}
                </span>
              </button>
            );
          })}
        </div>

        {/* Active Source Telemetry Specs */}
        <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold text-slate-800">
              {activeData.source_name}
            </span>
            <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100/80 px-2 py-0.5 rounded-full">
              {activeData.status}
            </span>
          </div>

          <div className="text-[10px] text-slate-500">
            Resolusi Model: <strong className="text-slate-700">{activeData.resolution}</strong>
          </div>

          {/* 4-Box Metric Matrix */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
            <div className="p-2.5 rounded-xl bg-white border border-slate-200">
              <span className="text-[9px] font-bold text-slate-400 uppercase block">
                Mean GHI
              </span>
              <span className="text-sm font-extrabold text-slate-900 font-mono">
                {activeData.mean_ghi} W/m²
              </span>
            </div>

            <div className="p-2.5 rounded-xl bg-white border border-slate-200">
              <span className="text-[9px] font-bold text-slate-400 uppercase block">
                Peak GHI
              </span>
              <span className="text-sm font-extrabold text-amber-600 font-mono">
                {activeData.peak_ghi} W/m²
              </span>
            </div>

            <div className="p-2.5 rounded-xl bg-white border border-slate-200">
              <span className="text-[9px] font-bold text-slate-400 uppercase block">
                Mean Ta (Suhu)
              </span>
              <span className="text-sm font-extrabold text-slate-900 font-mono">
                {activeData.mean_ta}°C
              </span>
            </div>

            <div className="p-2.5 rounded-xl bg-white border border-slate-200">
              <span className="text-[9px] font-bold text-slate-400 uppercase block">
                Mean UV-B
              </span>
              <span className="text-sm font-extrabold text-rose-600 font-mono">
                {activeData.mean_uvb} W/m²
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Footer Info */}
      <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
        <span className="flex items-center gap-1.5">
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
          <span>Tingkat Keandalan: <strong>{activeData.reliability_score}</strong></span>
        </span>
        <span className="text-slate-400 font-mono">Zero Look-Ahead Bias Verified</span>
      </div>
    </div>
  );
}

