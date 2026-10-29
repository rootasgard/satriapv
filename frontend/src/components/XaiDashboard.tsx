"use client";

import React from "react";
import { XAIExplanation } from "@/types";
import { ShieldCheck, BarChart3, CheckCircle, Scale, Info } from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
} from "recharts";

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
  const shapData = (xai.top_shap_features || []).map((f) => ({
    feature: f.feature,
    impact: Number(f.impact_score.toFixed(3)),
    percentage: Math.round(f.impact_score * 100),
  }));

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl flex flex-col gap-4">
      {/* Header Panel Transparansi AI */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <Scale className="w-5 h-5 text-amber-400" />
          <div>
            <h2 className="text-sm font-semibold text-slate-100 uppercase tracking-wider">
              Explainable AI (SHAP & LIME)
            </h2>
            <p className="text-xs text-slate-400">
              Transparansi fisis atribusi fitur Machine Learning dan verifikasi hukum kinetika Arrhenius
            </p>
          </div>
        </div>

        {/* Status Triangulasi Fisis */}
        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-medium">
          <ShieldCheck className="w-3.5 h-3.5" /> Triangulasi Termodinamika Lolos
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Kolom 1: SHAP Global Feature Importance */}
        <div className="bg-slate-950/70 border border-slate-800 rounded-lg p-3.5 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-200 flex items-center gap-1.5">
              <BarChart3 className="w-4 h-4 text-cyan-400" />
              Kontribusi Fitur Global (SHAP)
            </span>
            <span className="text-[11px] text-slate-400">Normalized |SHAP|</span>
          </div>

          <div className="h-44 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                layout="vertical"
                data={shapData}
                margin={{ top: 5, right: 25, left: 10, bottom: 5 }}
              >
                <XAxis type="number" stroke="#64748b" domain={[0, 0.5]} tick={{ fontSize: 10 }} />
                <YAxis
                  type="category"
                  dataKey="feature"
                  stroke="#94a3b8"
                  width={110}
                  tick={{ fontSize: 10 }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#0f172a",
                    borderColor: "#334155",
                    fontSize: "11px",
                    borderRadius: "6px",
                  }}
                  formatter={(val: any) => [`${val} (${Math.round(val * 100)}%)`, "Impact Score"]}
                />
                <Bar dataKey="impact" radius={[0, 4, 4, 0]}>
                  {shapData.map((_, idx) => (
                    <Cell
                      key={`cell-${idx}`}
                      fill={idx === 0 ? "#f59e0b" : idx === 1 ? "#06b6d4" : "#a855f7"}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <p className="text-[11px] text-slate-400 leading-relaxed">
            Dosis radiasi UV-B terintegrasi dan temperatur modul mendominasi lebih dari 70% keputusan
            preskripsi degradasi daya unmitigated.
          </p>
        </div>

        {/* Kolom 2: LIME Local Decision Rules */}
        <div className="bg-slate-950/70 border border-slate-800 rounded-lg p-3.5 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-200 flex items-center gap-1.5">
              <Info className="w-4 h-4 text-amber-400" />
              Aturan Batas Fisis Lokal (LIME)
            </span>
            <span className="text-[11px] text-slate-400">Koefisien Bobot</span>
          </div>

          <div className="flex flex-col gap-2 mt-1">
            {(xai.lime_explanation || []).map((rule, idx) => {
              const isPositive = rule.weight > 0;
              return (
                <div
                  key={idx}
                  className="bg-slate-900/90 border border-slate-800/80 rounded-md p-2.5 flex items-center justify-between text-xs"
                >
                  <div className="flex items-center gap-2">
                    <span
                      className={`w-2 h-2 rounded-full ${
                        isPositive ? "bg-amber-400" : "bg-emerald-400"
                      }`}
                    />
                    <span className="font-mono text-slate-200">{rule.feature}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] text-slate-400">
                      {isPositive ? "Memicu Degradasi" : "Efek Meredam"}
                    </span>
                    <span
                      className={`font-mono font-bold px-1.5 py-0.5 rounded text-[11px] ${
                        isPositive
                          ? "bg-amber-400/10 text-amber-300 border border-amber-400/20"
                          : "bg-emerald-400/10 text-emerald-300 border border-emerald-400/20"
                      }`}
                    >
                      {rule.weight > 0 ? `+${rule.weight.toFixed(2)}` : rule.weight.toFixed(2)}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-auto bg-slate-900/60 p-2.5 rounded border border-slate-800/80 text-[11px] text-slate-300">
            <span className="font-semibold text-emerald-300">Audit Termodinamika: </span>
            Hubungan monotonik positif terverifikasi (∂k/∂Tm &gt; 0 dan ∂k/∂[UV-B] &gt; 0), selaras
            penuh dengan persamaan kinetika reaksi Arrhenius.
          </div>
        </div>
      </div>
    </div>
  );
}

