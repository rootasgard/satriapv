"use client";

import React, { useMemo, useState } from "react";
import {
  RefreshCw,
  Globe,
  CloudSun,
  Radio,
  Download,
  AlertTriangle,
  Calendar,
  Clock,
  Table as TableIcon,
  Search,
} from "lucide-react";
import type { BmkgDistrictOption, LocationDataResponse } from "@/services/api";
import type { TemporalResolution } from "@/components/AnalysisSidebar";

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

export interface ParamMeta {
  id: string;
  label: string;
  shortLabel: string;
  unit: string;
  color: string;
}

export const PARAM_CONFIGS: Record<string, ParamMeta> = {
  GHI: { id: "GHI", label: "Radiasi Global (GHI)", shortLabel: "GHI", unit: "W/m²", color: "#f59e0b" },
  Ta: { id: "Ta", label: "Suhu Udara (Ta)", shortLabel: "Suhu (Ta)", unit: "°C", color: "#ef4444" },
  RH: { id: "RH", label: "Kelembapan (RH)", shortLabel: "Kelembapan", unit: "%", color: "#0ea5e9" },
  UV_B: { id: "UV_B", label: "Indeks UV-B", shortLabel: "UV-B", unit: "Index", color: "#8b5cf6" },
  wind_speed: { id: "wind_speed", label: "Kecepatan Angin", shortLabel: "Angin", unit: "m/s", color: "#10b981" },
};

export function MultiSourceDataView({
  locationName,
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
      <div className="rounded-xl border border-slate-200/90 bg-white p-3 sm:p-4 shadow-sm transition-colors duration-200 dark:border-slate-800 dark:bg-slate-900 dark:shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-3">
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-mono text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                Dataset Spasial
              </span>
              <span className="rounded bg-slate-100 px-1.5 py-0.2 font-mono text-[9px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                Tabel Telemetri
              </span>
            </div>
            <h2 className="text-xs sm:text-base font-bold tracking-tight text-slate-900 dark:text-slate-100">
              Dataset: {locationName}
            </h2>
            <p className="mt-0.5 text-[10px] sm:text-xs text-slate-500 dark:text-slate-400">
              Data satelit &amp; terestrial NASA, Open-Meteo &amp; BMKG.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2 max-w-full">
            {/* Tab Tampilan */}
            <div className="flex items-center rounded-lg border border-slate-200 bg-slate-100/80 p-0.5 text-xs font-medium dark:border-slate-800 dark:bg-slate-950 overflow-x-auto max-w-full scrollbar-none">
              <button
                type="button"
                onClick={() => setActiveTab("all")}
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

          </div>
        </div>
        {/* Tombol utama dipusatkan agar mudah ditemukan pada semua breakpoint. */}
        <div className="mt-3 flex w-full justify-center border-t border-slate-100 pt-3 dark:border-slate-800">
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

      {/* Grid Kartu Tabel Sumber Mandiri */}
      <div
        className={`grid gap-4 ${
          activeTab === "all" ? "grid-cols-1 xl:grid-cols-3" : "grid-cols-1"
        }`}
      >
        {/* Panel 1: Open-Meteo */}
        {(activeTab === "all" || activeTab === "open-meteo") && (
          <OpenMeteoCard state={openMeteo} />
        )}

        {/* Panel 2: NASA POWER */}
        {(activeTab === "all" || activeTab === "nasa-power") && (
          <NasaPowerCard state={nasaPower} />
        )}

        {/* Panel 3: BMKG Data Terbuka */}
        {(activeTab === "all" || activeTab === "bmkg") && (
          <BmkgSourceCard state={bmkg} />
        )}
      </div>
    </div>
  );
}

