"use client";

import React from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import { Zap, ShieldCheck, ThermometerSnowflake, Gauge, CalendarDays, MapPin } from "lucide-react";
import type { EnergyYieldPrediction } from "@/types";
import { useTheme } from "@/context/ThemeContext";

interface EnergyYieldCardProps {
  data: EnergyYieldPrediction;
  startDate?: string; // "YYYY-MM-DD"
  endDate?: string;   // "YYYY-MM-DD"
  locationName?: string;
}

export function EnergyYieldCard({ data, startDate, endDate, locationName }: EnergyYieldCardProps) {
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === "dark";
  const [unitMode, setUnitMode] = React.useState<"m2" | "kwp">("m2");

  const monthNames = [
    "Jan", "Feb", "Mar", "Apr", "Mei", "Jun",
    "Jul", "Agu", "Sep", "Okt", "Nov", "Des",
  ];

  // --- Hitung rentang periode historis aktual ---
  const periodInfo = React.useMemo(() => {
    if (!startDate || !endDate) return null;
    const start = new Date(startDate);
    const end = new Date(endDate);
    if (isNaN(start.getTime()) || isNaN(end.getTime())) return null;

    const startMonth = start.getMonth(); // 0-based
    const endMonth = end.getMonth();
    const startYear = start.getFullYear();
    const endYear = end.getFullYear();

    const totalMonths = (endYear - startYear) * 12 + (endMonth - startMonth) + 1;
    const totalDays = Math.max(1, Math.round(Math.abs(end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1);

    const startLabel = `${monthNames[startMonth]} ${startYear}`;
    const endLabel = `${monthNames[endMonth]} ${endYear}`;

    return { startMonth, startYear, endMonth, endYear, totalMonths, totalDays, startLabel, endLabel };
  }, [startDate, endDate]); // eslint-disable-line react-hooks/exhaustive-deps

  const effectiveDays = data.period_days || periodInfo?.totalDays;
  const effectiveMonths = data.period_months || periodInfo?.totalMonths || (data.monthly_yield_breakdown_kwh_m2?.length);

  // Rasio konversi kWh/m² ke kWh/kWp
  const kwpFactor = React.useMemo(() => {
    const rawKwp = data.total_energy_yield_kwh_kwp ?? data.annual_energy_yield_kwh_kwp;
    const rawM2 = data.total_energy_yield_kwh_m2 ?? data.annual_energy_yield_kwh_m2;
    if (rawKwp && rawM2 && rawM2 > 0) {
      return rawKwp / rawM2;
    }
    return 1 / 0.1848; // Fallback rasio PCE STC 18.48%
  }, [data]);

  // --- Bangun data grafik dinamis sesuai bulan aktual dalam periode (bisa 12, 24, atau N bulan) ---
  const chartData = React.useMemo(() => {
    const rawYields = data.monthly_yield_breakdown_kwh_m2 || [];
    const isMultiYear = (periodInfo?.totalMonths && periodInfo.totalMonths > 12) || rawYields.length > 12;

    // Jika periode tersedia dari props start/end date
    if (periodInfo) {
      const { startMonth, startYear, totalMonths } = periodInfo;
      const count = Math.max(totalMonths, rawYields.length);
      return Array.from({ length: count }, (_, i) => {
        const absoluteMonth = startMonth + i;
        const currentYear = startYear + Math.floor(absoluteMonth / 12);
        const mIdx = absoluteMonth % 12;
        const val = rawYields[i] ?? rawYields[mIdx] ?? 0;
        const valConverted = unitMode === "kwp" ? val * kwpFactor : val;
        const yearShort = String(currentYear).slice(2);
        const monthLabel = isMultiYear ? `${monthNames[mIdx]} '${yearShort}` : monthNames[mIdx];

        return {
          month: monthLabel,
          fullMonth: `${monthNames[mIdx]} ${currentYear}`,
          yield: Number(valConverted.toFixed(2)),
        };
      });
    }

    // Fallback: tampilkan semua nilai yang ada
    return rawYields.map((val, idx) => {
      const valConverted = unitMode === "kwp" ? val * kwpFactor : val;
      const mIdx = idx % 12;
      const yearOffset = Math.floor(idx / 12);
      const label = isMultiYear ? `${monthNames[mIdx]} +${yearOffset}th` : (monthNames[mIdx] ?? `M${idx + 1}`);

      return {
        month: label,
        fullMonth: monthNames[mIdx] ?? `Bulan ${idx + 1}`,
        yield: Number(valConverted.toFixed(2)),
      };
    });
  }, [data.monthly_yield_breakdown_kwh_m2, periodInfo, unitMode, kwpFactor]);

  const gridStroke = isDark ? "#1e293b" : "#e2e8f0";
  const axisStroke = isDark ? "#64748b" : "#94a3b8";

  // Nilai total periode aktual
  const yieldAdapted = unitMode === "kwp"
    ? (data.total_energy_yield_kwh_kwp ?? data.annual_energy_yield_kwh_kwp)
    : (data.total_energy_yield_kwh_m2 ?? data.annual_energy_yield_kwh_m2);

  const yieldBase = unitMode === "kwp"
    ? (data.baseline_unadapted_yield_kwh_kwp ?? data.baseline_unadapted_yield_kwh_kwp)
    : (data.baseline_unadapted_yield_kwh_m2 ?? data.baseline_unadapted_yield_kwh_m2);

  const yieldSaved = unitMode === "kwp"
    ? (data.saved_energy_via_prescription_kwh_kwp ?? data.saved_energy_via_prescription_kwh_kwp)
    : (data.saved_energy_via_prescription_kwh_m2 ?? data.saved_energy_via_prescription_kwh_m2);

  const unitLabel = unitMode === "kwp" ? "kWh/kWp" : "kWh/m²";

  return (
    <div className="rounded-xl border border-slate-200/90 bg-white p-3 sm:p-5 shadow-sm transition-colors duration-200 dark:border-slate-800 dark:bg-slate-900 dark:shadow-xl">
      {/* Header Kartu */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-slate-200 pb-3 dark:border-slate-800">
        <div className="flex items-center gap-2 sm:gap-2.5">
          <div className="grid h-8 w-8 sm:h-9 sm:w-9 place-items-center rounded-lg border border-amber-500/30 bg-amber-500/10 text-amber-500 dark:text-amber-400 shrink-0">
            <Zap className="h-4 w-4 sm:h-5 sm:w-5" />
          </div>
          <div>
            <h3 className="text-xs sm:text-base font-bold tracking-tight text-slate-900 dark:text-slate-100">
              Proyeksi Output Energi (Energy Yield)
            </h3>
            <p className="text-[10px] sm:text-xs text-slate-500 dark:text-slate-400">
              Model Faiman &amp; koreksi fototermal SHJ (Kivambe et al., 2025).
            </p>

            {/* Baris Meta: Lokasi & Rentang Periode Pengambilan Data */}
            {(locationName || periodInfo || effectiveDays) && (
              <div className="mt-1 flex flex-wrap items-center gap-1.5">
                {locationName && (
                  <span className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-[9px] sm:text-[10px] font-medium text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                    <MapPin className="h-2.5 w-2.5 shrink-0" />
                    {locationName}
                  </span>
                )}
                <span className="inline-flex items-center gap-1 rounded-md border border-amber-500/30 bg-amber-500/10 px-1.5 py-0.5 text-[9px] sm:text-[10px] font-semibold text-amber-700 dark:text-amber-300">
                  <CalendarDays className="h-2.5 w-2.5 shrink-0" />
                  {periodInfo ? `${periodInfo.startLabel} – ${periodInfo.endLabel}` : "Periode Kustom"}
                  <span className="ml-0.5 font-normal opacity-80">
                    ({effectiveDays ? `${effectiveDays} hari` : ""}{effectiveMonths ? ` · ${effectiveMonths} bln` : ""})
                  </span>
                </span>
              </div>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          {/* Unit Switcher */}
          <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-0.5 text-[11px] font-semibold dark:border-slate-800 dark:bg-slate-950">
            <button
              type="button"
              onClick={() => setUnitMode("m2")}
              className={`rounded-md px-2 py-0.5 transition-all ${
                unitMode === "m2"
                  ? "bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-slate-100 font-bold"
                  : "text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
              }`}
            >
              kWh/m²
            </button>
            <button
              type="button"
              onClick={() => setUnitMode("kwp")}
              className={`rounded-md px-2 py-0.5 transition-all ${
                unitMode === "kwp"
                  ? "bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-slate-100 font-bold"
                  : "text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
              }`}
            >
              kWh/kWp
            </button>
          </div>

          {/* Performance Ratio Badge */}
          <span className="flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 font-mono text-xs font-bold text-amber-700 dark:text-amber-300">
            <Gauge className="h-3.5 w-3.5" />
            <span>PR: {data.performance_ratio_pr_percent}%</span>
          </span>

          {/* Thermal Derating Badge */}
          <span className="flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-100 px-3 py-1 font-mono text-xs font-semibold text-slate-700 dark:border-slate-800 dark:bg-slate-800 dark:text-slate-300">
            <ThermometerSnowflake className="h-3.5 w-3.5 text-rose-500" />
            <span>Thermal Loss: {data.thermal_derating_loss_percent}%</span>
          </span>
        </div>
      </div>

      {/* Grid 3 Kartu Komparasi Energi untuk Periode Terpilih */}
      <div className="mt-3 sm:mt-4 grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-3">
        {/* Estimasi Total Yield Terpreskripsi */}
        <div className="rounded-lg border border-amber-500/20 bg-amber-500/5 p-2.5 sm:p-3.5 transition-colors dark:border-amber-500/30 dark:bg-amber-950/20">
          <p className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider text-amber-800 dark:text-amber-300">
            Yield Preskripsi (SHJ)
          </p>
          <div className="mt-0.5 sm:mt-1 flex items-baseline gap-1.5">
            <span className="font-mono text-xl sm:text-2xl font-bold text-amber-600 dark:text-amber-400">
              {yieldAdapted}
            </span>
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {unitLabel}
            </span>
          </div>
          <p className="mt-0.5 text-[9px] sm:text-[10px] text-slate-500 dark:text-slate-400">
            Produksi periode ({effectiveDays ? `${effectiveDays} hari` : "aktual"})
          </p>
        </div>

        {/* Total Yield Tanpa Preskripsi (Baseline) */}
        <div className="rounded-lg border border-slate-200/90 bg-slate-50 p-2.5 sm:p-3.5 transition-colors dark:border-slate-800 dark:bg-slate-950/60">
          <p className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Yield Baseline
          </p>
          <div className="mt-0.5 sm:mt-1 flex items-baseline gap-1.5">
            <span className="font-mono text-xl sm:text-2xl font-bold text-slate-600 dark:text-slate-300">
              {yieldBase}
            </span>
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {unitLabel}
            </span>
          </div>
          <p className="mt-0.5 text-[9px] sm:text-[10px] text-slate-500 dark:text-slate-400">
            Modul konvensional tanpa mitigasi
          </p>
        </div>

        {/* Energi Terselamatkan */}
        <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-2.5 sm:p-3.5 transition-colors dark:border-emerald-500/30 dark:bg-emerald-950/30">
          <p className="flex items-center gap-1 text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>Energi Terselamatkan</span>
          </p>
          <div className="mt-0.5 sm:mt-1 flex items-baseline gap-1.5">
            <span className="font-mono text-xl sm:text-2xl font-bold text-emerald-600 dark:text-emerald-400">
              +{yieldSaved}
            </span>
            <span className="text-xs font-medium text-emerald-700/80 dark:text-emerald-300/80">
              {unitLabel}
            </span>
          </div>
          <p className="mt-0.5 text-[10px] text-emerald-700/80 dark:text-emerald-400/80">
            Reduksi kerugian fototermal &amp; delaminasi TCO
          </p>
        </div>
      </div>

      {/* Grafik Distribusi Produksi Energi Bulanan Sesuai Periode Pengambilan Data */}
      <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-1 text-xs">
          <span className="font-semibold text-slate-700 dark:text-slate-300">
            Distribusi Produksi Energi Bulanan ({unitLabel})
            {periodInfo && (
              <span className="ml-1.5 font-normal text-slate-500 dark:text-slate-400">
                · {periodInfo.startLabel} – {periodInfo.endLabel}
              </span>
            )}:
          </span>
          <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
            Total Periode ({effectiveDays ? `${effectiveDays} hari` : ""}{effectiveMonths ? ` · ${effectiveMonths} bulan` : ""}):{" "}
            <strong className="text-amber-600 dark:text-amber-400">
              {yieldAdapted} {unitLabel}
            </strong>
          </span>
        </div>

        <div className="h-44 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartData}
              margin={{ top: 8, right: 12, left: -20, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="2 2" stroke={gridStroke} opacity={0.6} />
              <XAxis
                dataKey="month"
                stroke={axisStroke}
                tick={{ fontSize: 10 }}
              />
              <YAxis
                stroke={axisStroke}
                tick={{ fontSize: 10 }}
                tickFormatter={(v) => Number(v).toFixed(0)}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: isDark ? "#0f172a" : "#ffffff",
                  borderColor: isDark ? "#334155" : "#cbd5e1",
                  color: isDark ? "#f8fafc" : "#0f172a",
                  fontSize: "11px",
                  borderRadius: "8px",
                  boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
                }}
                formatter={(val: any) => [`${Number(val).toFixed(2)} ${unitLabel}`, "Energy Yield"]}
              />
              <Bar
                dataKey="yield"
                name="Energy Yield"
                fill="#f59e0b"
                radius={[3, 3, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Rujukan Ilmiah & Landasan Komputasi */}
      {data.reference_citation && (
        <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5 text-[10px] text-slate-400 dark:border-slate-800 dark:text-slate-500">
          <span>Acuan Model Fisis:</span>
          <span className="font-mono font-medium text-slate-600 dark:text-slate-400">
            {data.reference_citation}
          </span>
        </div>
      )}
    </div>
  );
}
