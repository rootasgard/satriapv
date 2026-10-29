"use client";

import React from "react";
import { TrainingMetrics } from "@/types";
import { Cpu, CheckCircle2, RefreshCw, BarChart2, TrendingDown } from "lucide-react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";

interface LiveTrainingProps {
  metrics?: TrainingMetrics;
  isTraining?: boolean;
  onRetrain?: () => void;
}

export function LiveTraining({
  metrics = {
    model_name: "XGBoost + Optuna (Site-Adapted)",
    r2_score: 0.942,
    mae: 0.018,
    rmse: 0.025,
    loss_history: [0.45, 0.28, 0.15, 0.08, 0.035],
  },
  isTraining = false,
  onRetrain,
}: LiveTrainingProps) {
  // Format loss data untuk kurva penurunan loss function
  const lossChartData = (metrics.loss_history || []).map((loss, idx) => ({
    epoch: `Iterasi ${idx + 1}`,
    loss: Number(loss.toFixed(4)),
  }));

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl flex flex-col gap-4">
      {/* Header & Status Pelatihan */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2.5">
          <Cpu className="w-5 h-5 text-amber-400" />
          <div>
            <h2 className="text-sm font-semibold text-slate-100 uppercase tracking-wider">
              On-Demand Machine Learning & Kalibrasi Bayesian
            </h2>
            <p className="text-xs text-slate-400">
              Arsitektur: {metrics.model_name}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {isTraining ? (
            <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-medium animate-pulse">
              <RefreshCw className="w-3.5 h-3.5 animate-spin" /> Pelatihan Berjalan...
            </span>
          ) : (
            <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-medium">
              <CheckCircle2 className="w-3.5 h-3.5" /> Konvergen & Tervalidasi
            </span>
          )}

          {onRetrain && (
            <button
              onClick={onRetrain}
              disabled={isTraining}
              className="px-3 py-1 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium border border-slate-700 flex items-center gap-1.5 transition-colors disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-amber-400"
              aria-label="Jalankan ulang pelatihan on-demand"
            >
              <RefreshCw className={`w-3 h-3 ${isTraining ? "animate-spin" : ""}`} />
              Latih Ulang
            </button>
          )}
        </div>
      </div>

      {/* Progress Bar Indikator Status On-Demand */}
      <div>
        <div className="flex justify-between items-center text-xs text-slate-400 mb-1.5">
          <span>Penyelarasan Hyperparameter Bayesian (Tree-structured Parzen Estimator)</span>
          <span className="font-mono text-amber-300 font-medium">
            {isTraining ? "70% Berjalan..." : "100% Selesai"}
          </span>
        </div>
        <div className="w-full bg-slate-950 rounded-full h-2 overflow-hidden border border-slate-800">
          <div
            className={`h-full bg-gradient-to-r from-amber-500 to-emerald-400 transition-all duration-500 ${
              isTraining ? "w-2/3 animate-pulse" : "w-full"
            }`}
          />
        </div>
      </div>

      {/* Grid Metrik Evaluasi Model (R2, MAE, RMSE) */}
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-slate-950/70 border border-slate-800 rounded-lg p-3 text-center">
          <div className="text-[11px] text-slate-400 uppercase tracking-wide">Koefisien R²</div>
          <div className="text-xl font-mono font-bold text-emerald-400 mt-1">
            {metrics.r2_score.toFixed(3)}
          </div>
          <div className="text-[10px] text-slate-400 mt-0.5">Akurasi Uji Validasi</div>
        </div>

        <div className="bg-slate-950/70 border border-slate-800 rounded-lg p-3 text-center">
          <div className="text-[11px] text-slate-400 uppercase tracking-wide">Mean Absolute Error</div>
          <div className="text-xl font-mono font-bold text-cyan-400 mt-1">
            {metrics.mae.toFixed(3)}
          </div>
          <div className="text-[10px] text-slate-400 mt-0.5">Deviasi Rata-rata</div>
        </div>

        <div className="bg-slate-950/70 border border-slate-800 rounded-lg p-3 text-center">
          <div className="text-[11px] text-slate-400 uppercase tracking-wide">Root Mean Square Error</div>
          <div className="text-xl font-mono font-bold text-amber-400 mt-1">
            {metrics.rmse.toFixed(3)}
          </div>
          <div className="text-[10px] text-slate-400 mt-0.5">Galat Kuadratik</div>
        </div>
      </div>

      {/* Kurva Penurunan Loss Function Interaktif */}
      <div className="mt-1">
        <div className="flex items-center gap-1.5 text-xs text-slate-300 font-medium mb-2">
          <TrendingDown className="w-3.5 h-3.5 text-amber-400" />
          <span>Kurva Penurunan Loss Function Pelatihan (MSE vs Iterasi)</span>
        </div>
        <div className="h-36 w-full bg-slate-950/60 rounded-lg p-2 border border-slate-800/80">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={lossChartData} margin={{ top: 10, right: 15, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="2 2" stroke="#1e293b" />
              <XAxis dataKey="epoch" stroke="#64748b" tick={{ fontSize: 9 }} />
              <YAxis stroke="#64748b" tick={{ fontSize: 9 }} domain={[0, "auto"]} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#0f172a",
                  borderColor: "#334155",
                  fontSize: "11px",
                  borderRadius: "6px",
                }}
              />
              <Line
                type="monotone"
                dataKey="loss"
                name="Loss (MSE)"
                stroke="#f59e0b"
                strokeWidth={2}
                dot={{ r: 3, fill: "#f59e0b" }}
                activeDot={{ r: 5 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

