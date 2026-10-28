"use client";

import React, { useState } from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { MoreVertical, SunMedium } from "lucide-react";

const solarTrendData = [
  { month: "Jan", ghi: 680, uvb: 11.2, status: "Rainy/Cloudy" },
  { month: "Feb", ghi: 710, uvb: 11.8, status: "Rainy/Cloudy" },
  { month: "Mar", ghi: 820, uvb: 13.1, status: "Transition" },
  { month: "Apr", ghi: 890, uvb: 14.5, status: "Dry Season" },
  { month: "May", ghi: 940, uvb: 15.2, delta: "+8.4%", status: "Peak Solar" },
  { month: "Jun", ghi: 920, uvb: 14.8, status: "High Stress" },
  { month: "Jul", ghi: 950, uvb: 15.6, status: "Extreme UV" },
  { month: "Aug", ghi: 960, uvb: 15.9, status: "Peak Thermal" },
  { month: "Sep", ghi: 910, uvb: 14.6, status: "Dry Season" },
];

export function ClimateTrendChart() {
  const [activePoint, setActivePoint] = useState<{ month: string; ghi: number; uvb: number; delta?: string }>({
    month: "May 2026",
    ghi: 940,
    uvb: 15.2,
    delta: "+8.4%",
  });

  return (
    <div className="geo-card flex flex-col justify-between h-full bg-white">
      <div>
        {/* Header */}
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-bold text-slate-900 tracking-tight flex items-center gap-1.5">
              <SunMedium className="w-4 h-4 text-amber-500" />
              Solar Irradiance (GHI) Trends
            </h3>
            <span className="text-[11px] font-semibold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200">
              Peak UV
            </span>
          </div>
          <button className="text-slate-400 hover:text-slate-700 transition p-1">
            <MoreVertical className="w-4 h-4" />
          </button>
        </div>

        {/* Chart Area */}
        <div className="w-full h-[175px] pt-1 relative">
          {/* Custom Floating Pin */}
          <div className="absolute left-[48%] top-[20%] z-20 pointer-events-none -translate-x-1/2 flex flex-col items-center">
            <div className="bg-slate-900/90 backdrop-blur-sm text-white px-2.5 py-1 rounded-xl shadow-xl border border-slate-700/50 text-[10px] flex flex-col items-start leading-tight">
              <span className="text-slate-400 font-medium">May Peak</span>
              <span className="font-extrabold text-white">
                940 W/m² <span className="text-amber-400 font-semibold">(UV-B: 15.2)</span>
              </span>
            </div>
            <div className="w-0.5 h-5 bg-slate-400/80 mt-0.5"></div>
            <div className="w-2.5 h-2.5 rounded-full bg-amber-400 ring-4 ring-amber-100 shadow-sm"></div>
          </div>

          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={solarTrendData}
              margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
            >
              <defs>
                <linearGradient id="solarGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.30} />
                  <stop offset="95%" stopColor="#f59e0b" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <XAxis
                dataKey="month"
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#94a3b8", fontSize: 10, fontWeight: 500 }}
              />
              <YAxis
                ticks={[600, 750, 900, 1050]}
                domain={[550, 1100]}
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#94a3b8", fontSize: 10, fontWeight: 500 }}
              />
              <Tooltip
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const data = payload[0].payload;
                    return (
                      <div className="bg-slate-900 text-white px-3 py-1.5 rounded-xl text-xs shadow-lg font-mono-numbers">
                        <div className="font-bold">{data.month} - {data.status}</div>
                        <div>GHI: {data.ghi} W/m²</div>
                        <div>UV-B: {data.uvb} W/m²</div>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Area
                type="monotone"
                dataKey="ghi"
                stroke="#d97706"
                strokeWidth={2.5}
                fillOpacity={1}
                fill="url(#solarGradient)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Footer Legend */}
      <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs text-slate-500">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span>
          <span className="font-medium text-[11px]">Global Horizontal Irradiance (W/m²)</span>
        </div>
        <span className="font-bold text-slate-700 text-[11px]">Indonesia Tropics</span>
      </div>
    </div>
  );
}
