"use client";

import React, { useState } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  RefreshCw,
  Globe,
  CloudSun,
  Radio,
  Layers,
  ChevronDown,
  ChevronUp,
  Download,
  AlertTriangle,
  Calendar,
  Clock,
  Sparkles,
  Info,
  CheckCircle2,
} from "lucide-react";
import type { BmkgDistrictOption, LocationDataResponse } from "@/services/api";
import type { TemporalResolution, VisualType } from "@/components/AnalysisSidebar";
import { useTheme } from "@/context/ThemeContext";

export interface SourceControlState {
  data: LocationDataResponse | null;
  isLoading: boolean;
  error: string | null;
  startDate: string;
  endDate: string;
  temporal: TemporalResolution;
  onStartDateChange: (val: string) => void;
  onEndDateChange: (val: string) => void;
  onTemporalChange: (val: TemporalResolution) => void;
  onFetch: () => void;
}

export interface BmkgControlState {
  data: LocationDataResponse | null;
  isLoading: boolean;
  error: string | null;
  districts: BmkgDistrictOption[];
  districtKey: string;
  adm4: string;
  locationsLoading: boolean;
  locationsError: string | null;
  onDistrictChange: (key: string) => void;
  onAdm4Change: (adm4: string) => void;
  onFetch: () => void;
}

interface MultiSourceDataViewProps {
  locationName: string;
  selectedParams: string[];
  nasaPower: SourceControlState;
  openMeteo: SourceControlState;
  bmkg: BmkgControlState;
  onFetchAll: () => void;
  isFetchingAll: boolean;
}

const PARAMETER_LABELS: Record<string, string> = {
  GHI: "Radiasi Global (GHI)",
  UV_B: "Indeks UV-B",
  Ta: "Suhu Udara (Ta)",
  RH: "Kelembapan (RH)",
  wind_speed: "Kecepatan Angin",
};

