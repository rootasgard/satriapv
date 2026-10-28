"use client";

import React from "react";
import { MoreVertical, Wind, Droplets, AlertCircle, FileText } from "lucide-react";

interface RegionalExtremesCardProps {
  maxWind?: string;
  totalRainfall?: string;
  maxModuleTemp?: string;
  onGenerateReport?: () => void;
}

export function RegionalExtremesCard({
  maxWind = "42 km/h",
  totalRainfall = "45.2 mm",
  maxModuleTemp = "68.4 °C",
  onGenerateReport,
}: RegionalExtremesCardProps) {
  return (
    <div className="geo-card flex flex-col justify-between h-full bg-white">
      <div>
        {/* Header */}
        <div className="flex items-center justify-between mb-3.5">
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-bold text-slate-900 tracking-tight">
              Regional Extremes
            </h3>
            <span className="text-[11px] font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">
              Today
            </span>
          </div>
          <button className="text-slate-400 hover:text-slate-700 transition p-1">
            <MoreVertical className="w-4 h-4" />
          </button>
        </div>

        {/* Amber Alert Callout Box */}
        <div className="p-3 rounded-2xl bg-amber-50/70 border border-amber-200/60 mb-4 flex items-start gap-2.5">
          <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <p className="text-xs text-amber-900/90 leading-relaxed font-medium">
            Extreme tropical weather detected across coastal stations. Damp Heat & UV stress may accelerate SHJ cell degradation.
          </p>
        </div>

        {/* Telemetry Metric Rows */}
        <div className="space-y-3 pt-1">
          {/* Max Module Temp (Tm Faiman) */}
          <div className="flex items-center justify-between text-xs">
            <div className="flex items-center gap-2 text-slate-500 font-semibold tracking-wider text-[11px] uppercase">
              <AlertCircle className="w-4 h-4 text-amber-500" />
              <span>Max Module Temp (Tm)</span>
            </div>
            <div className="text-amber-600 font-extrabold text-sm font-mono-numbers">
              {maxModuleTemp}
            </div>
          </div>

          {/* Max Wind Gust */}
          <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-100">
            <div className="flex items-center gap-2 text-slate-500 font-semibold tracking-wider text-[11px] uppercase">
              <Wind className="w-4 h-4 text-slate-400" />
              <span>Max Wind Gust</span>
            </div>
            <div className="text-slate-900 font-extrabold text-sm font-mono-numbers">
              {maxWind}
            </div>
          </div>

          {/* Total Rainfall */}
          <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-100">
            <div className="flex items-center gap-2 text-slate-500 font-semibold tracking-wider text-[11px] uppercase">
              <Droplets className="w-4 h-4 text-sky-500" />
              <span>Total Rainfall</span>
            </div>
            <div className="text-slate-900 font-extrabold text-sm font-mono-numbers">
              {totalRainfall}
            </div>
          </div>
        </div>
      </div>

      {/* Action Button */}
      <div className="mt-5 pt-3">
        <button
          onClick={onGenerateReport}
          className="w-full py-2.5 px-4 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200/80 text-slate-700 font-semibold text-xs tracking-tight transition active:scale-[0.98] flex items-center justify-center gap-1.5"
        >
          <FileText className="w-3.5 h-3.5 text-slate-400" />
          <span>Generate Weather Report</span>
        </button>
      </div>
    </div>
  );
}
