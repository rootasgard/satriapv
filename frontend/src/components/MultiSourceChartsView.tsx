"use client";

import React, { useState, useEffect } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  Activity,
  BarChart3,
  Globe,
  CloudSun,
  Radio,
  Layers,
  ArrowRight,
  TrendingUp,
  Sun,
  Thermometer,
  Droplets,
  Wind,
} from "lucide-react";
import type { LocationDataResponse } from "@/services/api";
import type { VisualType } from "@/components/AnalysisSidebar";
import { useTheme } from "@/context/ThemeContext";
import { PARAM_CONFIGS, type ParamMeta } from "./MultiSourceDataView";

export type ChartSourceTab = "open-meteo" | "nasa-power" | "bmkg" | "training" | "all";

interface MultiSourceChartsViewProps {
  locationName: string;
  nasaData: LocationDataResponse | null;
  openMeteoData: LocationDataResponse | null;
  bmkgData: LocationDataResponse | null;
  trainingData: LocationDataResponse | null;
  selectedParams: string[];
  visualType: VisualType;
  onVisualTypeChange: (val: VisualType) => void;
  onNavigateToData: () => void;
  activeSourceTab?: ChartSourceTab;
  onSourceTabChange?: (tab: ChartSourceTab) => void;
}

export function MultiSourceChartsView({
  locationName,
  nasaData,
  openMeteoData,
  bmkgData,
  trainingData,
  selectedParams,
  visualType,
  onVisualTypeChange,
  onNavigateToData,
  activeSourceTab,
  onSourceTabChange,
}: MultiSourceChartsViewProps) {
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === "dark";

  // Cek ketersediaan dataset
  const hasNasa = Boolean(nasaData?.rows?.length);
  const hasOpenMeteo = Boolean(openMeteoData?.rows?.length);
  const hasBmkg = Boolean(bmkgData?.rows?.length);
  const hasTraining = Boolean(trainingData?.rows?.length);
  const hasAnyData = hasNasa || hasOpenMeteo || hasBmkg || hasTraining;

  // Sumber aktif: default ke sumber pertama yang memiliki data
  const defaultTab: ChartSourceTab = hasOpenMeteo
    ? "open-meteo"
    : hasNasa
      ? "nasa-power"
      : hasTraining
        ? "training"
        : hasBmkg
          ? "bmkg"
          : "all";

  const [internalTab, setInternalTab] = useState<ChartSourceTab>(activeSourceTab ?? defaultTab);
  const activeTab = activeSourceTab ?? internalTab;

  const handleSelectTab = (tab: ChartSourceTab) => {
    setInternalTab(tab);
    onSourceTabChange?.(tab);
  };

  // Parameter yang aktif dipilih untuk di-plot
  const defaultParams = selectedParams.length > 0 ? selectedParams : ["GHI", "Ta", "RH"];
  const [activePlotParams, setActivePlotParams] = useState<string[]>(defaultParams);

  useEffect(() => {
    if (selectedParams.length > 0) {
      setActivePlotParams(selectedParams);
    }
  }, [selectedParams]);

  const toggleParam = (param: string) => {
    if (activePlotParams.includes(param)) {
      if (activePlotParams.length > 1) {
        setActivePlotParams(activePlotParams.filter((p) => p !== param));
      }
    } else {
      setActivePlotParams([...activePlotParams, param]);
    }
  };

  if (!hasAnyData) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-slate-200/90 bg-white p-12 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900 dark:shadow-xl">
        <div className="grid h-12 w-12 place-items-center rounded-2xl border border-amber-500/30 bg-amber-500/10 text-amber-500 dark:text-amber-400 mb-4">
          <BarChart3 className="h-6 w-6" />
        </div>
        <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 mb-1">
          Belum Ada Data yang Diambil untuk Divisualisasikan
        </h3>
        <p className="max-w-md text-xs text-slate-500 dark:text-slate-400 mb-5 leading-relaxed">
          Visualisasi grafik multi-parameter memerlukan dataset dari NASA POWER, Open-Meteo, BMKG, atau data hasil Model Training. Silakan ambil data terlebih dahulu pada Step 2 (Dataset Spasial).
        </p>
        <button
          onClick={onNavigateToData}
          type="button"
          className="flex items-center gap-2 rounded-lg bg-amber-500 px-4 py-2 text-xs font-bold text-slate-950 shadow-sm transition-all hover:bg-amber-400 active:scale-95"
        >
          <span>Buka Menu Dataset Spasial</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    );
  }

  const gridStroke = isDark ? "#1e293b" : "#e2e8f0";
  const axisStroke = isDark ? "#64748b" : "#94a3b8";

  return (
    <div className="flex flex-col gap-4">
      {/* Header & Tab Selector Sumber Data */}
      <div className="rounded-xl border border-slate-200/90 bg-white p-4 shadow-sm transition-colors duration-200 dark:border-slate-800 dark:bg-slate-900 dark:shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                Visualisasi Grafik &amp; Telemetri
              </span>
              <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                Plot Kompleks Multi-Parameter
              </span>
            </div>
            <h2 className="text-base font-bold tracking-tight text-slate-900 dark:text-slate-100">
              Analisis Visual Runtun Waktu: {locationName}
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Menampilkan kurva interaktif dengan sumbu ganda (dual Y-axis) untuk korelasi radiasi surya, suhu, dan kelembapan.
            </p>
          </div>

          {/* Selector Tab Sumber Data */}
          <div className="flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-100/80 p-0.5 text-xs font-medium dark:border-slate-800 dark:bg-slate-950 overflow-x-auto max-w-full scrollbar-none">
            <button
              type="button"
              onClick={() => handleSelectTab("all")}
              className={`rounded-md px-2.5 py-1 transition-all ${
                activeTab === "all"
                  ? "bg-white font-bold text-slate-900 shadow-sm dark:bg-slate-800 dark:text-slate-100"
                  : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
              }`}
            >
              Semua Sumber
            </button>
            <button
              type="button"
              onClick={() => handleSelectTab("open-meteo")}
              className={`flex items-center gap-1 rounded-md px-2.5 py-1 transition-all ${
                activeTab === "open-meteo"
                  ? "bg-white font-bold text-sky-600 shadow-sm dark:bg-slate-800 dark:text-sky-400"
                  : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
              }`}
            >
              <CloudSun className="h-3 w-3" />
              <span>Open-Meteo</span>
              {!hasOpenMeteo && <span className="text-[9px] opacity-60">(kosong)</span>}
            </button>
            <button
              type="button"
              onClick={() => handleSelectTab("nasa-power")}
              className={`flex items-center gap-1 rounded-md px-2.5 py-1 transition-all ${
                activeTab === "nasa-power"
                  ? "bg-white font-bold text-amber-600 shadow-sm dark:bg-slate-800 dark:text-amber-400"
                  : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
              }`}
            >
              <Globe className="h-3 w-3" />
              <span>NASA POWER</span>
              {!hasNasa && <span className="text-[9px] opacity-60">(kosong)</span>}
            </button>
            <button
              type="button"
              onClick={() => handleSelectTab("bmkg")}
              className={`flex items-center gap-1 rounded-md px-2.5 py-1 transition-all ${
                activeTab === "bmkg"
                  ? "bg-white font-bold text-emerald-600 shadow-sm dark:bg-slate-800 dark:text-emerald-400"
                  : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
              }`}
            >
              <Radio className="h-3 w-3" />
              <span>BMKG</span>
              {!hasBmkg && <span className="text-[9px] opacity-60">(kosong)</span>}
            </button>
            <button
              type="button"
              onClick={() => handleSelectTab("training")}
              className={`flex items-center gap-1 rounded-md px-2.5 py-1 transition-all ${
                activeTab === "training"
                  ? "bg-white font-bold text-purple-600 shadow-sm dark:bg-slate-800 dark:text-purple-400"
                  : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
              }`}
            >
              <Activity className="h-3 w-3" />
              <span>Data Training</span>
              {!hasTraining && <span className="text-[9px] opacity-60">(kosong)</span>}
            </button>
          </div>
        </div>

        {/* Baris Kontrol Parameter & Tipe Visualisasi */}
        <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3 dark:border-slate-800">
          {/* Ceklis Pill Parameter */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 mr-1">
              Parameter Aktif:
            </span>
            {["GHI", "Ta", "RH", "UV_B", "wind_speed"].map((param) => {
              const cfg = PARAM_CONFIGS[param];
              const isChecked = activePlotParams.includes(param);
              return (
                <button
                  key={param}
                  type="button"
                  onClick={() => toggleParam(param)}
                  className={`flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold transition-all active:scale-95 border ${
                    isChecked
                      ? "border-transparent text-white shadow-sm"
                      : "border-slate-200 bg-slate-50 text-slate-500 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400"
                  }`}
                  style={isChecked ? { backgroundColor: cfg.color } : {}}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      isChecked ? "bg-white" : "bg-slate-400 dark:bg-slate-500"
                    }`}
                  />
                  <span>{cfg.shortLabel}</span>
                  <span className="text-[9px] opacity-80">({cfg.unit})</span>
                </button>
              );
            })}
          </div>

          {/* Bentuk Visualisasi */}
          <div className="flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 p-1 text-xs dark:border-slate-800 dark:bg-slate-950">
            <span className="text-[10px] font-semibold text-slate-500 px-1.5">Bentuk:</span>
            {(["line", "area", "bar"] as VisualType[]).map((vType) => (
              <button
                key={vType}
                type="button"
                onClick={() => onVisualTypeChange(vType)}
                className={`rounded px-2 py-0.5 text-[11px] font-semibold capitalize transition-all ${
                  visualType === vType
                    ? "bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-slate-100"
                    : "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
                }`}
              >
                {vType === "line" ? "Garis" : vType === "area" ? "Area" : "Batang"}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Tampilan Panel Grafik Sesuai Tab Terpilih */}
      <div className="flex flex-col gap-4">
        {/* Panel Open-Meteo */}
        {(activeTab === "all" || activeTab === "open-meteo") && hasOpenMeteo && openMeteoData && (
          <SingleSourceChartCard
            title="Open-Meteo Reanalysis ERA5"
            badge="Resolusi ~0.1° (9 km) · Presisi Tinggi"
            sourceName="Open-Meteo"
            icon={<CloudSun className="h-4 w-4 text-sky-500" />}
            badgeClass="border-sky-500/20 bg-sky-500/10 text-sky-700 dark:text-sky-300"
            data={openMeteoData}
            activePlotParams={activePlotParams}
            visualType={visualType}
            gridStroke={gridStroke}
            axisStroke={axisStroke}
            isDark={isDark}
          />
        )}
        {activeTab === "open-meteo" && !hasOpenMeteo && (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-sky-300 bg-sky-50/50 p-8 text-center dark:border-sky-800/60 dark:bg-sky-950/20">
            <CloudSun className="mb-2 h-8 w-8 text-sky-500" />
            <h4 className="text-sm font-semibold text-slate-800 dark:text-slate-200">
              Data Open-Meteo Belum Diambil
            </h4>
            <p className="mt-1 max-w-sm text-xs text-slate-500 dark:text-slate-400">
              Silakan ambil dataset Open-Meteo pada Step 2 (Dataset Spasial) untuk melihat grafik telemetri resolusi tinggi.
            </p>
            <button
              onClick={onNavigateToData}
              type="button"
              className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-sky-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-sky-500"
            >
              <span>Ambil Data di Step 2</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        {/* Panel NASA POWER */}
        {(activeTab === "all" || activeTab === "nasa-power") && hasNasa && nasaData && (
          <SingleSourceChartCard
            title="NASA POWER (Langley Research Center)"
            badge="Resolusi ~0.5° (50 km) · Satelit Multi-Dekade"
            sourceName="NASA POWER"
            icon={<Globe className="h-4 w-4 text-amber-500" />}
            badgeClass="border-amber-500/20 bg-amber-500/10 text-amber-700 dark:text-amber-300"
            data={nasaData}
            activePlotParams={activePlotParams}
            visualType={visualType}
            gridStroke={gridStroke}
            axisStroke={axisStroke}
            isDark={isDark}
          />
        )}
        {activeTab === "nasa-power" && !hasNasa && (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-amber-300 bg-amber-50/50 p-8 text-center dark:border-amber-800/60 dark:bg-amber-950/20">
            <Globe className="mb-2 h-8 w-8 text-amber-500" />
            <h4 className="text-sm font-semibold text-slate-800 dark:text-slate-200">
              Data NASA POWER Belum Diambil
            </h4>
            <p className="mt-1 max-w-sm text-xs text-slate-500 dark:text-slate-400">
              Silakan ambil dataset NASA POWER pada Step 2 (Dataset Spasial) untuk melihat grafik observasi satelit.
            </p>
            <button
              onClick={onNavigateToData}
              type="button"
              className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-amber-500"
            >
              <span>Ambil Data di Step 2</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        {/* Panel BMKG */}
        {(activeTab === "all" || activeTab === "bmkg") && hasBmkg && bmkgData && (
          <SingleSourceChartCard
            title="BMKG Data Terbuka Indonesia"
            badge="Resolusi ADM4 · Sensor Ground-Truth"
            sourceName="BMKG"
            icon={<Radio className="h-4 w-4 text-emerald-500" />}
            badgeClass="border-emerald-500/20 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
            data={bmkgData}
            activePlotParams={activePlotParams.filter((p) => p !== "GHI" && p !== "UV_B")}
            visualType={visualType}
            gridStroke={gridStroke}
            axisStroke={axisStroke}
            isDark={isDark}
          />
        )}
        {activeTab === "bmkg" && !hasBmkg && (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-emerald-300 bg-emerald-50/50 p-8 text-center dark:border-emerald-800/60 dark:bg-emerald-950/20">
            <Radio className="mb-2 h-8 w-8 text-emerald-500" />
            <h4 className="text-sm font-semibold text-slate-800 dark:text-slate-200">
              Data BMKG Belum Diambil
            </h4>
            <p className="mt-1 max-w-sm text-xs text-slate-500 dark:text-slate-400">
              Silakan ambil dataset BMKG tingkat kecamatan/desa pada Step 2 (Dataset Spasial).
            </p>
            <button
              onClick={onNavigateToData}
              type="button"
              className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-500"
            >
              <span>Ambil Data di Step 2</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        {/* Panel Data Training */}
        {(activeTab === "all" || activeTab === "training") && hasTraining && trainingData && (
          <SingleSourceChartCard
            title="Data Runtun Waktu Pelatihan Model (Engineering Features)"
            badge="Dataset Input Model XGBoost & Faiman"
            sourceName="Data Training"
            icon={<Activity className="h-4 w-4 text-purple-500" />}
            badgeClass="border-purple-500/20 bg-purple-500/10 text-purple-700 dark:text-purple-300"
            data={trainingData}
            activePlotParams={activePlotParams}
            visualType={visualType}
            gridStroke={gridStroke}
            axisStroke={axisStroke}
            isDark={isDark}
          />
        )}
        {activeTab === "training" && !hasTraining && (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-purple-300 bg-purple-50/50 p-8 text-center dark:border-purple-800/60 dark:bg-purple-950/20">
            <Activity className="mb-2 h-8 w-8 text-purple-500" />
            <h4 className="text-sm font-semibold text-slate-800 dark:text-slate-200">
              Data Training Belum Dijalankan
            </h4>
            <p className="mt-1 max-w-sm text-xs text-slate-500 dark:text-slate-400">
              Silakan latih model pada Step 3 (Model Training) untuk menghasilkan data runtun waktu rekayasa fitur.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

// =============================================================================
// SUBKOMPONEN KARTU GRAFIK TUNGGAL (DUAL Y-AXIS, STATISTIK RINGKASAN, RESPONSIVE)
// =============================================================================
function SingleSourceChartCard({
  title,
  badge,
  sourceName,
  icon,
  badgeClass,
  data,
  activePlotParams,
  visualType,
  gridStroke,
  axisStroke,
  isDark,
}: {
  title: string;
  badge: string;
  sourceName: string;
  icon: React.ReactNode;
  badgeClass: string;
  data: LocationDataResponse;
  activePlotParams: string[];
  visualType: VisualType;
  gridStroke: string;
  axisStroke: string;
  isDark: boolean;
}) {
  const points = data.rows.filter((row) =>
    activePlotParams.some((param) => typeof row[param] === "number")
  );

  // Deteksi rentang multi-tahun untuk penyesuaian label sumbu X
  const firstYear = points[0]?.timestamp ? String(points[0].timestamp).slice(0, 4) : "";
  const lastYear = points[points.length - 1]?.timestamp ? String(points[points.length - 1].timestamp).slice(0, 4) : "";
  const isMultiYear = Boolean(firstYear && lastYear && firstYear !== lastYear);

  const formatTick = (val: any) => {
    if (typeof val !== "string") return String(val);
    if (isMultiYear) {
      if (val.length === 7) return `${val.slice(5)}/'${val.slice(2, 4)}`;
      if (val.length >= 10) return `'${val.slice(2, 4)}-${val.slice(5, 10)}`;
    }
    return val.length >= 10 ? val.slice(5) : val;
  };

  // Sampling data adaptif agar visualisasi tetap responsif dan mencakup seluruh periode
  const maxVisualPoints = 120;
  const chartRows =
    points.length > maxVisualPoints
      ? points.filter((_, idx) => idx % Math.ceil(points.length / maxVisualPoints) === 0)
      : points;

  const hasGhi = activePlotParams.includes("GHI");
  const hasOthers = activePlotParams.some((p) => p !== "GHI");
  const useDualAxis = hasGhi && hasOthers;

  // Hitung ringkasan statistik cepat
  const ghiVals = points.map((r) => r.GHI).filter((v): v is number => typeof v === "number");
  const taVals = points.map((r) => r.Ta).filter((v): v is number => typeof v === "number");
  const rhVals = points.map((r) => r.RH).filter((v): v is number => typeof v === "number");

  const avgGhi = ghiVals.length ? Math.round(ghiVals.reduce((a, b) => a + b, 0) / ghiVals.length) : null;
  const maxGhi = ghiVals.length ? Math.round(Math.max(...ghiVals)) : null;
  const avgTa = taVals.length ? (taVals.reduce((a, b) => a + b, 0) / taVals.length).toFixed(1) : null;
  const avgRh = rhVals.length ? Math.round(rhVals.reduce((a, b) => a + b, 0) / rhVals.length) : null;

  return (
    <div className="flex flex-col rounded-xl border border-slate-200/90 bg-white p-4 shadow-sm transition-colors duration-200 dark:border-slate-800 dark:bg-slate-900 dark:shadow-xl">
      {/* Header Kartu */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3 dark:border-slate-800">
        <div className="flex items-center gap-2.5">
          <div className="grid h-8 w-8 place-items-center rounded-lg border border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-950">
            {icon}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">{title}</h3>
              <span className={`rounded px-1.5 py-0.2 font-mono text-[9px] font-bold border ${badgeClass}`}>
                {badge}
              </span>
            </div>
            <p className="text-[10px] text-slate-500 dark:text-slate-400">
              Total {data.rows.length} titik data observasi ({data.temporal_resolution})
            </p>
          </div>
        </div>

        {/* Stat Ribbon Ringkas */}
        <div className="flex items-center gap-3 text-[11px] font-mono">
          {avgGhi !== null && (
            <div className="flex items-center gap-1 text-amber-600 dark:text-amber-400">
              <Sun className="h-3 w-3" />
              <span>GHI: {avgGhi} W/m² (Maks {maxGhi})</span>
            </div>
          )}
          {avgTa !== null && (
            <div className="flex items-center gap-1 text-rose-600 dark:text-rose-400">
              <Thermometer className="h-3 w-3" />
              <span>Ta: {avgTa} °C</span>
            </div>
          )}
          {avgRh !== null && (
            <div className="flex items-center gap-1 text-sky-600 dark:text-sky-400">
              <Droplets className="h-3 w-3" />
              <span>RH: {avgRh}%</span>
            </div>
          )}
        </div>
      </div>

      {/* Render Grafik Recharts */}
      <div className="h-72 sm:h-80 w-full pt-3">
        <ResponsiveContainer width="100%" height="100%">
          {visualType === "area" ? (
            <AreaChart data={chartRows} margin={{ top: 10, right: useDualAxis ? 36 : 12, left: -10, bottom: 0 }}>
              <defs>
                {activePlotParams.map((param) => {
                  const cfg = PARAM_CONFIGS[param] || { color: "#f59e0b" };
                  return (
                    <linearGradient key={param} id={`grad-${param}-${sourceName}`} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={cfg.color} stopOpacity={0.35} />
                      <stop offset="95%" stopColor={cfg.color} stopOpacity={0.0} />
                    </linearGradient>
                  );
                })}
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} opacity={0.6} />
              <XAxis
                dataKey="timestamp"
                stroke={axisStroke}
                tick={{ fontSize: 9 }}
                minTickGap={24}
                tickFormatter={formatTick}
              />
              <YAxis
                yAxisId="left"
                stroke={axisStroke}
                tick={{ fontSize: 9 }}
                width={34}
                tickFormatter={(v) => Number(v).toFixed(0)}
              />
              {useDualAxis && (
                <YAxis
                  yAxisId="right"
                  orientation="right"
                  stroke="#f59e0b"
                  tick={{ fontSize: 9 }}
                  width={38}
                  unit=" W"
                  tickFormatter={(v) => Number(v).toFixed(0)}
                />
              )}
              <Tooltip content={<CustomChartTooltip isDark={isDark} />} />
              <Legend
                wrapperStyle={{ fontSize: "10px", paddingTop: "8px" }}
                formatter={(value) => {
                  const cfg = PARAM_CONFIGS[value];
                  return (
                    <span style={{ color: cfg?.color || (isDark ? "#cbd5e1" : "#475569"), fontWeight: 600 }}>
                      {cfg?.shortLabel || value}
                    </span>
                  );
                }}
              />
              {activePlotParams.map((param) => {
                const cfg = PARAM_CONFIGS[param] || { color: "#f59e0b" };
                const yAxisId = useDualAxis && param === "GHI" ? "right" : "left";
                return (
                  <Area
                    key={param}
                    yAxisId={yAxisId}
                    type="monotone"
                    dataKey={param}
                    name={param}
                    stroke={cfg.color}
                    fill={`url(#grad-${param}-${sourceName})`}
                    strokeWidth={2}
                    dot={false}
                  />
                );
              })}
            </AreaChart>
          ) : visualType === "bar" ? (
            <BarChart data={chartRows} margin={{ top: 10, right: useDualAxis ? 36 : 12, left: -10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} opacity={0.6} />
              <XAxis
                dataKey="timestamp"
                stroke={axisStroke}
                tick={{ fontSize: 9 }}
                minTickGap={24}
                tickFormatter={formatTick}
              />
              <YAxis
                yAxisId="left"
                stroke={axisStroke}
                tick={{ fontSize: 9 }}
                width={34}
                tickFormatter={(v) => Number(v).toFixed(0)}
              />
              {useDualAxis && (
                <YAxis
                  yAxisId="right"
                  orientation="right"
                  stroke="#f59e0b"
                  tick={{ fontSize: 9 }}
                  width={38}
                  unit=" W"
                  tickFormatter={(v) => Number(v).toFixed(0)}
                />
              )}
              <Tooltip content={<CustomChartTooltip isDark={isDark} />} />
              <Legend
                wrapperStyle={{ fontSize: "10px", paddingTop: "8px" }}
                formatter={(value) => {
                  const cfg = PARAM_CONFIGS[value];
                  return (
                    <span style={{ color: cfg?.color || (isDark ? "#cbd5e1" : "#475569"), fontWeight: 600 }}>
                      {cfg?.shortLabel || value}
                    </span>
                  );
                }}
              />
              {activePlotParams.map((param) => {
                const cfg = PARAM_CONFIGS[param] || { color: "#f59e0b" };
                const yAxisId = useDualAxis && param === "GHI" ? "right" : "left";
                return (
                  <Bar
                    key={param}
                    yAxisId={yAxisId}
                    dataKey={param}
                    name={param}
                    fill={cfg.color}
                    radius={[2, 2, 0, 0]}
                  />
                );
              })}
            </BarChart>
          ) : (
            <LineChart data={chartRows} margin={{ top: 10, right: useDualAxis ? 36 : 12, left: -10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} opacity={0.6} />
              <XAxis
                dataKey="timestamp"
                stroke={axisStroke}
                tick={{ fontSize: 9 }}
                minTickGap={24}
                tickFormatter={formatTick}
              />
              <YAxis
                yAxisId="left"
                stroke={axisStroke}
                tick={{ fontSize: 9 }}
                width={34}
                tickFormatter={(v) => Number(v).toFixed(0)}
              />
              {useDualAxis && (
                <YAxis
                  yAxisId="right"
                  orientation="right"
                  stroke="#f59e0b"
                  tick={{ fontSize: 9 }}
                  width={38}
                  unit=" W"
                  tickFormatter={(v) => Number(v).toFixed(0)}
                />
              )}
              <Tooltip content={<CustomChartTooltip isDark={isDark} />} />
              <Legend
                wrapperStyle={{ fontSize: "10px", paddingTop: "8px" }}
                formatter={(value) => {
                  const cfg = PARAM_CONFIGS[value];
                  return (
                    <span style={{ color: cfg?.color || (isDark ? "#cbd5e1" : "#475569"), fontWeight: 600 }}>
                      {cfg?.shortLabel || value}
                    </span>
                  );
                }}
              />
              {activePlotParams.map((param) => {
                const cfg = PARAM_CONFIGS[param] || { color: "#f59e0b" };
                const yAxisId = useDualAxis && param === "GHI" ? "right" : "left";
                return (
                  <Line
                    key={param}
                    yAxisId={yAxisId}
                    type="monotone"
                    dataKey={param}
                    name={param}
                    stroke={cfg.color}
                    strokeWidth={2}
                    dot={false}
                    activeDot={{ r: 4 }}
                  />
                );
              })}
            </LineChart>
          )}
        </ResponsiveContainer>
      </div>
    </div>
  );
}

// =============================================================================
// TOOLTIP KUSTOM REUSABLE
// =============================================================================
function CustomChartTooltip({ active, payload, label, isDark }: any) {
  if (!active || !payload || !payload.length) return null;
  return (
    <div className="rounded-lg border border-slate-200 bg-white/95 p-2.5 shadow-lg backdrop-blur-md text-[11px] dark:border-slate-800 dark:bg-slate-900/95">
      <div className="font-mono text-[10px] text-slate-500 dark:text-slate-400 mb-1.5 pb-1 border-b border-slate-100 dark:border-slate-800 font-semibold">
        {label}
      </div>
      <div className="flex flex-col gap-1">
        {payload.map((entry: any, idx: number) => {
          const paramKey = String(entry.dataKey ?? entry.name ?? idx);
          const cfg = PARAM_CONFIGS[paramKey];
          const val = typeof entry.value === "number" ? entry.value.toFixed(1) : entry.value;
          return (
            <div key={paramKey} className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.color }} />
                <span className="text-slate-700 dark:text-slate-300 font-medium">
                  {cfg?.shortLabel || entry.name}
                </span>
              </div>
              <span className="font-mono font-bold text-slate-900 dark:text-slate-100">
                {val} <span className="text-[9px] font-normal text-slate-400">{cfg?.unit}</span>
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

