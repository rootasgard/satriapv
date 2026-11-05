"use client";

import {
  Bar,
  ComposedChart,
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { ChartDataPoint } from "@/types";
import { HexbinScatterPlot } from "@/components/HexbinScatterPlot";
import { useTheme } from "@/context/ThemeContext";

interface TrainingDiagnosticsProps {
  data: ChartDataPoint[];
}

function makeHistogram(values: number[]) {
  if (!values.length) return [];
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;
  const binCount = Math.min(12, Math.max(5, Math.ceil(Math.sqrt(values.length))));
  const width = range / binCount;
  const mean = values.reduce((sum, value) => sum + value, 0) / values.length;
  const variance =
    values.reduce((sum, value) => sum + (value - mean) ** 2, 0) / values.length;
  const standardDeviation = Math.sqrt(variance) || range / 6;

  return Array.from({ length: binCount }, (_, index) => {
    const start = min + index * width;
    const end = index === binCount - 1 ? max + Number.EPSILON : start + width;
    const count = values.filter((value) => value >= start && value < end).length;
    const center = start + width / 2;
    const gaussian =
      Math.exp(-0.5 * ((center - mean) / standardDeviation) ** 2) /
      (standardDeviation * Math.sqrt(2 * Math.PI));
    return {
      error: center,
      count,
      gaussian: gaussian * values.length * width,
    };
  });
}

export function TrainingDiagnostics({ data }: TrainingDiagnosticsProps) {
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === "dark";
  const gridStroke = isDark ? "#1e293b" : "#e2e8f0";
  const axisStroke = isDark ? "#64748b" : "#94a3b8";
  const tooltipStyle = {
    backgroundColor: isDark ? "#0f172a" : "#ffffff",
    borderColor: isDark ? "#334155" : "#cbd5e1",
    color: isDark ? "#f8fafc" : "#0f172a",
    fontSize: "11px",
    borderRadius: "8px",
  };
  const validationData = data.filter(
    (point) =>
      Number.isFinite(point.Actual_PLR) && Number.isFinite(point.Predicted_PLR)
  );
  const residuals = validationData
    .map((point) => point.Residual_Error ?? (point.Actual_PLR! - point.Predicted_PLR!))
    .filter(Number.isFinite);
  const histogram = makeHistogram(residuals);
  return (
    <section className="flex flex-col gap-4" aria-label="Diagnostik model training">
      <HexbinScatterPlot data={data} />

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <div className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 dark:shadow-xl">
          <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
            Histogram Residual Error
          </h3>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Distribusi galat validasi dengan kurva Gaussian sebagai pembanding.
          </p>
          {histogram.length ? (
            <div className="mt-3 h-64">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={histogram} margin={{ top: 8, right: 12, left: -18, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
                  <XAxis dataKey="error" tick={{ fontSize: 9 }} stroke={axisStroke} />
                  <YAxis tick={{ fontSize: 9 }} stroke={axisStroke} />
                  <Tooltip contentStyle={tooltipStyle} formatter={(value: unknown) => Number(value ?? 0).toFixed(4)} />
                  <ReferenceLine x={0} stroke="#ef4444" strokeDasharray="4 4" />
                  <Bar dataKey="count" name="Residual" fill="#0ea5e9" radius={[3, 3, 0, 0]} />
                  <Line type="monotone" dataKey="gaussian" name="Gaussian" stroke="#f59e0b" strokeWidth={2} dot={false} />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="mt-3 flex h-64 items-center justify-center rounded-lg border border-dashed border-slate-300 text-xs text-slate-500 dark:border-slate-700 dark:text-slate-400">
              Residual validasi belum tersedia.
            </div>
          )}
        </div>

        <div className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 dark:shadow-xl">
          <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
            Actual vs Predicted
          </h3>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Kurva deret waktu target aktual dan prediksi pada data validasi.
          </p>
          {validationData.length ? (
            <div className="mt-3 h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={validationData} margin={{ top: 8, right: 12, left: 8, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
                  <XAxis dataKey="timestamp" tick={{ fontSize: 9 }} stroke={axisStroke} />
                  <YAxis
                    tick={{ fontSize: 9 }}
                    stroke={axisStroke}
                    domain={[0, (dataMax: number) => Number((dataMax * 1.25).toFixed(2))]}
                    tickFormatter={(v: number) => v.toFixed(2)}
                    label={{ value: "%/yr", angle: -90, position: "insideLeft", offset: -2, style: { fontSize: 9, fill: axisStroke } }}
                  />
                  <Tooltip
                    contentStyle={tooltipStyle}
                    formatter={(value: unknown, name?: string | number) => [
                      `${Number(value ?? 0).toFixed(4)} %/yr`,
                      name === "Actual_PLR" ? "PLR Aktual" : "PLR Prediksi",
                    ]}
                  />
                  <Line type="monotone" dataKey="Actual_PLR" name="Actual_PLR" stroke="#0ea5e9" strokeWidth={2} dot={false} />
                  <Line type="monotone" dataKey="Predicted_PLR" name="Predicted_PLR" stroke="#f59e0b" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="mt-3 flex h-64 items-center justify-center rounded-lg border border-dashed border-slate-300 text-xs text-slate-500 dark:border-slate-700 dark:text-slate-400">
              Data aktual dan prediksi belum tersedia.
            </div>
          )}
        </div>
      </div>

    </section>
  );
}
