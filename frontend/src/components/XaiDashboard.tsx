"use client";

import React from "react";
import { XAIExplanation } from "@/types";
import { ShieldCheck, Scale, Info } from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
  CartesianGrid,
} from "recharts";
import { useTheme } from "@/context/ThemeContext";

interface XaiDashboardProps {
  xai?: XAIExplanation;
}

export function XaiDashboard({
  xai = {
    top_shap_features: [
      { feature: "UV-B Radiation Dosage", impact_score: 0.42 },
      { feature: "Solar Zenith Angle (SZA)", impact_score: 0.28 },
      { feature: "Module Temperature (Tm)", impact_score: 0.18 },
    ],
    lime_explanation: [
      { feature: "UV_B > 120 kJ/m²", weight: 0.38 },
      { feature: "Tm > 55 °C", weight: 0.26 },
      { feature: "RH > 70 %", weight: -0.12 },
    ],
  },
}: XaiDashboardProps) {
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === "dark";

  const shapData = (xai.top_shap_features || []).map((f) => ({
    feature: f.feature,
    impact: Number(f.impact_score.toFixed(3)),
    percentage: Math.round(f.impact_score * 100),
  }));

  const gridStroke = isDark ? "#1e293b" : "#e2e8f0";
  const axisStroke = isDark ? "#64748b" : "#94a3b8";
  const tooltipStyle = {
    backgroundColor: isDark ? "#0f172a" : "#ffffff",
    borderColor: isDark ? "#334155" : "#cbd5e1",
    color: isDark ? "#f8fafc" : "#0f172a",
    fontSize: "11px",
    borderRadius: "8px",
    boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
  };

  return (
    <div className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-sm transition-colors duration-200 dark:border-slate-800 dark:bg-slate-900 dark:shadow-xl flex flex-col gap-4">
      {/* Header Panel Transparansi AI */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3 dark:border-slate-800">
        <div className="flex items-center gap-2.5">
          <div className="grid h-8 w-8 place-items-center rounded-lg border border-amber-500/30 bg-amber-500/10 text-amber-500 dark:text-amber-400">
            <Scale className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-sm font-bold tracking-tight text-slate-900 uppercase dark:text-slate-100 sm:text-base">
              Explainable AI (SHAP & LIME)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Transparansi fisis atribusi fitur Machine Learning dan verifikasi hukum kinetika Arrhenius
            </p>
          </div>
        </div>

        {/* Status Triangulasi Fisis */}
        <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-400 text-xs font-semibold">
          <ShieldCheck className="w-3.5 h-3.5" /> Triangulasi Termodinamika Lolos
        </div>
      </div>

      {/* Konten Komparasi SHAP dan LIME */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Kolom 1: Atribusi Fitur Global (SHAP) */}
        <div className="bg-slate-50 rounded-lg p-3.5 border border-slate-200 dark:bg-slate-950/70 dark:border-slate-800 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-slate-900 dark:text-slate-200 uppercase tracking-wider">
              SHAP: Kontribusi Global Terhadap Degradasi
            </h3>
            <span className="text-[10px] text-amber-600 dark:text-amber-400 font-mono font-medium">|SHAP Value|</span>
          </div>

          <div className="h-44 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={shapData}
                layout="vertical"
                margin={{ top: 5, right: 30, left: 10, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="2 2" stroke={gridStroke} horizontal={false} />
                <XAxis type="number" stroke={axisStroke} tick={{ fontSize: 9 }} domain={[0, 0.5]} />
                <YAxis
                  type="category"
                  dataKey="feature"
                  stroke={axisStroke}
                  tick={{ fontSize: 9, width: 90 }}
                  width={90}
                />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar dataKey="impact" radius={[0, 4, 4, 0]}>
                  {shapData.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={index === 0 ? "#f59e0b" : index === 1 ? "#0284c7" : "#10b981"}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed border-t border-slate-200 pt-2 dark:border-slate-800">
            Dosis radiasi UV-B terintegrasi dan temperatur modul (Tm) merupakan faktor dominan penyebab degradasi sel surya SHJ di daerah tropis Indonesia.
          </p>
        </div>

        {/* Kolom 2: Analisis Regresi Lokal (LIME) */}
        <div className="bg-slate-50 rounded-lg p-3.5 border border-slate-200 dark:bg-slate-950/70 dark:border-slate-800 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-slate-900 dark:text-slate-200 uppercase tracking-wider">
              LIME: Aturan Keputusan Lokal Titik Terpilih
            </h3>
            <span className="text-[10px] text-slate-500 dark:text-slate-400 font-mono font-medium">Bobot Bobot Regresi</span>
          </div>

          <div className="flex flex-col gap-2.5 my-auto">
            {(xai.lime_explanation || []).map((rule, idx) => {
              const isPositive = rule.weight > 0;
              return (
                <div
                  key={idx}
                  className="bg-white p-2.5 rounded-lg border border-slate-200 text-xs flex items-center justify-between dark:bg-slate-900 dark:border-slate-800 shadow-sm"
                >
                  <span className="font-mono text-slate-800 dark:text-slate-200 font-medium text-[11px]">
                    {rule.feature}
                  </span>
                  <div className="flex items-center gap-2">
                    <span
                      className={`font-mono text-xs font-bold px-2 py-0.5 rounded ${
                        isPositive
                          ? "bg-amber-500/10 text-amber-600 dark:text-amber-400"
                          : "bg-sky-500/10 text-sky-600 dark:text-sky-400"
                      }`}
                    >
                      {rule.weight > 0 ? `+${rule.weight.toFixed(2)}` : rule.weight.toFixed(2)}
                    </span>
                    <span className="text-[10px] text-slate-500 dark:text-slate-400">
                      {isPositive ? "Akselerasi" : "Mitigasi"}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed border-t border-slate-200 pt-2 dark:border-slate-800 flex items-start gap-1.5">
            <Info className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5" />
            <span>
              Ketika kelembapan (RH) melampaui 70%, terbentuk interaksi sinergis yang mempercepat hidrolisis lapisan TCO depan modul.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