export function MultiSourceDataView({
  locationName,
  selectedParams,
  nasaPower,
  openMeteo,
  bmkg,
  onFetchAll,
  isFetchingAll,
}: MultiSourceDataViewProps) {
  const [activeTab, setActiveTab] = useState<"all" | "nasa-power" | "open-meteo" | "bmkg">("all");

  return (
    <div className="flex flex-col gap-4">
      {/* Top Header Card */}
      <div className="rounded-xl border border-slate-200/90 bg-white p-4 shadow-sm transition-colors duration-200 dark:border-slate-800 dark:bg-slate-900 dark:shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                Multi-Source Geospatial Telemetry
              </span>
              <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                Resolusi Sesuai Karakteristik API
              </span>
            </div>
            <h2 className="text-base font-bold tracking-tight text-slate-900 dark:text-slate-100">
              Dataset Spasial: {locationName}
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Pilihan resolusi temporal dan rentang periode disesuaikan secara presisi dengan arsitektur masing-masing API.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Tab Tampilan */}
            <div className="flex items-center rounded-lg border border-slate-200 bg-slate-100/80 p-0.5 text-xs font-medium dark:border-slate-800 dark:bg-slate-950">
              <button
                type="button"
                onClick={() => setActiveTab("all")}
                className={`rounded-md px-2.5 py-1 transition-all ${
                  activeTab === "all"
                    ? "bg-white font-bold text-slate-900 shadow-sm dark:bg-slate-800 dark:text-slate-100"
                    : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
                }`}
              >
                Bandingkan 3 Panel
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("nasa-power")}
                className={`rounded-md px-2.5 py-1 transition-all ${
                  activeTab === "nasa-power"
                    ? "bg-white font-bold text-amber-600 shadow-sm dark:bg-slate-800 dark:text-amber-400"
                    : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
                }`}
              >
                NASA POWER
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("open-meteo")}
                className={`rounded-md px-2.5 py-1 transition-all ${
                  activeTab === "open-meteo"
                    ? "bg-white font-bold text-sky-600 shadow-sm dark:bg-slate-800 dark:text-sky-400"
                    : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
                }`}
              >
                Open-Meteo
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("bmkg")}
                className={`rounded-md px-2.5 py-1 transition-all ${
                  activeTab === "bmkg"
                    ? "bg-white font-bold text-emerald-600 shadow-sm dark:bg-slate-800 dark:text-emerald-400"
                    : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
                }`}
              >
                BMKG
              </button>
            </div>

            {/* Tombol Ambil Semua Sekaligus */}
            <button
              type="button"
              onClick={onFetchAll}
              disabled={isFetchingAll}
              className="flex items-center gap-1.5 rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-bold text-slate-950 shadow-sm transition-all hover:bg-amber-400 active:scale-95 disabled:opacity-50"
              title="Ambil data dari NASA POWER, Open-Meteo, dan BMKG secara paralel"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${isFetchingAll ? "animate-spin" : ""}`} />
              <span>Ambil Semua Data</span>
            </button>
          </div>
        </div>
      </div>

      {/* Grid Kartu Sumber Mandiri */}
      <div
        className={`grid gap-4 ${
          activeTab === "all" ? "grid-cols-1 xl:grid-cols-3" : "grid-cols-1"
        }`}
      >
        {/* Panel 1: NASA POWER */}
        {(activeTab === "all" || activeTab === "nasa-power") && (
          <NasaPowerCard
            state={nasaPower}
            selectedParams={selectedParams}
          />
        )}

        {/* Panel 2: Open-Meteo */}
        {(activeTab === "all" || activeTab === "open-meteo") && (
          <OpenMeteoCard
            state={openMeteo}
            selectedParams={selectedParams}
          />
        )}

        {/* Panel 3: BMKG Data Terbuka */}
        {(activeTab === "all" || activeTab === "bmkg") && (
          <BmkgSourceCard
            state={bmkg}
            selectedParams={selectedParams}
          />
        )}
      </div>
    </div>
  );
}

// =============================================================================
// 1. PANEL NASA POWER: Disesuaikan dengan Karakteristik NASA Langley Research Center
// Resolusi Asli: Harian (Daily), Bulanan (Monthly Climatology), Jam-jaman (Hourly)
// =============================================================================
function NasaPowerCard({
  state,
  selectedParams,
}: {
  state: SourceControlState;
  selectedParams: string[];
}) {
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === "dark";

  const [visualType, setVisualType] = useState<VisualType>("line");
  const availableParams = selectedParams.length > 0 ? selectedParams : ["GHI", "Ta", "RH"];
  const [activeParam, setActiveParam] = useState<string>(availableParams[0] || "GHI");
  const [showTable, setShowTable] = useState(false);

  const validParam = availableParams.includes(activeParam) ? activeParam : availableParams[0] || "GHI";
  const points = state.data?.rows?.filter((row) => typeof row[validParam] === "number") ?? [];
  const chartRows =
    points.length > 30
      ? points.filter((_, idx) => idx % Math.ceil(points.length / 30) === 0)
      : points;

  const numericValues = points.map((p) => Number(p[validParam])).filter(Number.isFinite);
  const avgVal = numericValues.length ? (numericValues.reduce((a, b) => a + b, 0) / numericValues.length).toFixed(1) : "-";
  const maxVal = numericValues.length ? Math.max(...numericValues).toFixed(1) : "-";
  const minVal = numericValues.length ? Math.min(...numericValues).toFixed(1) : "-";

  const gridStroke = isDark ? "#1e293b" : "#e2e8f0";
  const axisStroke = isDark ? "#64748b" : "#94a3b8";

  const exportCsv = () => {
    if (!state.data?.rows?.length) return;
    const headers = Object.keys(state.data.rows[0]);
    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...state.data.rows.map((row) => headers.map((h) => JSON.stringify(row[h] ?? "")).join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `nasa_power_data.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="flex flex-col rounded-xl border border-slate-200/90 bg-white p-4 shadow-sm transition-colors duration-200 dark:border-slate-800 dark:bg-slate-900 dark:shadow-xl">
      {/* Header Kartu NASA POWER */}
      <div className="flex items-start justify-between gap-2 border-b border-slate-200 pb-3 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <div className="grid h-8 w-8 place-items-center rounded-lg border border-amber-500/30 bg-amber-500/10 text-amber-500 dark:text-amber-400">
            <Globe className="h-4 w-4" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">NASA POWER</h3>
              <span className="rounded bg-amber-500/10 px-1.5 py-0.2 font-mono text-[9px] font-bold text-amber-700 dark:text-amber-300 border border-amber-500/20">
                Grid ~0.5° (50 km)
              </span>
            </div>
            <p className="text-[10px] text-slate-500 dark:text-slate-400">
              Satelit Global &amp; Multi-Decadal Climatology
            </p>
          </div>
        </div>

        {state.data && (
          <span className="rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-bold text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
            {state.data.rows.length} Titik
          </span>
        )}
      </div>

      {/* Kontrol Periode & Resolusi Khusus NASA POWER */}
      <div className="mt-3 flex flex-col gap-2.5 rounded-lg bg-slate-50 p-2.5 dark:bg-slate-950/70 border border-slate-200/80 dark:border-slate-800">
        <div className="grid grid-cols-2 gap-2">
          <label className="flex flex-col gap-1 text-[10px] font-semibold text-slate-600 dark:text-slate-400">
            <span className="flex items-center gap-1">
              <Calendar className="h-3 w-3" /> Tanggal Mulai
            </span>
            <input
              type="date"
              value={state.startDate}
              onChange={(e) => state.onStartDateChange(e.target.value)}
              className="h-8 rounded-md border border-slate-300 bg-white px-2 text-[11px] text-slate-800 focus:outline-none focus:ring-1 focus:ring-amber-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            />
          </label>

          <label className="flex flex-col gap-1 text-[10px] font-semibold text-slate-600 dark:text-slate-400">
            <span className="flex items-center gap-1">
              <Calendar className="h-3 w-3" /> Tanggal Akhir
            </span>
            <input
              type="date"
              value={state.endDate}
              onChange={(e) => state.onEndDateChange(e.target.value)}
              className="h-8 rounded-md border border-slate-300 bg-white px-2 text-[11px] text-slate-800 focus:outline-none focus:ring-1 focus:ring-amber-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            />
          </label>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <label className="flex flex-col gap-1 text-[10px] font-semibold text-slate-600 dark:text-slate-400">
            <span className="flex items-center gap-1">
              <Clock className="h-3 w-3" /> Resolusi NASA POWER
            </span>
            <select
              value={state.temporal}
              onChange={(e) => state.onTemporalChange(e.target.value as TemporalResolution)}
              className="h-8 rounded-md border border-slate-300 bg-white px-2 text-[11px] text-slate-800 focus:outline-none focus:ring-1 focus:ring-amber-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 font-medium"
            >
              {/* Opsi resolusi asli NASA POWER */}
              <option value="daily">Harian · Native NASA Daily</option>
              <option value="monthly">Bulanan · Native Climatology</option>
              <option value="hourly">Jam-jaman · Native Hourly</option>
              {/* Opsi agregasi turunan */}
              <option value="yearly">Tahunan · Multi-Tahun</option>
              <option value="weekly">Mingguan · Agregasi 7-Hari</option>
            </select>
          </label>

          <label className="flex flex-col gap-1 text-[10px] font-semibold text-slate-600 dark:text-slate-400">
            <span>Visualisasi Grafik</span>
            <select
              value={visualType}
              onChange={(e) => setVisualType(e.target.value as VisualType)}
              className="h-8 rounded-md border border-slate-300 bg-white px-2 text-[11px] text-slate-800 focus:outline-none focus:ring-1 focus:ring-amber-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            >
              <option value="line">Plot Garis (Line)</option>
              <option value="area">Area Spektrum</option>
              <option value="bar">Diagram Batang</option>
            </select>
          </label>
        </div>

        <div className="flex items-center justify-between text-[10px] text-slate-500 dark:text-slate-400 px-0.5">
          <span>Karakteristik: Evaluasi radiasi multi-dekade global</span>
          <span className="font-mono text-amber-600 dark:text-amber-400 font-bold">LaRC API v2</span>
        </div>

        {/* Tombol Ambil Data NASA POWER */}
        <button
          type="button"
          onClick={state.onFetch}
          disabled={state.isLoading}
          className="flex h-9 w-full items-center justify-center gap-1.5 rounded-md bg-amber-500 font-bold text-xs text-slate-950 shadow-sm transition-all hover:bg-amber-400 active:scale-98 disabled:opacity-50"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${state.isLoading ? "animate-spin" : ""}`} />
          <span>{state.isLoading ? "Menghubungi NASA POWER..." : "Ambil Data NASA POWER"}</span>
        </button>
      </div>

      {/* Error State */}
      {state.error && (
        <div className="mt-2.5 rounded-lg border border-red-500/30 bg-red-500/10 p-2.5 text-[11px] text-red-700 dark:text-red-300">
          <div className="flex items-center gap-1 font-bold mb-0.5">
            <AlertTriangle className="h-3 w-3 text-red-500" />
            <span>Gagal Memuat NASA POWER:</span>
          </div>
          {state.error}
        </div>
      )}

      {/* Catatan Khusus NASA POWER jika ada */}
      {state.data?.note && (
        <div className="mt-2 flex items-start gap-1.5 rounded-md bg-amber-500/10 p-2 text-[10px] text-amber-700 dark:text-amber-300 border border-amber-500/20">
          <Info className="h-3.5 w-3.5 shrink-0 mt-0.5" />
          <span>{state.data.note}</span>
        </div>
      )}

      {/* Grafik & Hasil Data */}
      {state.data ? (
        <div className="mt-3 flex flex-col gap-2">
          {/* Selector Parameter Aktif & Stat Chips */}
          <div className="flex flex-wrap items-center justify-between gap-1.5 border-b border-slate-200 pb-2 dark:border-slate-800">
            <div className="flex items-center gap-1">
              <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">Parameter:</span>
              <select
                value={validParam}
                onChange={(e) => setActiveParam(e.target.value)}
                className="h-6 rounded border border-slate-300 bg-white px-1.5 text-[10px] font-bold text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
              >
                {availableParams.map((param) => (
                  <option key={param} value={param}>
                    {PARAMETER_LABELS[param] || param}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-2 font-mono text-[10px] text-slate-600 dark:text-slate-400">
              <span>Avg: <strong className="text-amber-600 dark:text-amber-400">{avgVal}</strong></span>
              <span>Max: <strong>{maxVal}</strong></span>
              <span>Min: <strong>{minVal}</strong></span>
            </div>
          </div>

          {/* Area Render Grafik Recharts */}
          <div className="h-52 w-full pt-1">
            <ResponsiveContainer width="100%" height="100%">
              {visualType === "area" ? (
                <AreaChart data={chartRows} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
                  <XAxis dataKey="timestamp" stroke={axisStroke} tick={{ fontSize: 9 }} />
                  <YAxis stroke={axisStroke} tick={{ fontSize: 9 }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: isDark ? "#0f172a" : "#ffffff",
                      borderColor: isDark ? "#334155" : "#cbd5e1",
                      fontSize: "10px",
                      borderRadius: "6px",
                    }}
                  />
                  <Area type="monotone" dataKey={validParam} stroke="#f59e0b" fill="#f59e0b" fillOpacity={0.2} />
                </AreaChart>
              ) : visualType === "bar" ? (
                <BarChart data={chartRows} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
                  <XAxis dataKey="timestamp" stroke={axisStroke} tick={{ fontSize: 9 }} />
                  <YAxis stroke={axisStroke} tick={{ fontSize: 9 }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: isDark ? "#0f172a" : "#ffffff",
                      borderColor: isDark ? "#334155" : "#cbd5e1",
                      fontSize: "10px",
                      borderRadius: "6px",
                    }}
                  />
                  <Bar dataKey={validParam} fill="#f59e0b" radius={[3, 3, 0, 0]} />
                </BarChart>
              ) : (
                <LineChart data={chartRows} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
                  <XAxis dataKey="timestamp" stroke={axisStroke} tick={{ fontSize: 9 }} />
                  <YAxis stroke={axisStroke} tick={{ fontSize: 9 }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: isDark ? "#0f172a" : "#ffffff",
                      borderColor: isDark ? "#334155" : "#cbd5e1",
                      fontSize: "10px",
                      borderRadius: "6px",
                    }}
                  />
                  <Line type="monotone" dataKey={validParam} stroke="#f59e0b" strokeWidth={2} dot={false} />
                </LineChart>
              )}
            </ResponsiveContainer>
          </div>

          {/* Toggle Pratinjau Tabel & Download */}
          <div className="flex items-center justify-between pt-1 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setShowTable((prev) => !prev)}
              className="flex items-center gap-1 text-[10px] font-semibold text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
            >
              {showTable ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
              <span>{showTable ? "Sembunyikan Tabel" : "Pratinjau Tabel"}</span>
            </button>

            <button
              type="button"
              onClick={exportCsv}
              className="flex items-center gap-1 text-[10px] font-semibold text-amber-600 hover:text-amber-700 dark:text-amber-400 dark:hover:text-amber-300"
            >
              <Download className="h-3 w-3" />
              <span>Ekspor CSV</span>
            </button>
          </div>

          {showTable && state.data.rows.length > 0 && (
            <div className="mt-1 max-h-40 overflow-auto rounded border border-slate-200 dark:border-slate-800 text-[10px]">
              <table className="w-full text-left">
                <thead className="sticky top-0 bg-slate-100 dark:bg-slate-950 font-bold">
                  <tr>
                    {Object.keys(state.data.rows[0]).slice(0, 5).map((col) => (
                      <th key={col} className="p-1.5 border-b border-slate-200 dark:border-slate-800">
                        {col}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {state.data.rows.slice(0, 50).map((r, i) => (
                    <tr key={i} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      {Object.keys(state.data!.rows[0]).slice(0, 5).map((col) => (
                        <td key={col} className="p-1.5 font-mono">
                          {r[col] ?? "-"}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : (
        <div className="mt-4 flex flex-col items-center justify-center rounded-lg border border-dashed border-slate-200 p-8 text-center dark:border-slate-800">
          <Globe className="h-6 w-6 text-slate-400 mb-1.5 opacity-60" />
          <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">Belum Ada Data NASA POWER</p>
          <p className="text-[10px] text-slate-400 max-w-[200px] mt-0.5">
            Pilih resolusi NASA POWER lalu klik tombol &ldquo;Ambil Data NASA POWER&rdquo;.
          </p>
        </div>
      )}
    </div>
  );
}

// =============================================================================
// 2. PANEL OPEN-METEO: Disesuaikan dengan Karakteristik ECMWF ERA5 Reanalysis
// Resolusi Asli: Jam-jaman (Hourly ERA5 Native), Harian (Daily Summary)
// =============================================================================
function OpenMeteoCard({
  state,
  selectedParams,
}: {
  state: SourceControlState;
  selectedParams: string[];
}) {
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === "dark";

  const [visualType, setVisualType] = useState<VisualType>("line");
  const availableParams = selectedParams.length > 0 ? selectedParams : ["GHI", "Ta", "RH"];
  const [activeParam, setActiveParam] = useState<string>(availableParams[0] || "GHI");
  const [showTable, setShowTable] = useState(false);

  const validParam = availableParams.includes(activeParam) ? activeParam : availableParams[0] || "GHI";
  const points = state.data?.rows?.filter((row) => typeof row[validParam] === "number") ?? [];
  const chartRows =
    points.length > 30
      ? points.filter((_, idx) => idx % Math.ceil(points.length / 30) === 0)
      : points;

  const numericValues = points.map((p) => Number(p[validParam])).filter(Number.isFinite);
  const avgVal = numericValues.length ? (numericValues.reduce((a, b) => a + b, 0) / numericValues.length).toFixed(1) : "-";
  const maxVal = numericValues.length ? Math.max(...numericValues).toFixed(1) : "-";
  const minVal = numericValues.length ? Math.min(...numericValues).toFixed(1) : "-";

  const gridStroke = isDark ? "#1e293b" : "#e2e8f0";
  const axisStroke = isDark ? "#64748b" : "#94a3b8";

  const exportCsv = () => {
    if (!state.data?.rows?.length) return;
    const headers = Object.keys(state.data.rows[0]);
    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...state.data.rows.map((row) => headers.map((h) => JSON.stringify(row[h] ?? "")).join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `open_meteo_era5_data.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="flex flex-col rounded-xl border border-slate-200/90 bg-white p-4 shadow-sm transition-colors duration-200 dark:border-slate-800 dark:bg-slate-900 dark:shadow-xl">
      {/* Header Kartu Open-Meteo */}
      <div className="flex items-start justify-between gap-2 border-b border-slate-200 pb-3 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <div className="grid h-8 w-8 place-items-center rounded-lg border border-sky-500/30 bg-sky-500/10 text-sky-500 dark:text-sky-400">
            <CloudSun className="h-4 w-4" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">Open-Meteo</h3>
              <span className="rounded bg-sky-500/10 px-1.5 py-0.2 font-mono text-[9px] font-bold text-sky-700 dark:text-sky-300 border border-sky-500/20">
                Grid ~0.1° (11 km)
              </span>
            </div>
            <p className="text-[10px] text-slate-500 dark:text-slate-400">
              ECMWF ERA5 Reanalysis Jam-jaman Berpresisi Tinggi
            </p>
          </div>
        </div>

        {state.data && (
          <span className="rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-bold text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
            {state.data.rows.length} Titik
          </span>
        )}
      </div>

      {/* Kontrol Periode & Resolusi Khusus Open-Meteo */}
      <div className="mt-3 flex flex-col gap-2.5 rounded-lg bg-slate-50 p-2.5 dark:bg-slate-950/70 border border-slate-200/80 dark:border-slate-800">
        <div className="grid grid-cols-2 gap-2">
          <label className="flex flex-col gap-1 text-[10px] font-semibold text-slate-600 dark:text-slate-400">
            <span className="flex items-center gap-1">
              <Calendar className="h-3 w-3" /> Tanggal Mulai
            </span>
            <input
              type="date"
              value={state.startDate}
              onChange={(e) => state.onStartDateChange(e.target.value)}
              className="h-8 rounded-md border border-slate-300 bg-white px-2 text-[11px] text-slate-800 focus:outline-none focus:ring-1 focus:ring-amber-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            />
          </label>

          <label className="flex flex-col gap-1 text-[10px] font-semibold text-slate-600 dark:text-slate-400">
            <span className="flex items-center gap-1">
              <Calendar className="h-3 w-3" /> Tanggal Akhir
            </span>
            <input
              type="date"
              value={state.endDate}
              onChange={(e) => state.onEndDateChange(e.target.value)}
              className="h-8 rounded-md border border-slate-300 bg-white px-2 text-[11px] text-slate-800 focus:outline-none focus:ring-1 focus:ring-amber-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            />
          </label>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <label className="flex flex-col gap-1 text-[10px] font-semibold text-slate-600 dark:text-slate-400">
            <span className="flex items-center gap-1">
              <Clock className="h-3 w-3" /> Resolusi Open-Meteo
            </span>
            <select
              value={state.temporal}
              onChange={(e) => state.onTemporalChange(e.target.value as TemporalResolution)}
              className="h-8 rounded-md border border-slate-300 bg-white px-2 text-[11px] text-slate-800 focus:outline-none focus:ring-1 focus:ring-amber-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 font-medium"
            >
              {/* Opsi resolusi asli Open-Meteo ERA5 */}
              <option value="hourly">Jam-jaman · Native ERA5 Hourly</option>
              <option value="daily">Harian · Native Daily Aggregation</option>
              {/* Opsi agregasi lanjutan */}
              <option value="weekly">Mingguan · Agregasi Runtun</option>
              <option value="monthly">Bulanan · Agregasi Runtun</option>
              <option value="yearly">Tahunan · Agregasi Runtun</option>
            </select>
          </label>

          <label className="flex flex-col gap-1 text-[10px] font-semibold text-slate-600 dark:text-slate-400">
            <span>Visualisasi Grafik</span>
            <select
              value={visualType}
              onChange={(e) => setVisualType(e.target.value as VisualType)}
              className="h-8 rounded-md border border-slate-300 bg-white px-2 text-[11px] text-slate-800 focus:outline-none focus:ring-1 focus:ring-amber-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            >
              <option value="line">Plot Garis (Line)</option>
              <option value="area">Area Spektrum</option>
              <option value="bar">Diagram Batang</option>
            </select>
          </label>
        </div>

        <div className="flex items-center justify-between text-[10px] text-slate-500 dark:text-slate-400 px-0.5">
          <span>Karakteristik: Resolusi spasial tinggi untuk profil termal</span>
          <span className="font-mono text-sky-600 dark:text-sky-400 font-bold">ERA5 Archive</span>
        </div>

        {/* Tombol Ambil Data Open-Meteo */}
        <button
          type="button"
          onClick={state.onFetch}
          disabled={state.isLoading}
          className="flex h-9 w-full items-center justify-center gap-1.5 rounded-md bg-sky-500 font-bold text-xs text-slate-950 shadow-sm transition-all hover:bg-sky-400 active:scale-98 disabled:opacity-50"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${state.isLoading ? "animate-spin" : ""}`} />
          <span>{state.isLoading ? "Mengambil Data ERA5..." : "Ambil Data Open-Meteo"}</span>
        </button>
      </div>

      {/* Error State */}
      {state.error && (
        <div className="mt-2.5 rounded-lg border border-red-500/30 bg-red-500/10 p-2.5 text-[11px] text-red-700 dark:text-red-300">
          <div className="flex items-center gap-1 font-bold mb-0.5">
            <AlertTriangle className="h-3 w-3 text-red-500" />
            <span>Gagal Memuat Open-Meteo:</span>
          </div>
          {state.error}
        </div>
      )}

      {/* Grafik & Hasil Data */}
      {state.data ? (
        <div className="mt-3 flex flex-col gap-2">
          {/* Selector Parameter Aktif & Stat Chips */}
          <div className="flex flex-wrap items-center justify-between gap-1.5 border-b border-slate-200 pb-2 dark:border-slate-800">
            <div className="flex items-center gap-1">
              <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">Parameter:</span>
              <select
                value={validParam}
                onChange={(e) => setActiveParam(e.target.value)}
                className="h-6 rounded border border-slate-300 bg-white px-1.5 text-[10px] font-bold text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
              >
                {availableParams.map((param) => (
                  <option key={param} value={param}>
                    {PARAMETER_LABELS[param] || param}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-2 font-mono text-[10px] text-slate-600 dark:text-slate-400">
              <span>Avg: <strong className="text-sky-600 dark:text-sky-400">{avgVal}</strong></span>
              <span>Max: <strong>{maxVal}</strong></span>
              <span>Min: <strong>{minVal}</strong></span>
            </div>
          </div>

          {/* Area Render Grafik Recharts */}
          <div className="h-52 w-full pt-1">
            <ResponsiveContainer width="100%" height="100%">
              {visualType === "area" ? (
                <AreaChart data={chartRows} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
                  <XAxis dataKey="timestamp" stroke={axisStroke} tick={{ fontSize: 9 }} />
                  <YAxis stroke={axisStroke} tick={{ fontSize: 9 }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: isDark ? "#0f172a" : "#ffffff",
                      borderColor: isDark ? "#334155" : "#cbd5e1",
                      fontSize: "10px",
                      borderRadius: "6px",
                    }}
                  />
                  <Area type="monotone" dataKey={validParam} stroke="#0284c7" fill="#0284c7" fillOpacity={0.2} />
                </AreaChart>
              ) : visualType === "bar" ? (
                <BarChart data={chartRows} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
                  <XAxis dataKey="timestamp" stroke={axisStroke} tick={{ fontSize: 9 }} />
                  <YAxis stroke={axisStroke} tick={{ fontSize: 9 }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: isDark ? "#0f172a" : "#ffffff",
                      borderColor: isDark ? "#334155" : "#cbd5e1",
                      fontSize: "10px",
                      borderRadius: "6px",
                    }}
                  />
                  <Bar dataKey={validParam} fill="#0284c7" radius={[3, 3, 0, 0]} />
                </BarChart>
              ) : (
                <LineChart data={chartRows} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
                  <XAxis dataKey="timestamp" stroke={axisStroke} tick={{ fontSize: 9 }} />
                  <YAxis stroke={axisStroke} tick={{ fontSize: 9 }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: isDark ? "#0f172a" : "#ffffff",
                      borderColor: isDark ? "#334155" : "#cbd5e1",
                      fontSize: "10px",
                      borderRadius: "6px",
                    }}
                  />
                  <Line type="monotone" dataKey={validParam} stroke="#0284c7" strokeWidth={2} dot={false} />
                </LineChart>
              )}
            </ResponsiveContainer>
          </div>

          {/* Toggle Pratinjau Tabel & Download */}
          <div className="flex items-center justify-between pt-1 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setShowTable((prev) => !prev)}
              className="flex items-center gap-1 text-[10px] font-semibold text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
            >
              {showTable ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
              <span>{showTable ? "Sembunyikan Tabel" : "Pratinjau Tabel"}</span>
            </button>

            <button
              type="button"
              onClick={exportCsv}
              className="flex items-center gap-1 text-[10px] font-semibold text-sky-600 hover:text-sky-700 dark:text-sky-400 dark:hover:text-sky-300"
            >
              <Download className="h-3 w-3" />
              <span>Ekspor CSV</span>
            </button>
          </div>

          {showTable && state.data.rows.length > 0 && (
            <div className="mt-1 max-h-40 overflow-auto rounded border border-slate-200 dark:border-slate-800 text-[10px]">
              <table className="w-full text-left">
                <thead className="sticky top-0 bg-slate-100 dark:bg-slate-950 font-bold">
                  <tr>
                    {Object.keys(state.data.rows[0]).slice(0, 5).map((col) => (
                      <th key={col} className="p-1.5 border-b border-slate-200 dark:border-slate-800">
                        {col}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {state.data.rows.slice(0, 50).map((r, i) => (
                    <tr key={i} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      {Object.keys(state.data!.rows[0]).slice(0, 5).map((col) => (
                        <td key={col} className="p-1.5 font-mono">
                          {r[col] ?? "-"}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : (
        <div className="mt-4 flex flex-col items-center justify-center rounded-lg border border-dashed border-slate-200 p-8 text-center dark:border-slate-800">
          <CloudSun className="h-6 w-6 text-slate-400 mb-1.5 opacity-60" />
          <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">Belum Ada Data Open-Meteo</p>
          <p className="text-[10px] text-slate-400 max-w-[200px] mt-0.5">
            Pilih resolusi ERA5 lalu klik tombol &ldquo;Ambil Data Open-Meteo&rdquo;.
          </p>
        </div>
      )}
    </div>
  );
}

// =============================================================================
// 3. PANEL BMKG: Disesuaikan dengan Karakteristik Sensor Terestrial Indonesia
// Karakteristik: Resolusi Asli HANYA Per 3 Jam (Prakiraan 72 Jam Forward BMKG ADM4)
// =============================================================================
function BmkgSourceCard({
  state,
  selectedParams,
}: {
  state: BmkgControlState;
  selectedParams: string[];
}) {
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === "dark";

  const [visualType, setVisualType] = useState<VisualType>("line");
  const bmkgAvailableParams = selectedParams.filter((p) => ["Ta", "RH", "wind_speed"].includes(p));
  const activeParams = bmkgAvailableParams.length > 0 ? bmkgAvailableParams : ["Ta", "RH", "wind_speed"];
  const [activeParam, setActiveParam] = useState<string>(activeParams[0] || "Ta");
  const [showTable, setShowTable] = useState(false);

  const validParam = activeParams.includes(activeParam) ? activeParam : activeParams[0] || "Ta";
  const points = state.data?.rows?.filter((row) => typeof row[validParam] === "number") ?? [];
  const chartRows = points;

  const numericValues = points.map((p) => Number(p[validParam])).filter(Number.isFinite);
  const avgVal = numericValues.length ? (numericValues.reduce((a, b) => a + b, 0) / numericValues.length).toFixed(1) : "-";
  const maxVal = numericValues.length ? Math.max(...numericValues).toFixed(1) : "-";
  const minVal = numericValues.length ? Math.min(...numericValues).toFixed(1) : "-";

  const selectedDistrict = state.districts.find((d) => d.key === state.districtKey);
  const selectedVillage = selectedDistrict?.villages.find((v) => v.adm4 === state.adm4);

  const gridStroke = isDark ? "#1e293b" : "#e2e8f0";
  const axisStroke = isDark ? "#64748b" : "#94a3b8";

  const exportCsv = () => {
    if (!state.data?.rows?.length) return;
    const headers = Object.keys(state.data.rows[0]);
    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...state.data.rows.map((row) => headers.map((h) => JSON.stringify(row[h] ?? "")).join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `bmkg_data.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="flex flex-col rounded-xl border border-slate-200/90 bg-white p-4 shadow-sm transition-colors duration-200 dark:border-slate-800 dark:bg-slate-900 dark:shadow-xl">
      {/* Header Kartu BMKG */}
      <div className="flex items-start justify-between gap-2 border-b border-slate-200 pb-3 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <div className="grid h-8 w-8 place-items-center rounded-lg border border-emerald-500/30 bg-emerald-500/10 text-emerald-500 dark:text-emerald-400">
            <Radio className="h-4 w-4" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">BMKG Indonesia</h3>
              <span className="rounded bg-emerald-500/10 px-1.5 py-0.2 font-mono text-[9px] font-bold text-emerald-700 dark:text-emerald-300 border border-emerald-500/20">
                Prakiraan 72 Jam
              </span>
            </div>
            <p className="text-[10px] text-slate-500 dark:text-slate-400">
              Sensor Terestrial Otomatis (AWS) Berbasis Kode Wilayah ADM4
            </p>
          </div>
        </div>

        {state.data && (
          <span className="rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-bold text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
            {state.data.rows.length} Titik Waktu
          </span>
        )}
      </div>

      {/* Kontrol Khusus BMKG: Menggunakan ADM4 Terestrial, BUKAN tanggal mundur/historis */}
      <div className="mt-3 flex flex-col gap-2.5 rounded-lg bg-slate-50 p-2.5 dark:bg-slate-950/70 border border-slate-200/80 dark:border-slate-800">
        {state.locationsLoading && (
          <p className="text-[10px] text-amber-600 dark:text-amber-400 font-medium animate-pulse">
            Mencari kecamatan &amp; desa terdekat dengan titik koordinat...
          </p>
        )}

        {state.locationsError && (
          <p className="text-[10px] text-red-600 dark:text-red-400 font-medium">
            {state.locationsError}
          </p>
        )}

        {!state.locationsLoading && state.districts.length > 0 && (
          <>
            <label className="flex flex-col gap-1 text-[10px] font-semibold text-slate-600 dark:text-slate-400">
              <span>Kecamatan Sekitar Titik Peta</span>
              <select
                value={state.districtKey}
                onChange={(e) => state.onDistrictChange(e.target.value)}
                className="h-8 rounded-md border border-slate-300 bg-white px-2 text-[11px] text-slate-800 focus:outline-none focus:ring-1 focus:ring-amber-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              >
                {state.districts.map((d) => (
                  <option key={d.key} value={d.key}>
                    {d.name} · {d.city}
                  </option>
                ))}
              </select>
            </label>

            <div className="grid grid-cols-2 gap-2">
              <label className="flex flex-col gap-1 text-[10px] font-semibold text-slate-600 dark:text-slate-400">
                <span>Desa / Kelurahan (ADM4)</span>
                <select
                  value={state.adm4}
                  onChange={(e) => state.onAdm4Change(e.target.value)}
                  className="h-8 rounded-md border border-slate-300 bg-white px-2 text-[11px] text-slate-800 focus:outline-none focus:ring-1 focus:ring-amber-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                >
                  {selectedDistrict?.villages.map((v) => (
                    <option key={v.adm4} value={v.adm4}>
                      {v.name} ({v.distance_km} km)
                    </option>
                  ))}
                </select>
              </label>

              <label className="flex flex-col gap-1 text-[10px] font-semibold text-slate-600 dark:text-slate-400">
                <span>Visualisasi Grafik</span>
                <select
                  value={visualType}
                  onChange={(e) => setVisualType(e.target.value as VisualType)}
                  className="h-8 rounded-md border border-slate-300 bg-white px-2 text-[11px] text-slate-800 focus:outline-none focus:ring-1 focus:ring-amber-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                >
                  <option value="line">Plot Garis (Line)</option>
                  <option value="area">Area Spektrum</option>
                  <option value="bar">Diagram Batang</option>
                </select>
              </label>
            </div>
          </>
        )}

        {/* Informasi Resolusi Spesifik BMKG */}
        <div className="rounded border border-emerald-500/20 bg-emerald-500/5 p-2 text-[10px] text-emerald-800 dark:text-emerald-300">
          <div className="flex items-center gap-1 font-bold">
            <Clock className="h-3 w-3" />
            <span>Resolusi Native BMKG: Per 3 Jam (Prakiraan 72 Jam ke Depan)</span>
          </div>
          <p className="mt-0.5 text-[9px] text-slate-600 dark:text-slate-400">
            {selectedDistrict ? `${selectedDistrict.city}, ${selectedDistrict.province}` : "Stasiun terestrial"}
            {selectedVillage ? ` · ${selectedVillage.name} (ADM4: ${selectedVillage.adm4})` : ""}
          </p>
        </div>

        {/* Tombol Ambil Data BMKG */}
        <button
          type="button"
          onClick={state.onFetch}
          disabled={state.isLoading || state.locationsLoading || !state.adm4}
          className="flex h-9 w-full items-center justify-center gap-1.5 rounded-md bg-emerald-500 font-bold text-xs text-slate-950 shadow-sm transition-all hover:bg-emerald-400 active:scale-98 disabled:opacity-50"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${state.isLoading ? "animate-spin" : ""}`} />
          <span>{state.isLoading ? "Mengambil Data BMKG..." : "Ambil Prakiraan BMKG (3 Hari)"}</span>
        </button>
      </div>

      {/* Error State */}
      {state.error && (
        <div className="mt-2.5 rounded-lg border border-red-500/30 bg-red-500/10 p-2.5 text-[11px] text-red-700 dark:text-red-300">
          <div className="flex items-center gap-1 font-bold mb-0.5">
            <AlertTriangle className="h-3 w-3 text-red-500" />
            <span>Gagal Memuat BMKG:</span>
          </div>
          {state.error}
        </div>
      )}

      {/* Catatan Khusus BMKG jika ada */}
      {state.data?.note && (
        <div className="mt-2 flex items-start gap-1.5 rounded-md bg-emerald-500/10 p-2 text-[10px] text-emerald-800 dark:text-emerald-300 border border-emerald-500/20">
          <Info className="h-3.5 w-3.5 shrink-0 mt-0.5" />
          <span>{state.data.note}</span>
        </div>
      )}

      {/* Grafik & Hasil Data */}
      {state.data ? (
        <div className="mt-3 flex flex-col gap-2">
          {/* Selector Parameter Aktif & Stat Chips */}
          <div className="flex flex-wrap items-center justify-between gap-1.5 border-b border-slate-200 pb-2 dark:border-slate-800">
            <div className="flex items-center gap-1">
              <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">Parameter:</span>
              <select
                value={validParam}
                onChange={(e) => setActiveParam(e.target.value)}
                className="h-6 rounded border border-slate-300 bg-white px-1.5 text-[10px] font-bold text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
              >
                {activeParams.map((param) => (
                  <option key={param} value={param}>
                    {PARAMETER_LABELS[param] || param}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-2 font-mono text-[10px] text-slate-600 dark:text-slate-400">
              <span>Avg: <strong className="text-emerald-600 dark:text-emerald-400">{avgVal}</strong></span>
              <span>Max: <strong>{maxVal}</strong></span>
              <span>Min: <strong>{minVal}</strong></span>
            </div>
          </div>

          {/* Area Render Grafik Recharts */}
          <div className="h-52 w-full pt-1">
            <ResponsiveContainer width="100%" height="100%">
              {visualType === "area" ? (
                <AreaChart data={chartRows} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
                  <XAxis dataKey="timestamp" stroke={axisStroke} tick={{ fontSize: 9 }} />
                  <YAxis stroke={axisStroke} tick={{ fontSize: 9 }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: isDark ? "#0f172a" : "#ffffff",
                      borderColor: isDark ? "#334155" : "#cbd5e1",
                      fontSize: "10px",
                      borderRadius: "6px",
                    }}
                  />
                  <Area type="monotone" dataKey={validParam} stroke="#10b981" fill="#10b981" fillOpacity={0.2} />
                </AreaChart>
              ) : visualType === "bar" ? (
                <BarChart data={chartRows} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
                  <XAxis dataKey="timestamp" stroke={axisStroke} tick={{ fontSize: 9 }} />
                  <YAxis stroke={axisStroke} tick={{ fontSize: 9 }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: isDark ? "#0f172a" : "#ffffff",
                      borderColor: isDark ? "#334155" : "#cbd5e1",
                      fontSize: "10px",
                      borderRadius: "6px",
                    }}
                  />
                  <Bar dataKey={validParam} fill="#10b981" radius={[3, 3, 0, 0]} />
                </BarChart>
              ) : (
                <LineChart data={chartRows} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
                  <XAxis dataKey="timestamp" stroke={axisStroke} tick={{ fontSize: 9 }} />
                  <YAxis stroke={axisStroke} tick={{ fontSize: 9 }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: isDark ? "#0f172a" : "#ffffff",
                      borderColor: isDark ? "#334155" : "#cbd5e1",
                      fontSize: "10px",
                      borderRadius: "6px",
                    }}
                  />
                  <Line type="monotone" dataKey={validParam} stroke="#10b981" strokeWidth={2} dot={false} />
                </LineChart>
              )}
            </ResponsiveContainer>
          </div>

          {/* Toggle Pratinjau Tabel & Download */}
          <div className="flex items-center justify-between pt-1 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setShowTable((prev) => !prev)}
              className="flex items-center gap-1 text-[10px] font-semibold text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
            >
              {showTable ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
              <span>{showTable ? "Sembunyikan Tabel" : "Pratinjau Tabel"}</span>
            </button>

            <button
              type="button"
              onClick={exportCsv}
              className="flex items-center gap-1 text-[10px] font-semibold text-emerald-600 hover:text-emerald-700 dark:text-emerald-400 dark:hover:text-emerald-300"
            >
              <Download className="h-3 w-3" />
              <span>Ekspor CSV</span>
            </button>
          </div>

          {showTable && state.data.rows.length > 0 && (
            <div className="mt-1 max-h-40 overflow-auto rounded border border-slate-200 dark:border-slate-800 text-[10px]">
              <table className="w-full text-left">
                <thead className="sticky top-0 bg-slate-100 dark:bg-slate-950 font-bold">
                  <tr>
                    {Object.keys(state.data.rows[0]).slice(0, 5).map((col) => (
                      <th key={col} className="p-1.5 border-b border-slate-200 dark:border-slate-800">
                        {col}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {state.data.rows.slice(0, 50).map((r, i) => (
                    <tr key={i} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      {Object.keys(state.data!.rows[0]).slice(0, 5).map((col) => (
                        <td key={col} className="p-1.5 font-mono">
                          {r[col] ?? "-"}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : (
        <div className="mt-4 flex flex-col items-center justify-center rounded-lg border border-dashed border-slate-200 p-8 text-center dark:border-slate-800">
          <Radio className="h-6 w-6 text-slate-400 mb-1.5 opacity-60" />
          <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">Belum Ada Data BMKG</p>
          <p className="text-[10px] text-slate-400 max-w-[200px] mt-0.5">
            Pilih desa/kelurahan ADM4 di atas lalu klik &ldquo;Ambil Prakiraan BMKG (3 Hari)&rdquo;.
          </p>
        </div>
      )}
    </div>
  );
}
