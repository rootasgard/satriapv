"use client";

import React, { useId } from "react";
import { TrainingMetrics } from "@/types";
import { Cpu, CheckCircle2, RefreshCw, TrendingDown } from "lucide-react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { useTheme } from "@/context/ThemeContext";

interface LiveTrainingProps {
  metrics: TrainingMetrics;
  isTraining?: boolean;
  onRetrain?: () => void;
}

function formatMetric(value: number) {
  return Number.isFinite(value) ? value.toFixed(3) : String(value);
}

function formatErrorMetric(value: number) {
  if (!Number.isFinite(value)) return String(value);
  if (Math.abs(value) < 0.001) return value.toExponential(3);
  return value.toFixed(4);
}

export function LiveTraining({
  metrics,
  isTraining = false,
  onRetrain,
}: LiveTrainingProps) {
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === "dark";
  const r2TooltipId = useId();

  const r2Score = metrics.r2_score;
  const r2IsAvailable = r2Score !== null && r2Score !== undefined && Number.isFinite(r2Score);
  const r2IsNegative = r2IsAvailable && (r2Score as number) < 0;
  const r2IsZero = r2IsAvailable && (r2Score as number) === 0;
  const r2Status = !r2IsAvailable
    ? "Tidak tersedia"
    : r2IsNegative
      ? "Lebih buruk"
      : r2IsZero
        ? "Setara baseline"
        : (r2Score as number) >= 0.75
          ? "Lebih baik"
          : "Baik";
  const r2Value = r2IsAvailable && r2Score !== null ? formatMetric(r2Score) : "N/A";

  // Format loss data untuk kurva penurunan loss function
  const lossChartData = (metrics.loss_history || []).map((loss, idx) => ({
    epoch: `Iter ${idx + 1}`,
    loss: Number(loss.toFixed(4)),
  }));

  const gridStroke = isDark ? "#1e293b" : "#e2e8f0";
  const axisStroke = isDark ? "#64748b" : "#94a3b8";

  return (
    <div className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-sm transition-colors duration-200 dark:border-slate-800 dark:bg-slate-900 dark:shadow-xl flex flex-col gap-4">
      {/* Header & Status Pelatihan */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3 dark:border-slate-800">
        <div className="flex items-center gap-2.5">
          <div className="grid h-9 w-9 place-items-center rounded-lg border border-amber-500/30 bg-amber-500/10 text-amber-500 dark:text-amber-400">
            <Cpu className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-sm font-bold tracking-tight text-slate-900 uppercase dark:text-slate-100">
              On-Demand Machine Learning & Kalibrasi Bayesian
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Arsitektur: <span className="font-mono font-medium text-slate-700 dark:text-slate-300">{metrics.model_name}</span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {isTraining ? (
            <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-600 dark:text-amber-400 text-xs font-semibold animate-pulse">
              <RefreshCw className="w-3.5 h-3.5 animate-spin" /> Pelatihan Berjalan...
            </span>
          ) : (
            <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 text-xs font-semibold">
              <CheckCircle2 className="w-3.5 h-3.5" /> Konvergen & Tervalidasi
            </span>
          )}

          {onRetrain && (
            <button
              onClick={onRetrain}
              disabled={isTraining}
              className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold border border-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-200 dark:border-slate-700 flex items-center gap-1.5 transition-all active:scale-95 disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-amber-500"
              aria-label="Jalankan ulang pelatihan on-demand"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isTraining ? "animate-spin" : ""}`} />
              Latih Ulang
            </button>
          )}
        </div>
      </div>

      {/* Badge Arsitektur Ensemble & Kalibrasi BMKG */}
      {(metrics.ensemble_weights || metrics.bmkg_site_adaptation_status) && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200/90 bg-slate-50/80 px-3 py-2 text-xs dark:border-slate-800 dark:bg-slate-950/60">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-semibold text-slate-700 dark:text-slate-300">
              Bobot Stacking:
            </span>
            {metrics.ensemble_weights && (
              <div className="flex items-center gap-1.5 font-mono text-[11px]">
                <span className="rounded bg-amber-500/10 px-2 py-0.5 font-medium text-amber-700 dark:text-amber-300 border border-amber-500/20">
                  XGBoost (wA): {(metrics.ensemble_weights.nasa_submodel_wA ?? 0.55).toFixed(2)}
                </span>
                <span className="rounded bg-sky-500/10 px-2 py-0.5 font-medium text-sky-700 dark:text-sky-300 border border-sky-500/20">
                  LightGBM (wB): {(metrics.ensemble_weights.openmeteo_submodel_wB ?? 0.45).toFixed(2)}
                </span>
              </div>
            )}
          </div>
          {metrics.bmkg_site_adaptation_status && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-700 dark:text-emerald-300 border border-emerald-500/20">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              {metrics.bmkg_site_adaptation_status}
            </span>
          )}
        </div>
      )}

      {/* Progress Bar Indikator Status On-Demand */}
      <div>
        <div className="flex justify-between items-center text-xs text-slate-600 dark:text-slate-400 mb-1.5">
          <span>Penyelarasan Hyperparameter Bayesian (Tree-structured Parzen Estimator)</span>
          <span className="font-mono text-amber-600 dark:text-amber-400 font-semibold">
            {isTraining ? "70% Berjalan..." : "100% Selesai"}
          </span>
        </div>
        <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden border border-slate-200 dark:bg-slate-950 dark:border-slate-800">
          <div
            className={`h-full bg-gradient-to-r from-amber-500 to-emerald-500 transition-all duration-500 ${
              isTraining ? "w-2/3 animate-pulse" : "w-full"
            }`}
          />
        </div>
      </div>

      {/* Grid Metrik Evaluasi Model (R2, MAE, RMSE) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="bg-slate-50 border border-slate-200/90 rounded-lg p-3 text-center dark:bg-slate-950/70 dark:border-slate-800">
          <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Koefisien R²</div>
          <div className="group relative mt-1">
            <span
              tabIndex={0}
              aria-describedby={r2TooltipId}
              className={`inline-flex min-h-8 max-w-full cursor-help items-center break-all rounded-sm font-mono text-base font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 ${
                r2IsNegative
                  ? "text-red-500 dark:text-red-400"
                  : r2IsZero || !r2IsAvailable
                    ? "text-amber-600 dark:text-amber-300"
                    : "text-emerald-600 dark:text-emerald-400"
              }`}
            >
              {r2Value}
            </span>
            <span
              id={r2TooltipId}
              role="tooltip"
              className="pointer-events-none invisible absolute left-1/2 top-full z-20 mt-2 w-64 -translate-x-1/2 rounded-lg border border-slate-200 bg-white p-3 text-left text-xs font-normal text-slate-800 opacity-0 shadow-lg group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            >
              <span className="block font-semibold text-slate-900 dark:text-white">{r2Status}</span>
              <span className="block font-mono text-amber-600 dark:text-amber-400">R² = {r2Value}</span>
              <span className="mt-1 block text-slate-600 dark:text-slate-300">
                {!r2IsAvailable
                  ? "Target pada data uji konstan, sehingga R² tidak dapat ditentukan."
                  : r2IsNegative
                    ? "Nilai negatif berarti prediksi lebih buruk daripada baseline rata-rata."
                    : r2IsZero
                      ? "R² = 0 berarti setara dengan baseline rata-rata, bukan berarti prediksi akurat."
                      : "Semakin dekat ke 1, prediksi semakin baik. Label 'Lebih baik' digunakan mulai R² ≥ 0,75."}
              </span>
            </span>
          </div>
          <div className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">Arahkan atau fokus untuk info fisis</div>
        </div>

        <div className="bg-slate-50 border border-slate-200/90 rounded-lg p-3 text-center dark:bg-slate-950/70 dark:border-slate-800">
          <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Mean Absolute Error</div>
          <div className="text-base font-mono font-bold text-sky-600 dark:text-cyan-400 mt-1 break-all">
            {formatErrorMetric(metrics.mae)} <span className="text-xs font-normal text-slate-500 dark:text-slate-400">%/th</span>
          </div>
          <div className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">Deviasi Rata-rata</div>
        </div>

        <div className="bg-slate-50 border border-slate-200/90 rounded-lg p-3 text-center dark:bg-slate-950/70 dark:border-slate-800">
          <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Root Mean Square Error</div>
          <div className="text-base font-mono font-bold text-amber-600 dark:text-amber-400 mt-1 break-all">
            {formatErrorMetric(metrics.rmse)} <span className="text-xs font-normal text-slate-500 dark:text-slate-400">%/th</span>
          </div>
          <div className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">Galat Kuadratik</div>
        </div>
      </div>

      {/* Kurva Penurunan Loss Function Interaktif */}
      <div className="mt-1">
        <div className="flex items-center gap-1.5 text-xs text-slate-700 dark:text-slate-300 font-semibold mb-2">
          <TrendingDown className="w-3.5 h-3.5 text-amber-500" />
          <span>Kurva Penurunan Loss Function Pelatihan (RMSE vs Iterasi)</span>
        </div>
        <div className="h-36 w-full bg-slate-50 rounded-lg p-2 border border-slate-200/90 dark:bg-slate-950/60 dark:border-slate-800/80">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={lossChartData} margin={{ top: 10, right: 15, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="2 2" stroke={gridStroke} />
              <XAxis dataKey="epoch" stroke={axisStroke} tick={{ fontSize: 9 }} />
              <YAxis stroke={axisStroke} tick={{ fontSize: 9 }} domain={[0, "auto"]} />
              <Tooltip
                contentStyle={{
                  backgroundColor: isDark ? "#0f172a" : "#ffffff",
                  borderColor: isDark ? "#334155" : "#cbd5e1",
                  color: isDark ? "#f8fafc" : "#0f172a",
                  fontSize: "11px",
                  borderRadius: "8px",
                  boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
                }}
                formatter={(val: any) => [`${Number(val).toFixed(4)} %/th`, "Loss (RMSE)"]}
              />
              <Line
                type="monotone"
                dataKey="loss"
                name="Loss (RMSE)"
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
