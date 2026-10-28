"use client";

import React from "react";
import { CloudRain, MoreVertical, ArrowRight, Droplets, Wind, Gauge } from "lucide-react";

interface DetailOverviewCardProps {
  localTime?: string;
  temperature?: number;
  condition?: string;
  humidity?: string;
  windSpeed?: string;
  moduleTemp?: string;
  uvB?: string;
  onViewDetails?: () => void;
}

export function DetailOverviewCard({
  localTime = "14:45 WIB",
  temperature = 28,
  condition = "Tropical Sunny",
  humidity = "82%",
  windSpeed = "2.4 m/s",
  moduleTemp = "56.8 °C",
  uvB = "14.2 W/m²",
  onViewDetails,
}: DetailOverviewCardProps) {
  return (
    <div className="geo-card bg-white flex flex-col justify-between">
      <div>
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-bold text-slate-900 tracking-tight">
            Detail Overview
          </h3>
          <span className="text-[11px] font-semibold text-slate-500 font-mono-numbers">
            Local Time: {localTime}
          </span>
        </div>

        {/* Hero Climate Row */}
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-3.5">
            {/* Weather Icon */}
            <div className="w-12 h-12 rounded-2xl bg-sky-50 flex items-center justify-center text-sky-500 shadow-sm border border-sky-100">
              <CloudRain className="w-7 h-7" />
            </div>

            {/* Temperature & Condition */}
            <div className="flex items-baseline gap-2">
              <span className="text-4xl font-extrabold text-slate-900 tracking-tight font-mono-numbers">
                {temperature}
              </span>
              <span className="text-lg font-bold text-slate-400">°C</span>
            </div>

            <div className="flex flex-col ml-1">
              <span className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                Current Weather
              </span>
              <span className="text-sm font-bold text-slate-800">
                {condition}
              </span>
            </div>
          </div>

          <button className="text-slate-400 hover:text-slate-700 transition p-1">
            <MoreVertical className="w-4 h-4" />
          </button>
        </div>

        {/* Short Description */}
        <p className="text-xs text-slate-500 leading-relaxed mb-4">
          Receive hourly weather and temperature updates. Check the latest news and status details for more information.
        </p>

        {/* 4-Column Mini Telemetry */}
        <div className="grid grid-cols-4 gap-2 py-3 border-t border-slate-100 text-left">
          <div>
            <div className="text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">
              Tm Faiman
            </div>
            <div className="text-xs font-bold text-amber-600 font-mono-numbers">
              {moduleTemp}
            </div>
          </div>
          <div>
            <div className="text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">
              UV-B Dose
            </div>
            <div className="text-xs font-bold text-rose-600 font-mono-numbers">
              {uvB}
            </div>
          </div>
          <div>
            <div className="text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">
              Humidity (RH)
            </div>
            <div className="text-xs font-bold text-slate-800 font-mono-numbers">
              {humidity}
            </div>
          </div>
          <div>
            <div className="text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">
              Wind (v)
            </div>
            <div className="text-xs font-bold text-slate-800 font-mono-numbers">
              {windSpeed}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Link */}
      <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
        <button
          onClick={onViewDetails}
          className="text-xs font-semibold text-slate-600 hover:text-sky-600 flex items-center gap-1.5 transition group"
        >
          <span>View Details</span>
          <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-sky-600 group-hover:translate-x-0.5 transition" />
        </button>
      </div>
    </div>
  );
}
