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
import { Sun, Thermometer, Droplets, Activity, Layers } from "lucide-react";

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

  // Empty State Handling
  if (!isLoading && (!data || data.length === 0)) {
    return (
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 text-center text-slate-400">
        <p className="text-sm">Tidak ada data cuaca yang tersedia untuk koordinat ini.</p>
      </div>
    );
  }

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl flex flex-col gap-4">
      {/* Header & Spatial Temporal Summary Ribbon */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <Activity className="w-5 h-5 text-amber-400" />
            <h2 className="text-base font-semibold text-slate-100">
              Profil Iklim Spasial-Temporal: {locationName}
            </h2>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Data runtun waktu resolusi meteorologi untuk input simulasi degradasi sel surya SHJ
          </p>
        </div>

        {/* Ringkasan Parameter Inti */}
        {summary && (
          <div className="flex items-center gap-3 bg-slate-950/80 px-3 py-2 rounded-lg border border-slate-800 text-xs">
            <div className="flex items-center gap-1.5">
              <Sun className="w-4 h-4 text-purple-400" />
              <span className="text-slate-400">UV-B:</span>
              <span className="font-mono font-semibold text-purple-300">
                {summary.avg_uvb_radiation} kJ/m²
              </span>
            </div>
            <div className="h-3.5 w-px bg-slate-800" />
            <div className="flex items-center gap-1.5">
              <Thermometer className="w-4 h-4 text-amber-400" />
              <span className="text-slate-400">Tm Rata-rata:</span>
              <span className="font-mono font-semibold text-amber-300">
                {summary.avg_module_temp} °C
              </span>
            </div>
            <div className="h-3.5 w-px bg-slate-800" />
            <div className="flex items-center gap-1.5">
              <Droplets className="w-4 h-4 text-cyan-400" />
              <span className="text-slate-400">RH:</span>
              <span className="font-mono font-semibold text-cyan-300">
                {summary.avg_humidity} %
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Selector Mode Tab */}
      <div className="flex items-center gap-2 border-b border-slate-800/80 pb-2 text-xs">
        <button
          onClick={() => setActiveTab("thermal")}
          className={`px-3 py-1.5 rounded-md font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-amber-400 ${
            activeTab === "thermal"
              ? "bg-amber-500/20 text-amber-300 border border-amber-500/40"
              : "text-slate-400 hover:text-slate-200 hover:bg-slate-800"
          }`}
        >
          Temperatur Modul Faiman vs Ambien
        </button>
        <button
          onClick={() => setActiveTab("uv")}
          className={`px-3 py-1.5 rounded-md font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-amber-400 ${
            activeTab === "uv"
              ? "bg-purple-500/20 text-purple-300 border border-purple-500/40"
              : "text-slate-400 hover:text-slate-200 hover:bg-slate-800"
          }`}
        >
          Radiasi UV-B & Iradiansi Global (GHI)
        </button>
        <button
          onClick={() => setActiveTab("humidity")}
          className={`px-3 py-1.5 rounded-md font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-amber-400 ${
            activeTab === "humidity"
              ? "bg-cyan-500/20 text-cyan-300 border border-cyan-500/40"
              : "text-slate-400 hover:text-slate-200 hover:bg-slate-800"
          }`}
        >
          Kelembapan Relatif & Laju Degradasi (k)
        </button>
      </div>

      {/* Kontainer Grafik Interaktif Recharts */}
      <div className="h-[280px] w-full pt-2">
        <ResponsiveContainer width="100%" height="100%">
          {activeTab === "thermal" ? (
            <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorTm" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="#f59e0b" stopOpacity={0.0} />
                </linearGradient>
                <linearGradient id="colorTa" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#38bdf8" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#38bdf8" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="timestamp" stroke="#64748b" tick={{ fontSize: 10 }} />
              <YAxis stroke="#64748b" tick={{ fontSize: 10 }} unit="°C" domain={['dataMin - 5', 'dataMax + 5']} />
              <Tooltip contentStyle={{ backgroundColor: "#0f172a", borderColor: "#334155", fontSize: "12px", borderRadius: "8px" }} />
              <Legend wrapperStyle={{ fontSize: "11px", paddingTop: "8px" }} />
              <Area type="monotone" dataKey="Tm_Faiman" name="Tm Faiman (°C)" stroke="#f59e0b" strokeWidth={2} fillOpacity={1} fill="url(#colorTm)" />
              <Area type="monotone" dataKey="Ta" name="Ta Ambien (°C)" stroke="#38bdf8" strokeWidth={1.5} fillOpacity={1} fill="url(#colorTa)" />
            </AreaChart>
          ) : activeTab === "uv" ? (
            <LineChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="timestamp" stroke="#64748b" tick={{ fontSize: 10 }} />
              <YAxis yAxisId="left" stroke="#c084fc" tick={{ fontSize: 10 }} unit=" W/m²" />
              <YAxis yAxisId="right" orientation="right" stroke="#eab308" tick={{ fontSize: 10 }} unit=" W/m²" />
              <Tooltip contentStyle={{ backgroundColor: "#0f172a", borderColor: "#334155", fontSize: "12px", borderRadius: "8px" }} />
              <Legend wrapperStyle={{ fontSize: "11px", paddingTop: "8px" }} />
              <Line yAxisId="left" type="monotone" dataKey="UV_B" name="UV-B (W/m²)" stroke="#c084fc" strokeWidth={2} dot={false} />
              <Line yAxisId="right" type="monotone" dataKey="GHI" name="GHI (W/m²)" stroke="#eab308" strokeWidth={1.5} dot={false} />
            </LineChart>
          ) : (
            <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorRH" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#06b6d4" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="timestamp" stroke="#64748b" tick={{ fontSize: 10 }} />
              <YAxis stroke="#64748b" tick={{ fontSize: 10 }} unit="%" domain={[20, 100]} />
              <Tooltip contentStyle={{ backgroundColor: "#0f172a", borderColor: "#334155", fontSize: "12px", borderRadius: "8px" }} />
              <Legend wrapperStyle={{ fontSize: "11px", paddingTop: "8px" }} />
              <Area type="monotone" dataKey="RH" name="Kelembapan Relatif (%)" stroke="#06b6d4" strokeWidth={2} fillOpacity={1} fill="url(#colorRH)" />
            </AreaChart>
          )}
        </ResponsiveContainer>
      </div>
    </div>
  );
}

