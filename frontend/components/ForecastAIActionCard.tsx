"use client";

import React from "react";
import { MoreVertical, Sun, CloudRain, CloudSun, Sparkles, Loader2 } from "lucide-react";

interface ForecastAIActionCardProps {
  onAnalyze: () => void;
  loading: boolean;
}

const forecastDays = [
  { day: "13", icon: CloudRain, temp: "22°" },
  { day: "14", icon: CloudSun, temp: "25°" },
  { day: "15", icon: CloudRain, temp: "23°" },
  { day: "16", icon: CloudSun, temp: "23°" },
  { day: "17", icon: CloudRain, temp: "21°" },
  { day: "18", icon: Sun, temp: "24°" },
  { day: "Today", icon: CloudRain, temp: "25°", isToday: true },
];

export function ForecastAIActionCard({ onAnalyze, loading }: ForecastAIActionCardProps) {
  return (
    <div className="geo-card bg-white flex flex-col justify-between">
      <div>
        {/* Header */}
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-bold text-slate-900 tracking-tight">
              7-Day Forecast
            </h3>
            <span className="text-[11px] font-semibold text-slate-500 font-mono-numbers">
              May 2026
            </span>
          </div>
          <button className="text-slate-400 hover:text-slate-700 transition p-1">
            <MoreVertical className="w-4 h-4" />
          </button>
        </div>

        {/* Subtitle */}
        <p className="text-xs text-slate-500 leading-relaxed mb-4">
          Stay informed with our detailed 7-day forecast, updated hourly for solar cell resilience.
        </p>

        {/* 7-Day Horizontal Weather Strip */}
        <div className="grid grid-cols-7 gap-1 py-2 text-center items-center">
          {forecastDays.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={idx}
                className={`flex flex-col items-center gap-1.5 p-1 rounded-xl transition ${
                  item.isToday ? "bg-sky-50/70 border border-sky-100" : ""
                }`}
              >
                <span className={`text-[10px] font-bold ${item.isToday ? "text-sky-700" : "text-slate-500"}`}>
                  {item.day}
                </span>
                <Icon
                  className={`w-4 h-4 ${
                    item.icon === Sun
                      ? "text-amber-500"
                      : item.icon === CloudSun
                      ? "text-sky-400"
                      : "text-sky-500"
                  }`}
                />
                <span className="text-xs font-bold text-slate-800 font-mono-numbers">
                  {item.temp}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Primary Action Button: "Analyze with AI" */}
      <div className="mt-4 pt-1">
        <button
          onClick={onAnalyze}
          disabled={loading}
          className="w-full py-2.5 px-4 rounded-xl bg-slate-100 hover:bg-sky-50 hover:border-sky-200 border border-slate-200/80 text-slate-800 hover:text-sky-700 font-bold text-xs tracking-wide transition shadow-sm active:scale-[0.98] flex items-center justify-center gap-2 group disabled:opacity-60"
        >
          {loading ? (
            <>
              <Loader2 className="w-3.5 h-3.5 text-sky-600 animate-spin" />
              <span>Running Physics & ML Simulation...</span>
            </>
          ) : (
            <>
              <Sparkles className="w-3.5 h-3.5 text-sky-600 group-hover:scale-110 transition" />
              <span>Analyze with AI</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