// =============================================================================
// SUBKOMPONEN TABEL DATA REUSABLE (ANTISLOP-UI, SEARCH, PAGINASI, CSV EXPORT)
// =============================================================================
function SourceDataTable({
  data,
  sourceName,
}: {
  data: LocationDataResponse;
  sourceName: string;
}) {
  const [search, setSearch] = useState("");
  const [pageSize, setPageSize] = useState<number>(15);
  const [currentPage, setCurrentPage] = useState(1);

  // Filter baris berdasarkan pencarian
  const filteredRows = useMemo(() => {
    if (!search.trim()) return data.rows;
    const q = search.toLowerCase();
    return data.rows.filter((row) =>
      Object.values(row).some((val) => String(val ?? "").toLowerCase().includes(q))
    );
  }, [data.rows, search]);

  // Paginasi
  const totalPages = Math.max(1, Math.ceil(filteredRows.length / pageSize));
  const page = Math.min(currentPage, totalPages);
  const pagedRows = filteredRows.slice((page - 1) * pageSize, page * pageSize);

  // Deteksi kolom yang tersedia
  const allKeys = Object.keys(data.rows[0] || {});
  const displayCols = allKeys.filter((k) => k !== "condition");
  const hasCondition = allKeys.includes("condition");

  const exportCsv = () => {
    if (!data?.rows?.length) return;
    const headers = Object.keys(data.rows[0]);
    const csvContent =
      "data:text/csv;charset=utf-8," +
      [
        headers.join(","),
        ...data.rows.map((row) =>
          headers.map((h) => JSON.stringify(row[h] ?? "")).join(",")
        ),
      ].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute(
      "download",
      `${sourceName.toLowerCase().replace(/\s+/g, "_")}_data.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="flex flex-col gap-2 mt-3">
      {/* Toolbar Tabel: Search, Count, PageSize, Download */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs pt-1 border-t border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="absolute left-2 top-2 h-3 w-3 text-slate-400" />
            <input
              type="text"
              placeholder="Cari tanggal / nilai..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(1);
              }}
              className="h-7 w-32 sm:w-44 rounded-md border border-slate-200 bg-white pl-7 pr-2 text-[11px] text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-amber-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
            />
          </div>
          <span className="font-mono text-[10px] text-slate-500 dark:text-slate-400">
            {filteredRows.length} baris
          </span>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={pageSize}
            onChange={(e) => {
              setPageSize(Number(e.target.value));
              setCurrentPage(1);
            }}
            className="h-7 rounded-md border border-slate-200 bg-white px-1.5 text-[10px] text-slate-700 focus:outline-none focus:ring-1 focus:ring-amber-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
          >
            <option value={10}>10 / hal</option>
            <option value={15}>15 / hal</option>
            <option value={30}>30 / hal</option>
            <option value={50}>50 / hal</option>
          </select>

          <button
            type="button"
            onClick={exportCsv}
            className="flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-[10px] font-semibold text-slate-700 hover:bg-slate-100 hover:text-slate-900 dark:border-slate-800 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
            title="Unduh seluruh baris dataset dalam format CSV"
          >
            <Download className="h-3 w-3" />
            <span>Ekspor CSV</span>
          </button>
        </div>
      </div>

      {/* Tabel Scrollable */}
      <div className="max-h-80 overflow-auto rounded-lg border border-slate-200/90 dark:border-slate-800 text-[11px]">
        <table className="w-full text-left border-collapse">
          <thead className="sticky top-0 z-10 bg-slate-100 text-[10px] font-bold text-slate-700 dark:bg-slate-950 dark:text-slate-300">
            <tr>
              <th className="p-2 border-b border-slate-200 dark:border-slate-800 whitespace-nowrap">
                Waktu ({data.temporal_resolution})
              </th>
              {displayCols
                .filter((c) => c !== "timestamp")
                .map((col) => {
                  const cfg = PARAM_CONFIGS[col];
                  return (
                    <th
                      key={col}
                      className="p-2 border-b border-slate-200 dark:border-slate-800 whitespace-nowrap"
                    >
                      <span>{cfg?.shortLabel || col}</span>
                      {cfg?.unit && (
                        <span className="ml-1 text-[9px] font-normal opacity-70">
                          ({cfg.unit})
                        </span>
                      )}
                    </th>
                  );
                })}
              {hasCondition && (
                <th className="p-2 border-b border-slate-200 dark:border-slate-800 whitespace-nowrap">
                  Kondisi Cuaca
                </th>
              )}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-mono text-[10px]">
            {pagedRows.map((row, idx) => (
              <tr
                key={idx}
                className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
              >
                <td className="p-2 font-semibold text-slate-800 dark:text-slate-200 whitespace-nowrap">
                  {String(row.timestamp ?? "-")}
                </td>
                {displayCols
                  .filter((c) => c !== "timestamp")
                  .map((col) => {
                    const val = row[col];
                    return (
                      <td key={col} className="p-2 whitespace-nowrap">
                        {typeof val === "number" ? val.toFixed(1) : (val ?? "-")}
                      </td>
                    );
                  })}
                {hasCondition && (
                  <td className="p-2 font-sans font-medium text-slate-700 dark:text-slate-300 whitespace-nowrap">
                    {String(row.condition ?? "-")}
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Navigasi Paginasi */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between text-[10px] text-slate-500 dark:text-slate-400 pt-1">
          <span>
            Halaman {page} dari {totalPages} ({filteredRows.length} total baris)
          </span>
          <div className="flex items-center gap-1">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              className="rounded px-2 py-0.5 border border-slate-200 hover:bg-slate-100 dark:border-slate-800 dark:hover:bg-slate-800 disabled:opacity-40"
            >
              Sebelumnya
            </button>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              className="rounded px-2 py-0.5 border border-slate-200 hover:bg-slate-100 dark:border-slate-800 dark:hover:bg-slate-800 disabled:opacity-40"
            >
              Berikutnya
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// =============================================================================
// 1. PANEL OPEN-METEO CARD (TABEL SAJA)
// =============================================================================
function OpenMeteoCard({ state }: { state: SourceControlState }) {
  return (
    <div className="flex flex-col rounded-xl border border-slate-200/90 bg-white p-4 shadow-sm transition-colors duration-200 dark:border-slate-800 dark:bg-slate-900 dark:shadow-xl">
      <div className="flex items-start justify-between gap-2 border-b border-slate-200 pb-3 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <div className="grid h-8 w-8 place-items-center rounded-lg border border-sky-500/30 bg-sky-500/10 text-sky-500 dark:text-sky-400">
            <CloudSun className="h-4 w-4" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">Open-Meteo</h3>
              <span className="rounded bg-sky-500/10 px-1.5 py-0.2 font-mono text-[9px] font-bold text-sky-700 dark:text-sky-300 border border-sky-500/20">
                Grid ~0.1° (9 km)
              </span>
            </div>
            <p className="text-[10px] text-slate-500 dark:text-slate-400">
              ECMWF ERA5 High-Resolution Reanalysis
            </p>
          </div>
        </div>

        {state.data && (
          <span className="rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-bold text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
            {state.data.rows.length} Titik
          </span>
        )}
      </div>

      {/* Kontrol Periode & Resolusi */}
      <div className="mt-3 flex flex-col gap-2.5 rounded-lg bg-slate-50 p-2.5 dark:bg-slate-950/70 border border-slate-200/80 dark:border-slate-800">
        <div className="grid grid-cols-2 gap-2">
          <label className="flex flex-col gap-1 text-[10px] font-semibold text-slate-600 dark:text-slate-400">
            <span className="flex items-center gap-1">
              <Calendar className="h-3 w-3 text-sky-500" /> Tanggal Mulai
            </span>
            <input
              type="date"
              value={state.startDate}
              onChange={(e) => state.onStartDateChange(e.target.value)}
              className="h-9 min-h-[36px] rounded-lg border border-slate-300 bg-white px-2.5 text-xs text-slate-900 transition-colors focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 [color-scheme:light] dark:[color-scheme:dark]"
            />
          </label>

          <label className="flex flex-col gap-1 text-[10px] font-semibold text-slate-600 dark:text-slate-400">
            <span className="flex items-center gap-1">
              <Calendar className="h-3 w-3 text-sky-500" /> Tanggal Akhir
            </span>
            <input
              type="date"
              value={state.endDate}
              onChange={(e) => state.onEndDateChange(e.target.value)}
              className="h-9 min-h-[36px] rounded-lg border border-slate-300 bg-white px-2.5 text-xs text-slate-900 transition-colors focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 [color-scheme:light] dark:[color-scheme:dark]"
            />
          </label>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <label className="flex flex-col gap-1 text-[10px] font-semibold text-slate-600 dark:text-slate-400">
            <span className="flex items-center gap-1">
              <Clock className="h-3 w-3" /> Resolusi
            </span>
            <select
              value={state.temporal}
              onChange={(e) => state.onTemporalChange(e.target.value as TemporalResolution)}
              className="h-8 rounded-md border border-slate-300 bg-white px-2 text-[11px] text-slate-800 focus:outline-none focus:ring-1 focus:ring-sky-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            >
              <option value="hourly">Hourly</option>
              <option value="daily">Daily</option>
              <option value="weekly">Weekly</option>
              <option value="monthly">Monthly</option>
              <option value="yearly">Yearly</option>
            </select>
          </label>

          <div className="flex items-end">
            <button
              type="button"
              onClick={state.onFetch}
              disabled={state.isLoading}
              className="flex h-8 w-full items-center justify-center gap-1.5 rounded-md bg-sky-600 px-3 text-xs font-semibold text-white shadow-sm transition-all hover:bg-sky-500 active:scale-95 disabled:opacity-50"
            >
              <RefreshCw className={`h-3 w-3 ${state.isLoading ? "animate-spin" : ""}`} />
              <span>{state.isLoading ? "Memuat..." : "Ambil Data"}</span>
            </button>
          </div>
        </div>
      </div>

      {state.error && (
        <div className="mt-2.5 flex items-center gap-2 rounded-lg border border-red-500/30 bg-red-500/10 p-2 text-xs text-red-600 dark:text-red-400">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <span>{state.error}</span>
        </div>
      )}

      {/* Tabel Data Lengkap */}
      {state.data ? (
        <SourceDataTable data={state.data} sourceName="Open-Meteo" />
      ) : (
        <div className="mt-3 flex flex-col items-center justify-center rounded-lg border border-dashed border-slate-200 p-6 text-center text-xs text-slate-400 dark:border-slate-800">
          <TableIcon className="h-6 w-6 text-slate-300 dark:text-slate-600 mb-2" />
          <span>Data Open-Meteo belum dimuat.</span>
          <span className="text-[10px] text-slate-400 mt-0.5">Klik tombol &apos;Ambil Data&apos; di atas untuk menampilkan tabel telemetri.</span>
        </div>
      )}
    </div>
  );
}

// =============================================================================
// 2. PANEL NASA POWER CARD (TABEL SAJA)
// =============================================================================
function NasaPowerCard({ state }: { state: SourceControlState }) {
  return (
    <div className="flex flex-col rounded-xl border border-slate-200/90 bg-white p-4 shadow-sm transition-colors duration-200 dark:border-slate-800 dark:bg-slate-900 dark:shadow-xl">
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

      {/* Kontrol Periode & Resolusi */}
      <div className="mt-3 flex flex-col gap-2.5 rounded-lg bg-slate-50 p-2.5 dark:bg-slate-950/70 border border-slate-200/80 dark:border-slate-800">
        <div className="grid grid-cols-2 gap-2">
          <label className="flex flex-col gap-1 text-[10px] font-semibold text-slate-600 dark:text-slate-400">
            <span className="flex items-center gap-1">
              <Calendar className="h-3 w-3 text-amber-500" /> Tanggal Mulai
            </span>
            <input
              type="date"
              value={state.startDate}
              onChange={(e) => state.onStartDateChange(e.target.value)}
              className="h-9 min-h-[36px] rounded-lg border border-slate-300 bg-white px-2.5 text-xs text-slate-900 transition-colors focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 [color-scheme:light] dark:[color-scheme:dark]"
            />
          </label>

          <label className="flex flex-col gap-1 text-[10px] font-semibold text-slate-600 dark:text-slate-400">
            <span className="flex items-center gap-1">
              <Calendar className="h-3 w-3 text-amber-500" /> Tanggal Akhir
            </span>
            <input
              type="date"
              value={state.endDate}
              onChange={(e) => state.onEndDateChange(e.target.value)}
              className="h-9 min-h-[36px] rounded-lg border border-slate-300 bg-white px-2.5 text-xs text-slate-900 transition-colors focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 [color-scheme:light] dark:[color-scheme:dark]"
            />
          </label>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <label className="flex flex-col gap-1 text-[10px] font-semibold text-slate-600 dark:text-slate-400">
            <span className="flex items-center gap-1">
              <Clock className="h-3 w-3" /> Resolusi
            </span>
            <select
              value={state.temporal}
              onChange={(e) => state.onTemporalChange(e.target.value as TemporalResolution)}
              className="h-8 rounded-md border border-slate-300 bg-white px-2 text-[11px] text-slate-800 focus:outline-none focus:ring-1 focus:ring-amber-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            >
              <option value="daily">Daily</option>
              <option value="monthly">Monthly</option>
              <option value="hourly">Hourly</option>
              <option value="weekly">Weekly</option>
              <option value="yearly">Yearly</option>
            </select>
          </label>

          <div className="flex items-end">
            <button
              type="button"
              onClick={state.onFetch}
              disabled={state.isLoading}
              className="flex h-8 w-full items-center justify-center gap-1.5 rounded-md bg-amber-500 px-3 text-xs font-semibold text-slate-950 shadow-sm transition-all hover:bg-amber-400 active:scale-95 disabled:opacity-50"
            >
              <RefreshCw className={`h-3 w-3 ${state.isLoading ? "animate-spin" : ""}`} />
              <span>{state.isLoading ? "Memuat..." : "Ambil Data"}</span>
            </button>
          </div>
        </div>
      </div>

      {state.error && (
        <div className="mt-2.5 flex items-center gap-2 rounded-lg border border-red-500/30 bg-red-500/10 p-2 text-xs text-red-600 dark:text-red-400">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <span>{state.error}</span>
        </div>
      )}

      {/* Tabel Data Lengkap */}
      {state.data ? (
        <SourceDataTable data={state.data} sourceName="NASA POWER" />
      ) : (
        <div className="mt-3 flex flex-col items-center justify-center rounded-lg border border-dashed border-slate-200 p-6 text-center text-xs text-slate-400 dark:border-slate-800">
          <TableIcon className="h-6 w-6 text-slate-300 dark:text-slate-600 mb-2" />
          <span>Data NASA POWER belum dimuat.</span>
          <span className="text-[10px] text-slate-400 mt-0.5">Klik tombol &apos;Ambil Data&apos; di atas untuk menampilkan tabel telemetri.</span>
        </div>
      )}
    </div>
  );
}

// =============================================================================
// 3. PANEL BMKG DATA TERBUKA (TABEL SAJA)
// =============================================================================
function BmkgSourceCard({ state }: { state: BmkgControlState }) {
  return (
    <div className="flex flex-col rounded-xl border border-slate-200/90 bg-white p-4 shadow-sm transition-colors duration-200 dark:border-slate-800 dark:bg-slate-900 dark:shadow-xl">
      <div className="flex items-start justify-between gap-2 border-b border-slate-200 pb-3 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <div className="grid h-8 w-8 place-items-center rounded-lg border border-emerald-500/30 bg-emerald-500/10 text-emerald-500 dark:text-emerald-400">
            <Radio className="h-4 w-4" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">BMKG Indonesia</h3>
              <span className="rounded bg-emerald-500/10 px-1.5 py-0.2 font-mono text-[9px] font-bold text-emerald-700 dark:text-emerald-300 border border-emerald-500/20">
                Prakiraan ADM4
              </span>
            </div>
            <p className="text-[10px] text-slate-500 dark:text-slate-400">
              Sensor Stasiun Cuaca Otomatis &amp; Prakiraan 3 Hari
            </p>
          </div>
        </div>

        {state.data && (
          <span className="rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-bold text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
            {state.data.rows.length} Periode
          </span>
        )}
      </div>

      {/* Kontrol Wilayah BMKG */}
      <div className="mt-3 flex flex-col gap-2.5 rounded-lg bg-slate-50 p-2.5 dark:bg-slate-950/70 border border-slate-200/80 dark:border-slate-800">
        <div className="grid grid-cols-2 gap-2">
          <label className="flex flex-col gap-1 text-[10px] font-semibold text-slate-600 dark:text-slate-400">
            Kecamatan Terdekat
            <select
              value={state.districtKey}
              onChange={(e) => state.onDistrictChange(e.target.value)}
              disabled={state.locationsLoading || !state.districts.length}
              className="h-8 rounded-md border border-slate-300 bg-white px-2 text-[11px] text-slate-800 focus:outline-none focus:ring-1 focus:ring-emerald-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 disabled:opacity-50"
            >
              {state.districts.map((d) => (
                <option key={d.key} value={d.key}>
                  {d.name} ({d.city})
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1 text-[10px] font-semibold text-slate-600 dark:text-slate-400">
            Desa / Kelurahan
            <select
              value={state.adm4}
              onChange={(e) => state.onAdm4Change(e.target.value)}
              disabled={state.locationsLoading || !state.districts.length}
              className="h-8 rounded-md border border-slate-300 bg-white px-2 text-[11px] text-slate-800 focus:outline-none focus:ring-1 focus:ring-emerald-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 disabled:opacity-50"
            >
              {(state.districts.find((d) => d.key === state.districtKey)?.villages || []).map((v) => (
                <option key={v.adm4} value={v.adm4}>
                  {v.name}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div className="flex flex-col justify-center text-[10px] text-slate-500 dark:text-slate-400">
            <span className="font-semibold text-emerald-600 dark:text-emerald-400">Resolusi: 3-Jam</span>
            <span>Prakiraan cuaca 72 jam</span>
          </div>

          <div className="flex items-end">
            <button
              type="button"
              onClick={state.onFetch}
              disabled={state.isLoading || !state.adm4}
              className="flex h-8 w-full items-center justify-center gap-1.5 rounded-md bg-emerald-600 px-3 text-xs font-semibold text-white shadow-sm transition-all hover:bg-emerald-500 active:scale-95 disabled:opacity-50"
            >
              <RefreshCw className={`h-3 w-3 ${state.isLoading ? "animate-spin" : ""}`} />
              <span>{state.isLoading ? "Memuat..." : "Ambil BMKG"}</span>
            </button>
          </div>
        </div>
      </div>

      {state.error && (
        <div className="mt-2.5 flex items-center gap-2 rounded-lg border border-red-500/30 bg-red-500/10 p-2 text-xs text-red-600 dark:text-red-400">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <span>{state.error}</span>
        </div>
      )}

      {/* Tabel Data Lengkap */}
      {state.data ? (
        <SourceDataTable data={state.data} sourceName="BMKG" />
      ) : (
        <div className="mt-3 flex flex-col items-center justify-center rounded-lg border border-dashed border-slate-200 p-6 text-center text-xs text-slate-400 dark:border-slate-800">
          <TableIcon className="h-6 w-6 text-slate-300 dark:text-slate-600 mb-2" />
          <span>Data BMKG belum dimuat.</span>
          <span className="text-[10px] text-slate-400 mt-0.5">Pilih desa dan klik &apos;Ambil BMKG&apos; untuk menampilkan tabel prakiraan 3 hari.</span>
        </div>
      )}
    </div>
  );
}
