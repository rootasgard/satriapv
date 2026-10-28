"use client";

import React from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import { MoreVertical, Flame } from "lucide-react";

interface PrecipitationHourlyChartProps {
  currentPeakIrradiance?: string;
  currentPrecipitation?: string;
  onViewDetails?: () => void;
}

const hourlySolarProfile = [
  { time: "6 AM", ghi: 65, tm: 26.2 },
  { time: "7 AM", ghi: 210, tm: 31.5 },
  { time: "8 AM", ghi: 440, tm: 38.4 },
  { time: "9 AM", ghi: 680, tm: 46.8 },
  { time: "10 AM", ghi: 850, tm: 54.2 },
  { time: "11 AM", ghi: 940, tm: 58.7 },
  { time: "12 PM", ghi: 980, tm: 62.4, isPeak: true },
  { time: "1 PM", ghi: 920, tm: 60.1 },
  { time: "2 PM", ghi: 780, tm: 52.8 },
  { time: "3 PM", ghi: 520, tm: 43.5 },
  { time: "4 PM", ghi: 280, tm: 35.2 },
  { time: "5 PM", ghi: 80, tm: 28.6 },
];

export function PrecipitationHourlyChart({
  currentPeakIrradiance,
  currentPrecipitation,
  onViewDetails,
}: PrecipitationHourlyChartProps) {
  const displayPeak = currentPeakIrradiance || currentPrecipitation || "980 W/m² (Tm 62°C)";
  return (
    <div className="geo-card bg-white flex flex-col justify-between">
      <div>
        {/* Header */}
        <div className="flex items-center justify-between mb-1.5">
          <h3 className="text-sm font-bold text-slate-900 tracking-tight flex items-center gap-1.5">
            <Flame className="w-4 h-4 text-rose-500" />
            Diurnal Irradiance & Faiman Thermal Profile
          </h3>
          <button className="text-slate-400 hover:text-slate-700 transition p-1">
            <MoreVertical className="w-4 h-4" />
          </button>
        </div>

        {/* Subtitle */}
        <p className="text-xs text-slate-500 leading-relaxed mb-3">
          Profil jam-jaman radiasi GHI dan temperatur operasional modul Faiman (Tm) pemicu degradasi UVID.
        </p>

        {/* Telemetry Metric Callout */}
        <div className="mb-2">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
            Puncak Iradiansi & Temperatur Modul
          </span>
          <div className="flex items-baseline gap-1.5">
            <span className="text-lg font-extrabold text-slate-900 font-mono-numbers">
              {displayPeak}
            </span>
            <span className="text-xs font-semibold text-rose-600">Puncak Siang</span>
          </div>
        </div>

        {/* Bar Chart */}
        <div className="w-full h-[95px] relative">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={hourlySolarProfile}
              margin={{ top: 5, right: 5, left: -25, bottom: 0 }}
            >
              <XAxis
                dataKey="time"
                axisLine={false}
                tickLine={false}
                ticks={["6 AM", "8 AM", "10 AM", "12 PM", "2 PM", "4 PM"]}
                tick={{ fill: "#94a3b8", fontSize: 9, fontWeight: 500 }}
              />
              <YAxis hide domain={[0, 1050]} />
              <Tooltip
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const data = payload[0].payload;
                    return (
                      <div className="bg-slate-900 text-white px-2 py-1.5 rounded-lg text-[10px] font-mono-numbers">
                        <div className="font-bold">{data.time}</div>
                        <div>GHI: {data.ghi} W/m²</div>
                        <div className="text-amber-400">Tm Faiman: {data.tm}°C</div>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Bar
                dataKey="ghi"
                fill="#f59e0b"
                radius={[3, 3, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Action Footer */}
      <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
        <span>Faiman u0=25.0, u1=6.8</span>
        <span className="font-semibold text-sky-600">Model Fisis Aktif</span>
      </div>
    </div>
  );
}
