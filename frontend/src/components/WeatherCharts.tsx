"use client";

import React, { useState } from "react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from "recharts";
import { ChartDataPoint, SpatialTemporalSummary } from "@/types";
import { Sun, Thermometer, Droplets, Activity } from "lucide-react";
import { useTheme } from "@/context/ThemeContext";

interface WeatherChartsProps {
  data?: ChartDataPoint[];
  summary?: SpatialTemporalSummary;
  locationName?: string;
  isLoading?: boolean;
}

export function WeatherCharts({
  data = [],
  summary,
  locationName = "Lokasi Pilihan",
  isLoading = false,
}: WeatherChartsProps) {
  const [activeTab, setActiveTab] = useState<"thermal" | "uv" | "humidity">("thermal");
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === "dark";

  // Empty State Handling
  if (!isLoading && (!data || data.length === 0)) {
    return (
      <div className="rounded-xl border border-slate-200/90 bg-white p-6 text-center text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
        <p className="text-sm">Tidak ada data cuaca yang tersedia untuk koordinat ini.</p>
      </div>
    );
  }

  const gridStroke = isDark ? "#1e293b" : "#e2e8f0";
  const axisStroke = isDark ? "#64748b" : "#94a3b8";
  const tooltipStyle = {
    backgroundColor: isDark ? "#0f172a" : "#ffffff",
    borderColor: isDark ? "#334155" : "#cbd5e1",
    color: isDark ? "#f8fafc" : "#0f172a",
    fontSize: "11px",
    borderRadius: "8px",
    boxShadow: "0 4px 14px rgba(0,0,0,0.12)",
  };

  return (
    <div className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-sm transition-colors duration-200 dark:border-slate-800 dark:bg-slate-900 dark:shadow-xl flex flex-col gap-4">
      {/* Header & Spatial Temporal Summary Ribbon */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4 dark:border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <div className="grid h-8 w-8 place-items-center rounded-lg border border-amber-500/30 bg-amber-500/10 text-amber-500 dark:text-amber-400">
              <Activity className="w-4 h-4" />
            </div>
            <h2 className="text-sm font-bold tracking-tight text-slate-900 dark:text-slate-100 sm:text-base">
              Profil Iklim Spasial-Temporal: {locationName}
            </h2>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Data runtun waktu meteorologi untuk preskripsi laju degradasi fototermal sel surya SHJ
          </p>
        </div>

        {/* Ringkasan Parameter Inti */}
        {summary && (
          <div className="flex flex-wrap items-center gap-3 bg-slate-50 px-3 py-2 rounded-lg border border-slate-200 text-xs dark:bg-slate-950/80 dark:border-slate-800">
            <div className="flex items-center gap-1.5">
              <Sun className="w-3.5 h-3.5 text-amber-500" />
              <span className="text-slate-500 dark:text-slate-400">UV-B:</span>
              <span className="font-mono font-semibold text-amber-600 dark:text-amber-400">
                {summary.avg_uvb_radiation} kJ/m²
              </span>
            </div>
            <div className="h-3.5 w-px bg-slate-300 dark:bg-slate-800" />
            <div className="flex items-center gap-1.5">
              <Thermometer className="w-3.5 h-3.5 text-rose-500" />
              <span className="text-slate-500 dark:text-slate-400">Tm Rata-rata:</span>
              <span className="font-mono font-semibold text-rose-600 dark:text-rose-400">
                {summary.avg_module_temp} °C
              </span>
            </div>
            <div className="h-3.5 w-px bg-slate-300 dark:bg-slate-800" />
            <div className="flex items-center gap-1.5">
              <Droplets className="w-3.5 h-3.5 text-sky-500" />
              <span className="text-slate-500 dark:text-slate-400">RH:</span>
              <span className="font-mono font-semibold text-sky-600 dark:text-sky-400">
                {summary.avg_humidity} %
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Selector Mode Tab */}
      <div className="flex flex-wrap items-center gap-1.5 border-b border-slate-200 pb-2.5 text-xs dark:border-slate-800/80">
        <button
          onClick={() => setActiveTab("thermal")}
          className={`px-3 py-1.5 rounded-lg font-semibold transition-all active:scale-95 focus:outline-none focus:ring-2 focus:ring-amber-500 ${
            activeTab === "thermal"
              ? "bg-amber-500/15 text-amber-700 border border-amber-500/40 dark:bg-amber-500/20 dark:text-amber-300"
              : "text-slate-600 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-slate-200 dark:hover:bg-slate-800"
          }`}
        >
          Temperatur Modul Faiman vs Ambien
        </button>
        <button
          onClick={() => setActiveTab("uv")}
          className={`px-3 py-1.5 rounded-lg font-semibold transition-all active:scale-95 focus:outline-none focus:ring-2 focus:ring-amber-500 ${
            activeTab === "uv"
              ? "bg-sky-500/15 text-sky-700 border border-sky-500/40 dark:bg-sky-500/20 dark:text-sky-300"
              : "text-slate-600 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-slate-200 dark:hover:bg-slate-800"
          }`}
        >
          Radiasi UV-B & Iradiansi Global (GHI)
        </button>
        <button
          onClick={() => setActiveTab("humidity")}
          className={`px-3 py-1.5 rounded-lg font-semibold transition-all active:scale-95 focus:outline-none focus:ring-2 focus:ring-amber-500 ${
            activeTab === "humidity"
              ? "bg-emerald-500/15 text-emerald-700 border border-emerald-500/40 dark:bg-emerald-500/20 dark:text-emerald-300"
              : "text-slate-600 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-slate-200 dark:hover:bg-slate-800"
          }`}
        >
          Kelembapan Relatif & Kinetika Arrhenius
        </button>
      </div>

      {/* Kontainer Grafik Interaktif Recharts */}
      <div className="h-[290px] w-full pt-1">
        <ResponsiveContainer width="100%" height="100%">
          {activeTab === "thermal" ? (
            <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorTm" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#f59e0b" stopOpacity={0.0} />
                </linearGradient>
                <linearGradient id="colorTa" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0284c7" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#0284c7" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
              <XAxis dataKey="timestamp" stroke={axisStroke} tick={{ fontSize: 10 }} />
              <YAxis stroke={axisStroke} tick={{ fontSize: 10 }} unit="°C" domain={['dataMin - 5', 'dataMax + 5']} />
              <Tooltip contentStyle={tooltipStyle} />
              <Legend wrapperStyle={{ fontSize: "11px", paddingTop: "8px" }} />
              <Area type="monotone" dataKey="Tm_Faiman" name="Tm Faiman (°C)" stroke="#f59e0b" strokeWidth={2} fillOpacity={1} fill="url(#colorTm)" />
              <Area type="monotone" dataKey="Ta" name="Ta Ambien (°C)" stroke="#0284c7" strokeWidth={1.5} fillOpacity={1} fill="url(#colorTa)" />
            </AreaChart>
          ) : activeTab === "uv" ? (
            <LineChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
              <XAxis dataKey="timestamp" stroke={axisStroke} tick={{ fontSize: 10 }} />
              <YAxis yAxisId="left" stroke="#0284c7" tick={{ fontSize: 10 }} unit=" W/m²" />
              <YAxis yAxisId="right" orientation="right" stroke="#d97706" tick={{ fontSize: 10 }} unit=" W/m²" />
              <Tooltip contentStyle={tooltipStyle} />
              <Legend wrapperStyle={{ fontSize: "11px", paddingTop: "8px" }} />
              <Line yAxisId="left" type="monotone" dataKey="UV_B" name="UV-B (W/m²)" stroke="#0284c7" strokeWidth={2} dot={false} />
              <Line yAxisId="right" type="monotone" dataKey="GHI" name="GHI (W/m²)" stroke="#d97706" strokeWidth={1.5} dot={false} />
            </LineChart>
          ) : (
            <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorRH" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#059669" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#059669" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
              <XAxis dataKey="timestamp" stroke={axisStroke} tick={{ fontSize: 10 }} />
              <YAxis stroke={axisStroke} tick={{ fontSize: 10 }} unit="%" domain={[20, 100]} />
              <Tooltip contentStyle={tooltipStyle} />
              <Legend wrapperStyle={{ fontSize: "11px", paddingTop: "8px" }} />
              <Area type="monotone" dataKey="RH" name="Kelembapan Relatif (%)" stroke="#059669" strokeWidth={2} fillOpacity={1} fill="url(#colorRH)" />
            </AreaChart>
          )}
        </ResponsiveContainer>
      </div>
    </div>
  );
}
