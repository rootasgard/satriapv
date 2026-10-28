"use client";

import React, { useState } from "react";
import {
  Cpu,
  Play,
  RotateCw,
  CheckCircle2,
  TrendingDown,
  Layers,
  Sparkles,
  Zap,
} from "lucide-react";
import { ModelMetrics, TrainingTelemetry } from "@/types/satriapv";

interface TrainingProgressCardProps {
  onTrainTrigger?: () => void;
  isTraining?: boolean;
  telemetry?: TrainingTelemetry;
  metrics?: Record<string, ModelMetrics>;
}

export function TrainingProgressCard({
  onTrainTrigger,
  isTraining = false,
  telemetry,
  metrics,
}: TrainingProgressCardProps) {
  const [activeTab, setActiveTab] = useState<"algorithms" | "optuna" | "metrics">("algorithms");

  const ensembleModels = [
    {
      name: "XGBoost Regressor",
      detail: "Deret Taylor Tingkat 2 + Regularisasi L1/L2",
      badge: "Fast Gradient Booster",
      color: "border-sky-200 bg-sky-50/50 text-sky-900",
    },
    {
      name: "LightGBM Regressor",
      detail: "Leaf-wise Tree Split + GOSS & EFB Memory Boost",
      badge: "High Throughput",
      color: "border-emerald-200 bg-emerald-50/50 text-emerald-900",
    },
    {
      name: "TabNet Deep Learning",
      detail: "Sequential Attention Mechanism via Sparsemax",
      badge: "Interpretable DNN",
      color: "border-purple-200 bg-purple-50/50 text-purple-900",
    },
  ];

  return (
    <div className="bg-white rounded-3xl border border-slate-200 p-5 shadow-sm overflow-hidden flex flex-col justify-between">
      <div>
        {/* Header */}
        <div className="flex items-center justify-between mb-3 border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center font-bold">
              <Cpu className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 tracking-tight">
                Pelatihan Model Ensemble & Optimasi Bayes
              </h3>
              <p className="text-[11px] text-slate-500">
                XGBoost, LightGBM, TabNet + Optuna (TPE) 5-Fold TimeSeriesSplit
              </p>
            </div>
          </div>
          <button
            onClick={onTrainTrigger}
            disabled={isTraining}
            className="px-3 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold transition flex items-center gap-1.5 shadow-sm active:scale-95 disabled:opacity-50"
          >
            {isTraining ? (
              <>
                <RotateCw className="w-3.5 h-3.5 animate-spin" />
                <span>Training...</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5" />
                <span>Retrain Optuna</span>
              </>
            )}
          </button>
        </div>

        {/* Tab Buttons */}
        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl mb-3 text-xs">
          <button
            onClick={() => setActiveTab("algorithms")}
            className={`flex-1 py-1.5 rounded-lg font-bold transition ${
              activeTab === "algorithms"
                ? "bg-white text-slate-900 shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Arsitektur Model
          </button>
          <button
            onClick={() => setActiveTab("optuna")}
            className={`flex-1 py-1.5 rounded-lg font-bold transition ${
              activeTab === "optuna"
                ? "bg-white text-slate-900 shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Bayesian Optuna
          </button>
          <button
            onClick={() => setActiveTab("metrics")}
            className={`flex-1 py-1.5 rounded-lg font-bold transition ${
              activeTab === "metrics"
                ? "bg-white text-slate-900 shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Metrik Evaluasi
          </button>
        </div>

        {/* Tab 1: Algorithms */}
        {activeTab === "algorithms" && (
          <div className="space-y-2">
            {ensembleModels.map((m, idx) => (
              <div
                key={idx}
                className={`p-2.5 rounded-xl border ${m.color} flex items-center justify-between text-xs`}
              >
                <div>
                  <div className="font-bold flex items-center gap-1.5">
                    <span>{m.name}</span>
                    <span className="text-[9px] font-semibold bg-white/80 px-1.5 py-0.5 rounded border border-slate-200 text-slate-700">
                      {m.badge}
                    </span>
                  </div>
                  <div className="text-[10px] text-slate-500 mt-0.5">{m.detail}</div>
                </div>
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              </div>
            ))}
          </div>
        )}

        {/* Tab 2: Optuna Telemetry */}
        {activeTab === "optuna" && (
          <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100 space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Sampler Algoritma:</span>
              <strong className="text-slate-800">Tree-structured Parzen Estimator (TPE)</strong>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Skema Validasi:</span>
              <strong className="text-slate-800">5-Fold TimeSeriesSplit (No Leakage)</strong>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Fungsi Akuisisi Target:</span>
              <strong className="text-purple-700">Expected Improvement (EI) min RMSE</strong>
            </div>
            <div className="flex items-center justify-between pt-1 border-t border-slate-200">
              <span className="text-slate-500">Jumlah Uji Hiperparameter:</span>
              <strong className="text-slate-900 font-mono">
                {telemetry?.epochs_or_trials || 25} Percobaan Iterasi
              </strong>
            </div>
          </div>
        )}

        {/* Tab 3: Model Metrics Benchmark */}
        {activeTab === "metrics" && (
          <div className="grid grid-cols-3 gap-2 text-xs">
            {metrics ? (
              Object.entries(metrics).map(([key, m]) => (
                <div key={key} className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="font-extrabold text-slate-800 uppercase text-[10px] block">
                    {key}
                  </span>
                  <div className="text-[10px] text-slate-500 mt-1">
                    R²: <strong className="text-slate-900 font-mono">{m.r2.toFixed(3)}</strong>
                  </div>
                  <div className="text-[10px] text-slate-500">
                    RMSE: <strong className="text-slate-900 font-mono">{m.rmse.toFixed(3)}</strong>
                  </div>
                </div>
              ))
            ) : (
              <div className="col-span-3 text-center py-4 text-xs text-slate-400">
                Jalankan analisis untuk memperbarui metrik.
              </div>
            )}
          </div>
        )}
      </div>

      {/* Footer Info */}
      <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
        <span className="flex items-center gap-1.5 text-purple-700 font-semibold">
          <Zap className="w-3.5 h-3.5" />
          <span>R² Score: <strong>{telemetry?.r2_score || 0.966}</strong></span>
        </span>
        <span className="text-slate-400">Waktu Training: {telemetry?.training_time_seconds || 3.82}s</span>
      </div>
    </div>
  );
}

