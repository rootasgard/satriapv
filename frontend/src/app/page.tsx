"use client";

import React, { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { Activity, AlertTriangle, RefreshCw, Play, MapPin, ShieldAlert, ShieldCheck, Compass, Cpu, Globe, Radio, Zap } from "lucide-react";
import { api, type BmkgDistrictOption, type LocationDataResponse } from "@/services/api";
import type { AnalysisResponse } from "@/types";
import { AnalysisSidebar, type WorkspaceMenu } from "@/components/AnalysisSidebar";
import type { DataSource, TemporalResolution, VisualType } from "@/components/AnalysisSidebar";
import { MultiSourceChartsView, type ChartSourceTab } from "@/components/MultiSourceChartsView";
import { MultiSourceDataView } from "@/components/MultiSourceDataView";
import { MapPicker } from "@/components/MapPicker";
import { WeatherCharts } from "@/components/WeatherCharts";
import { LiveTraining } from "@/components/LiveTraining";
import { TrainingDiagnostics } from "@/components/TrainingDiagnostics";
import { Solar3DView } from "@/components/Solar3DView";
import { XaiDashboard } from "@/components/XaiDashboard";
import { PolicyPanel } from "@/components/PolicyPanel";
import { EnergyYieldCard } from "@/components/EnergyYieldCard";
import { ThemeToggle } from "@/components/ThemeToggle";

const sidebarFieldClass =
  "w-full min-w-0 h-9 rounded-lg border border-slate-300 bg-white px-2.5 text-xs text-slate-800 transition-colors focus:outline-none focus:ring-2 focus:ring-amber-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100";
const sidebarLabelClass =
  "flex min-w-0 flex-col gap-1 text-[11px] font-semibold text-slate-700 dark:text-slate-300";
const sidebarActionClass =
  "flex min-h-10 w-full items-center justify-center gap-2 rounded-lg bg-amber-500 px-3 text-xs font-bold text-slate-950 shadow-sm transition-all hover:bg-amber-400 active:scale-98 disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-amber-400";

const parameters = [
  { id: "GHI", label: "Radiasi global (GHI)" },
  { id: "UV_B", label: "Indeks UV-B" },
  { id: "Ta", label: "Suhu udara ambien" },
  { id: "RH", label: "Kelembapan relatif" },
  { id: "wind_speed", label: "Kecepatan angin" },
];

const basePath = process.env.NEXT_PUBLIC_BASE_PATH || (process.env.GITHUB_ACTIONS === "true" ? "/satriapv" : "");

export default function HomePage() {
  const [selectedLat, setSelectedLat] = useState(-2.5);
  const [selectedLon, setSelectedLon] = useState(118.0);
  const [selectedName, setSelectedName] = useState("Titik koordinat awal");
  const [activeMenu, setActiveMenu] = useState<WorkspaceMenu>("location");
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  // Parameter yang dipilih dari sidebar untuk Dataset Spasial
  const [selectedParams, setSelectedParams] = useState<string[]>(["GHI", "Ta", "RH", "UV_B"]);

  // 1. State Mandiri: NASA POWER
  const [nasaData, setNasaData] = useState<LocationDataResponse | null>(null);
  const [nasaLoading, setNasaLoading] = useState(false);
  const [nasaError, setNasaError] = useState<string | null>(null);
  const [nasaStartDate, setNasaStartDate] = useState("2024-01-01");
  const [nasaEndDate, setNasaEndDate] = useState("2024-12-31");
  const [nasaTemporal, setNasaTemporal] = useState<TemporalResolution>("daily");

  // 2. State Mandiri: Open-Meteo
  const [openMeteoData, setOpenMeteoData] = useState<LocationDataResponse | null>(null);
  const [openMeteoLoading, setOpenMeteoLoading] = useState(false);
  const [openMeteoError, setOpenMeteoError] = useState<string | null>(null);
  const [openMeteoStartDate, setOpenMeteoStartDate] = useState("2024-01-01");
  const [openMeteoEndDate, setOpenMeteoEndDate] = useState("2024-12-31");
  const [openMeteoTemporal, setOpenMeteoTemporal] = useState<TemporalResolution>("daily");

  // 3. State Mandiri: BMKG
  const [bmkgData, setBmkgData] = useState<LocationDataResponse | null>(null);
  const [bmkgLoading, setBmkgLoading] = useState(false);
  const [bmkgError, setBmkgError] = useState<string | null>(null);
  const [bmkgAdm4, setBmkgAdm4] = useState("");
  const [bmkgDistricts, setBmkgDistricts] = useState<BmkgDistrictOption[]>([]);
  const [bmkgDistrictKey, setBmkgDistrictKey] = useState("");
  const [bmkgLocationsLoading, setBmkgLocationsLoading] = useState(false);
  const [bmkgLocationError, setBmkgLocationError] = useState<string | null>(null);

  const [isFetchingAll, setIsFetchingAll] = useState(false);

  // State untuk Training & Hasil Preskriptif
  const [trainingSource, setTrainingSource] = useState<DataSource>("open-meteo");
  const [trainingArchitecture, setTrainingArchitecture] = useState<"ensemble" | "open-meteo" | "nasa-power">("ensemble");
  const [nTrials, setNTrials] = useState(5);
  const [visualType, setVisualType] = useState<VisualType>("line");
  const [chartSourceTab, setChartSourceTab] = useState<ChartSourceTab>("all");
  const [prescriptiveView, setPrescriptiveView] = useState<"model" | "energy" | "xai">("model");
  const [training, setTraining] = useState(false);
  const [analysisLoading, setAnalysisLoading] = useState(false);
  const [backendConnected, setBackendConnected] = useState<boolean | null>(null);
  const [engineMode, setEngineMode] = useState<"fastapi" | "worker" | "checking">("checking");
  const [analysisError, setAnalysisError] = useState<string | null>(null);
  const [result, setResult] = useState<AnalysisResponse | null>(null);

  // Health check backend & inisialisasi status engine
  useEffect(() => {
    let active = true;
    const checkBackend = async () => {
      const connected = await api.health();
      if (active) {
        setBackendConnected(connected);
        if (connected) {
          setEngineMode("fastapi");
        } else if (typeof window !== "undefined" && window.Worker) {
          setEngineMode("worker");
        }
      }
    };
    void checkBackend();
    const intervalId = window.setInterval(checkBackend, 20000);
    return () => {
      active = false;
      window.clearInterval(intervalId);
    };
  }, []);

  // Fetch daftar lokasi terdekat BMKG ketika koordinat berubah
  useEffect(() => {
    let active = true;
    setBmkgDistricts([]);
    setBmkgDistrictKey("");
    setBmkgAdm4("");
    setBmkgLocationsLoading(true);
    setBmkgLocationError(null);
    void api
      .getBmkgLocations(selectedLat, selectedLon)
      .then((response) => {
        if (!active) return;
        setBmkgDistricts(response.districts);
        const nearestDistrict = response.districts[0];
        setBmkgDistrictKey(nearestDistrict?.key ?? "");
        setBmkgAdm4(nearestDistrict?.villages[0]?.adm4 ?? "");
      })
      .catch((error) => {
        if (active)
          setBmkgLocationError(
            error instanceof Error ? error.message : "Daftar kecamatan BMKG gagal dimuat."
          );
      })
      .finally(() => {
        if (active) setBmkgLocationsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [selectedLat, selectedLon]);

  const handleSelectCoordinate = (lat: number, lon: number, name?: string) => {
    setSelectedLat(lat);
    setSelectedLon(lon);
    setSelectedName(name || `Titik ${lat.toFixed(4)}, ${lon.toFixed(4)}`);
    setResult(null);
    setAnalysisError(null);
  };

  const updateCoordinate = (axis: "latitude" | "longitude", value: number) => {
    if (!Number.isFinite(value)) return;
    const lat = axis === "latitude" ? value : selectedLat;
    const lon = axis === "longitude" ? value : selectedLon;
    if (lat < -90 || lat > 90 || lon < -180 || lon > 180) return;
    setSelectedLat(lat);
    setSelectedLon(lon);
    setSelectedName(`Titik ${lat.toFixed(4)}, ${lon.toFixed(4)}`);
    setResult(null);
  };

  // 1. Fetcher NASA POWER Mandiri
  const fetchNasaPower = useCallback(async () => {
    setNasaLoading(true);
    setNasaError(null);
    try {
      const response = await api.fetchLocationData({
        latitude: selectedLat,
        longitude: selectedLon,
        source: "nasa-power",
        temporal_resolution: nasaTemporal,
        start_date: nasaStartDate,
        end_date: nasaEndDate,
        parameters: selectedParams,
      });
      setNasaData(response);
      if (response.source.includes("Direct Browser") || response.source.includes("Client Mode")) {
        setEngineMode("worker");
      } else {
        setBackendConnected(true);
        setEngineMode("fastapi");
      }
    } catch (error) {
      if (typeof window !== "undefined" && window.Worker) setEngineMode("worker");
      setNasaError(error instanceof Error ? error.message : "Pengambilan data NASA POWER gagal.");
    } finally {
      setNasaLoading(false);
    }
  }, [selectedLat, selectedLon, nasaTemporal, nasaStartDate, nasaEndDate, selectedParams]);

  // 2. Fetcher Open-Meteo Mandiri
  const fetchOpenMeteo = useCallback(async () => {
    setOpenMeteoLoading(true);
    setOpenMeteoError(null);
    try {
      const response = await api.fetchLocationData({
        latitude: selectedLat,
        longitude: selectedLon,
        source: "open-meteo",
        temporal_resolution: openMeteoTemporal,
        start_date: openMeteoStartDate,
        end_date: openMeteoEndDate,
        parameters: selectedParams,
      });
      setOpenMeteoData(response);
      if (response.source.includes("Direct Browser") || response.source.includes("Client Mode")) {
        setEngineMode("worker");
      } else {
        setBackendConnected(true);
        setEngineMode("fastapi");
      }
    } catch (error) {
      if (typeof window !== "undefined" && window.Worker) setEngineMode("worker");
      setOpenMeteoError(error instanceof Error ? error.message : "Pengambilan data Open-Meteo gagal.");
    } finally {
      setOpenMeteoLoading(false);
    }
  }, [selectedLat, selectedLon, openMeteoTemporal, openMeteoStartDate, openMeteoEndDate, selectedParams]);

  // 3. Fetcher BMKG Mandiri
  const fetchBmkg = useCallback(async () => {
    if (!bmkgAdm4) {
      setBmkgError("Pilih desa/kelurahan (kode ADM4) terlebih dahulu.");
      return;
    }
    setBmkgLoading(true);
    setBmkgError(null);
    try {
      const response = await api.fetchLocationData({
        latitude: selectedLat,
        longitude: selectedLon,
        source: "bmkg",
        temporal_resolution: "three-hourly",
        start_date: openMeteoStartDate,
        end_date: openMeteoEndDate,
        parameters: selectedParams.filter((p) => ["Ta", "RH", "wind_speed"].includes(p)),
        bmkg_adm4: bmkgAdm4,
      });
      setBmkgData(response);
      if (response.source.includes("Client Mode")) {
        setEngineMode("worker");
      } else {
        setBackendConnected(true);
        setEngineMode("fastapi");
      }
    } catch (error) {
      if (typeof window !== "undefined" && window.Worker) setEngineMode("worker");
      setBmkgError(error instanceof Error ? error.message : "Pengambilan data BMKG gagal.");
    } finally {
      setBmkgLoading(false);
    }
  }, [selectedLat, selectedLon, bmkgAdm4, openMeteoStartDate, openMeteoEndDate, selectedParams]);

  // Fetch Semua Sumber Sekaligus
  const handleFetchAllSources = useCallback(async () => {
    setIsFetchingAll(true);
    await Promise.allSettled([fetchNasaPower(), fetchOpenMeteo(), fetchBmkg()]);
    setIsFetchingAll(false);
  }, [fetchNasaPower, fetchOpenMeteo, fetchBmkg]);

  // Eksekusi Model ML Training — menggunakan data & periode dari Step 2
  const runTraining = useCallback(async () => {
    const isEnsemble = trainingArchitecture === "ensemble";
    const srcData = isEnsemble
      ? (openMeteoData || nasaData)
      : trainingArchitecture === "nasa-power"
        ? nasaData
        : openMeteoData;

    const effectiveSource = isEnsemble
      ? (openMeteoData ? "open-meteo" : "nasa-power")
      : trainingArchitecture;

    const srcStartDate = effectiveSource === "nasa-power" ? nasaStartDate : openMeteoStartDate;
    const srcEndDate = effectiveSource === "nasa-power" ? nasaEndDate : openMeteoEndDate;

    if (!srcData) {
      setAnalysisError(
        `Ambil data ${isEnsemble ? "NASA POWER atau Open-Meteo" : trainingArchitecture === "nasa-power" ? "NASA POWER" : "Open-Meteo"} di Step 2 (Dataset Spasial) terlebih dahulu sebelum melatih model.`
      );
      return;
    }

    setTraining(true);
    setAnalysisLoading(true);
    setAnalysisError(null);
    try {
      const response = await api.analyze({
        latitude: selectedLat,
        longitude: selectedLon,
        region_name: selectedName,
        start_date: srcStartDate,
        end_date: srcEndDate,
        n_trials: nTrials,
        source: effectiveSource as "open-meteo" | "nasa-power",
      });
      setResult(response);
      setBackendConnected(true);
      setEngineMode("fastapi");
    } catch (error) {
      // Fallback ke serverless Web Worker jika backend Python tidak terhubung
      try {
        if (typeof window !== "undefined" && window.Worker) {
          const worker = new Worker("/workers/ml-worker.js");
          const workerPromise = new Promise<AnalysisResponse>((resolve, reject) => {
            worker.onmessage = (e) => {
              if (e.data.type === "ANALYSIS_SUCCESS") resolve(e.data.data);
              else reject(new Error(e.data.error || "Web Worker execution error"));
              worker.terminate();
            };
            worker.onerror = (err) => {
              reject(err);
              worker.terminate();
            };
          });

          worker.postMessage({
            type: "RUN_ANALYSIS",
            payload: {
              latitude: selectedLat,
              longitude: selectedLon,
              region_name: selectedName,
              start_date: srcStartDate,
              end_date: srcEndDate,
              n_trials: nTrials,
            },
          });

          const fallbackResult = await workerPromise;
          setResult(fallbackResult);
          setEngineMode("worker");
          setAnalysisError(null);
          return;
        }
      } catch {
        // Fallback worker gagal, teruskan pesan kesalahan asli
      }
      setEngineMode("worker");
      setAnalysisError(error instanceof Error ? error.message : "Training gagal dijalankan.");
    } finally {
      setTraining(false);
      setAnalysisLoading(false);
    }
  }, [trainingSource, nasaData, openMeteoData, nasaStartDate, nasaEndDate, openMeteoStartDate, openMeteoEndDate, selectedLat, selectedLon, selectedName, nTrials]);

  const trainingVisualization: LocationDataResponse | null = result?.chart_data?.length
    ? {
      source: `${trainingSource === "nasa-power" ? "NASA POWER" : "Open-Meteo"} · data training`,
      temporal_resolution: "sesuai periode training",
      rows: result.chart_data.map(({ Actual_PLR, Predicted_PLR, Residual_Error, ...point }) => point),
    }
    : null;

  // Nilai Heatmap untuk Peta
  const activeHeatmapDataset = openMeteoData || nasaData;
  const ghiValues =
    activeHeatmapDataset?.rows
      .map((row) => row.GHI)
      .filter((value): value is number => typeof value === "number") ?? [];
  const heatmapValue = ghiValues.length
    ? ghiValues.reduce((sum, value) => sum + value, 0) / ghiValues.length
    : null;

  // Konfigurasi Sidebar Alur Kerja
  const menuConfiguration =
    activeMenu === "location" ? (
      <div className="flex flex-col gap-3">
        <p className="text-[11px] font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200">
          Koordinat Lokasi
        </p>
        <label className={sidebarLabelClass}>
          Latitude
          <input
            className={sidebarFieldClass}
            type="number"
            step="0.0001"
            min="-90"
            max="90"
            value={selectedLat}
            onChange={(event) => {
              if (event.target.value !== "") updateCoordinate("latitude", Number(event.target.value));
            }}
          />
        </label>
        <label className={sidebarLabelClass}>
          Longitude
          <input
            className={sidebarFieldClass}
            type="number"
            step="0.0001"
            min="-180"
            max="180"
            value={selectedLon}
            onChange={(event) => {
              if (event.target.value !== "") updateCoordinate("longitude", Number(event.target.value));
            }}
          />
        </label>
        <p className="text-[10px] leading-relaxed text-slate-500 dark:text-slate-400">
          Klik langsung pada kanvas peta geospasial atau masukkan angka koordinat di atas.
        </p>
      </div>
    ) : activeMenu === "data" ? (
      /* KONFIGURASI MENU DATASET SPASIAL: HANYA TERDIRI DARI PARAMETER */
      <div className="flex flex-col gap-3">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200">
            Parameter Telemetri Spasial
          </p>
          <p className="mt-0.5 text-[10px] leading-relaxed text-slate-500 dark:text-slate-400">
            Pilih parameter fisis di bawah ini. Pengaturan ini otomatis diterapkan pada seluruh panel pengambilan data di samping (NASA POWER, Open-Meteo, BMKG).
          </p>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setSelectedParams(["GHI", "UV_B", "Ta", "RH", "wind_speed"])}
            className="rounded-md border border-slate-200 bg-slate-100 px-2 py-1 text-[10px] font-semibold text-slate-700 hover:bg-slate-200 dark:border-slate-800 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 transition-colors"
          >
            Pilih Semua
          </button>
          <button
            type="button"
            onClick={() => setSelectedParams(["GHI", "Ta", "RH"])}
            className="rounded-md border border-slate-200 bg-slate-100 px-2 py-1 text-[10px] font-semibold text-slate-700 hover:bg-slate-200 dark:border-slate-800 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 transition-colors"
          >
            Default (3 Param)
          </button>
        </div>

        <fieldset>
          <legend className="sr-only">Parameter Fisis</legend>
          <div className="flex flex-col gap-1.5 rounded-lg border border-slate-200 bg-slate-50 p-2.5 dark:border-slate-800 dark:bg-slate-950/70">
            {parameters.map((item) => {
              const isChecked = selectedParams.includes(item.id);
              const isSupportedByBmkg = ["Ta", "RH", "wind_speed"].includes(item.id);
              return (
                <label
                  key={item.id}
                  className={`flex min-h-7 cursor-pointer items-center justify-between rounded-md px-2 py-1 text-xs transition-colors ${isChecked
                    ? "bg-amber-500/10 text-slate-900 font-semibold dark:text-slate-100"
                    : "text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
                    }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <input
                      type="checkbox"
                      className="h-3.5 w-3.5 rounded accent-amber-500 shrink-0"
                      checked={isChecked}
                      onChange={() =>
                        setSelectedParams((prev) =>
                          prev.includes(item.id)
                            ? prev.filter((p) => p !== item.id)
                            : [...prev, item.id]
                        )
                      }
                    />
                    <span className="text-[11px] truncate">{item.label}</span>
                  </div>
                  <span
                    className={`font-mono text-[9px] px-1 py-0.2 rounded font-bold shrink-0 ${isSupportedByBmkg
                      ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                      : "bg-sky-500/10 text-sky-600 dark:text-sky-400"
                      }`}
                  >
                    {isSupportedByBmkg ? "Semua" : "NASA / Meteo"}
                  </span>
                </label>
              );
            })}
          </div>
        </fieldset>

        <div className="rounded-lg border border-slate-200 bg-white p-2.5 text-[10px] text-slate-500 dark:border-slate-800 dark:bg-slate-950/40 dark:text-slate-400 leading-relaxed">
          <div className="font-semibold text-slate-700 dark:text-slate-300 mb-1">
            Panduan Sumber Telemetri:
          </div>
          <ul className="list-disc pl-3.5 space-y-1">
            <li>
              <strong>NASA POWER:</strong> Validasi radiasi multi-dekade satelit global (~0.5°).
            </li>
            <li>
              <strong>Open-Meteo:</strong> Reanalisis ERA5 jam-jaman akurasi tinggi (~0.1°).
            </li>
            <li>
              <strong>BMKG:</strong> Sensor cuaca terestrial lokal ADM4 (Prakiraan per 3 jam).
            </li>
          </ul>
        </div>
      </div>
    ) : activeMenu === "training" ? (
      <div className="flex flex-col gap-3">
        {/* Status data Step 2 yang tersedia */}
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200">
            Dataset dari Step 2
          </p>
          <p className="mt-0.5 text-[10px] leading-relaxed text-slate-500 dark:text-slate-400">
            Training menggunakan data yang sudah diambil di menu Dataset Spasial.
          </p>
        </div>

        <div className="flex flex-col gap-1.5 rounded-lg border border-slate-200 bg-slate-50 p-2.5 dark:border-slate-800 dark:bg-slate-950/70">
          {/* NASA POWER badge */}
          <div className={`flex items-start gap-2 rounded-md px-2 py-1.5 text-[10px] transition-colors ${nasaData
            ? "bg-sky-500/10 text-sky-800 dark:text-sky-300"
            : "text-slate-400 dark:text-slate-600"
            }`}>
            <span className={`mt-0.5 h-2 w-2 shrink-0 rounded-full ${nasaData ? "bg-sky-500" : "bg-slate-300 dark:bg-slate-700"}`} />
            <div className="min-w-0">
              <span className="font-bold block">NASA POWER</span>
              {nasaData ? (
                <span className="font-mono leading-relaxed">
                  {nasaData.rows.length} titik · {nasaStartDate} s/d {nasaEndDate}
                </span>
              ) : (
                <span className="italic">Belum diambil</span>
              )}
            </div>
          </div>

          {/* Open-Meteo badge */}
          <div className={`flex items-start gap-2 rounded-md px-2 py-1.5 text-[10px] transition-colors ${openMeteoData
            ? "bg-emerald-500/10 text-emerald-800 dark:text-emerald-300"
            : "text-slate-400 dark:text-slate-600"
            }`}>
            <span className={`mt-0.5 h-2 w-2 shrink-0 rounded-full ${openMeteoData ? "bg-emerald-500" : "bg-slate-300 dark:bg-slate-700"}`} />
            <div className="min-w-0">
              <span className="font-bold block">Open-Meteo</span>
              {openMeteoData ? (
                <span className="font-mono leading-relaxed">
                  {openMeteoData.rows.length} titik · {openMeteoStartDate} s/d {openMeteoEndDate}
                </span>
              ) : (
                <span className="italic">Belum diambil</span>
              )}
            </div>
          </div>
        </div>

        {/* Pipeline Arsitektur Model Pelatihan */}
        <label className={sidebarLabelClass}>
          Arsitektur Model Pelatihan
          <select
            className={sidebarFieldClass}
            value={trainingArchitecture}
            onChange={(event) =>
              setTrainingArchitecture(
                event.target.value as "ensemble" | "open-meteo" | "nasa-power"
              )
            }
          >
            <option value="ensemble">
              Two-Stage Ensemble
            </option>
            <option value="open-meteo" disabled={!openMeteoData}>
              LightGBM
            </option>
            <option value="nasa-power" disabled={!nasaData}>
              XGBoost
            </option>
          </select>
        </label>

        {/* Visualisasi Pipeline Two-Stage Ensemble */}
        {trainingArchitecture === "ensemble" && (
          <div className="rounded-lg border border-amber-500/20 bg-amber-500/5 p-2.5 text-[10px] leading-relaxed dark:border-amber-500/30 dark:bg-amber-950/20">
            <div className="flex items-center gap-1.5 font-bold text-amber-800 dark:text-amber-300">
              <span className="h-1.5 w-1.5 rounded-full bg-amber-500 animate-pulse" />
              <span>Multi-Model Stacking &amp; Kalibrasi</span>
            </div>
            <ul className="mt-1 space-y-1 text-slate-600 dark:text-slate-400">
              <li>
                <strong className="text-slate-800 dark:text-slate-200">Tahap 1:</strong> Stacking XGBoost (NASA POWER makro) + LightGBM (Open-Meteo mikroklimat).
              </li>
              <li>
                <strong className="text-slate-800 dark:text-slate-200">Tahap 2:</strong> Site-adaptation &amp; kalibrasi bias ground-truth BMKG.
              </li>
            </ul>
          </div>
        )}

        <label className={sidebarLabelClass}>
          <div className="flex items-center justify-between">
            <span>Trial Bayesian Optuna</span>
            <span className="font-mono font-bold text-amber-600 dark:text-amber-400">
              {nTrials} iterasi
            </span>
          </div>
          <input
            type="range"
            min="3"
            max="20"
            value={nTrials}
            onChange={(event) => setNTrials(Number(event.target.value))}
            className="w-full accent-amber-500 cursor-pointer"
          />
          <span className="text-[10px] font-normal text-slate-500 dark:text-slate-400 leading-tight">
            Iterasi TPE untuk mencari nilai optimal parameter <em>learning rate</em>, <em>depth</em>, dan <em>subsample</em>.
          </span>
        </label>

        {!nasaData && !openMeteoData ? (
          <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2.5 text-[10px] text-amber-800 dark:text-amber-300 leading-relaxed">
            Kembali ke <strong>Step 2 (Dataset Spasial)</strong> dan ambil data NASA POWER atau Open-Meteo terlebih dahulu.
          </div>
        ) : (
          <button
            onClick={runTraining}
            disabled={training || (!nasaData && !openMeteoData)}
            className={sidebarActionClass}
          >
            <Play className="h-4 w-4 fill-current" />
            {training ? "Melatih Model..." : "Latih Model"}
          </button>
        )}
      </div>
    ) : activeMenu === "visualize" ? (
      <div className="flex flex-col gap-3">
        <label className={sidebarLabelClass}>
          Sumber API
          <select
            className={sidebarFieldClass}
            value={chartSourceTab}
            onChange={(event) => setChartSourceTab(event.target.value as ChartSourceTab)}
          >
            <option value="open-meteo">Open-Meteo</option>
            <option value="nasa-power">NASA POWER</option>
            <option value="bmkg">BMKG</option>
            <option value="all">Semua Sumber</option>
          </select>
        </label>
        <p className="text-[10px] leading-relaxed text-slate-500 dark:text-slate-400">
          Format kurva dan pemilihan parameter telemetri dapat diatur langsung pada panel grafik.
        </p>
      </div>
    ) : (
      <div className="flex flex-col gap-3">
        <label className={sidebarLabelClass}>
          Tampilan Hasil Preskriptif
          <select
            className={sidebarFieldClass}
            value={prescriptiveView}
            onChange={(event) => setPrescriptiveView(event.target.value as "model" | "energy" | "xai")}
          >
            <option value="model">Model Rekayasa SHJ (3D)</option>
            <option value="energy">Proyeksi Energi Terbarukan</option>
            <option value="xai">Explainable AI &amp; Kebijakan</option>
          </select>
        </label>
        <p className="text-[10px] leading-relaxed text-slate-500 dark:text-slate-400">
          Hasil preskriptif dihitung otomatis berdasarkan koordinat dan data meteorologi terpilih.
        </p>
        <button onClick={runTraining} disabled={training} className={sidebarActionClass}>
          <Play className="h-4 w-4 fill-current" />
          {training ? "Memproses..." : "Perbarui Preskripsi"}
        </button>
      </div>
    );

  return (
    <div className="min-h-[100dvh] flex flex-col bg-[var(--bg-page)] font-sans transition-colors duration-200">
      <a className="skip-link" href="#workspace">
        Lewati ke ruang kerja
      </a>
      {/* Aeronautical Header & Utility Bar */}
      <header className="app-header sticky top-0 z-40 px-3 py-2.5 sm:px-6 lg:px-8">
        <div className="desktop-header-grid flex min-h-10 items-center justify-between gap-3 max-w-[1600px] mx-auto">
          {/* Branding Kiri */}
          <div className="flex min-w-0 items-center gap-2 sm:gap-2.5">
            <div className="relative flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-amber-500/40 bg-white p-0.5 dark:border-amber-500/30 dark:bg-slate-900 sm:h-10 sm:w-10">
              <Image
                src={`${basePath}/logo.png`}
                alt="Logo SATRIA-PV"
                width={36}
                height={36}
                className="h-full w-full object-contain"
                priority
                unoptimized
              />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="font-mono text-xs sm:text-sm font-black tracking-wider text-amber-600 dark:text-amber-400">
                  SATRIA-PV
                </span>
                <span className="hidden rounded border border-amber-500/20 bg-amber-500/10 px-1.5 py-0.2 font-mono text-[9px] font-bold text-amber-700 dark:text-amber-300 sm:inline">
                  ESDM 296K
                </span>
              </div>
              <h1 className="text-[10px] sm:text-xs font-medium text-slate-600 dark:text-slate-400 truncate">
                Universitas Padjadjaran - Pusat Studi Energi Terbarukan
              </h1>
            </div>
          </div>

          {/* Area Kanan: Engine Status & Theme Toggle */}
          <div className="flex shrink-0 items-center gap-1.5 text-xs sm:gap-2">
            <div
              title={
                engineMode === "fastapi"
                  ? "Terhubung ke server Python FastAPI (Port 8000)"
                  : "Berjalan di browser via Pyodide WebAssembly / Web Worker (Mode Serverless GitHub Pages)."
              }
              className="status-chip flex items-center gap-1.5 rounded-md border px-2 py-1 text-[10px] sm:text-[11px] font-medium"
            >
              <span
                className={`h-2 w-2 rounded-full shrink-0 ${
                  engineMode === "fastapi"
                    ? "bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.7)]"
                    : engineMode === "worker"
                      ? "bg-sky-500 shadow-[0_0_8px_rgba(14,165,233,0.7)]"
                      : "bg-slate-400"
                }`}
              />
              <span className="hidden sm:inline">
                {engineMode === "fastapi" ? "FastAPI Online" : "Wasm Worker"}
              </span>
              <span className="sm:hidden font-mono font-bold text-[9px]">
                {engineMode === "fastapi" ? "FastAPI" : "WASM"}
              </span>
            </div>

            <ThemeToggle className="mobile-theme-toggle" />
          </div>
        </div>
        <div className="mobile-context-strip mt-2 flex items-center justify-between gap-2 border-t border-slate-200 pt-2 dark:border-slate-800 lg:hidden">
          <div className="min-w-0">
            <span className="block text-[9px] font-bold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
              Titik aktif
            </span>
            <span className="block truncate text-[11px] font-semibold text-slate-800 dark:text-slate-200">
              {selectedName}
            </span>
          </div>
          <span className="shrink-0 rounded-md bg-slate-100 px-2 py-1 font-mono text-[10px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
            {selectedLat.toFixed(2)}°, {selectedLon.toFixed(2)}°
          </span>
        </div>
      </header>

      {/* Main Content Area */}
      <main id="workspace" className="app-main flex-1 w-full p-2.5 sm:p-4 lg:p-6 max-w-[1600px] mx-auto">
        {analysisError && (
          <div
            role="alert"
            className="mb-3 flex items-start gap-2 rounded-xl border border-red-500/30 bg-red-500/10 p-2.5 sm:p-3 text-xs text-red-800 dark:text-red-200 shadow-sm"
          >
            <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-red-500 dark:text-red-400" />
            <span className="font-medium text-[11px] sm:text-xs">{analysisError}</span>
          </div>
        )}

        <section className={`desktop-workspace-grid grid grid-cols-1 items-start gap-2.5 sm:gap-4 lg:grid-cols-12 lg:gap-5 ${isSidebarOpen ? "desktop-workspace-open" : "desktop-workspace-rail"}`}>
          {/* Kolom Kiri: Sidebar Workflow 5 Tahap (Sticky saat halaman di-scroll) */}
          <div
            className={`${isSidebarOpen ? "lg:col-span-3 xl:col-span-3" : "lg:col-span-1"
              } desktop-workflow-column lg:sticky lg:top-16 lg:self-start lg:z-30 transition-all duration-200 w-full`}
          >
            <AnalysisSidebar
              activeMenu={activeMenu}
              onMenuChange={setActiveMenu}
              configuration={menuConfiguration}
              isOpen={isSidebarOpen}
              onToggle={() => setIsSidebarOpen((open) => !open)}
              stepStatus={{
                location: Boolean(selectedLat && selectedLon),
                data: Boolean(nasaData?.rows?.length || openMeteoData?.rows?.length || bmkgData?.rows?.length),
                training: Boolean(result),
                visualize: Boolean(nasaData?.rows?.length || openMeteoData?.rows?.length || bmkgData?.rows?.length || result),
                prescriptive: Boolean(result),
              }}
            />
          </div>

          {/* Kolom Kanan: Kanvas Geospasial & Panel Keputusan */}
          <div className={`${isSidebarOpen ? "lg:col-span-9 xl:col-span-9" : "lg:col-span-11"} desktop-analysis-column min-w-0 flex flex-col gap-2.5 sm:gap-4 w-full`}>
            {activeMenu === "location" && (
              <>
                <div className="desktop-location-banner flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200/90 bg-white p-3 sm:p-4 shadow-sm transition-colors duration-200 dark:border-slate-800 dark:bg-slate-900 dark:shadow-xl">
                  <div>
                    <h2 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                      <Compass className="h-4 w-4 text-amber-500 shrink-0" />
                      <span>Pilih Titik Lokasi Geospasial</span>
                    </h2>
                    <p className="mt-0.5 text-[10px] sm:text-xs text-slate-500 dark:text-slate-400">
                      Klik peta, cari wilayah, atau pilih preset sentra silika.
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 rounded-lg border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 font-mono text-[11px] sm:text-xs font-bold text-amber-700 dark:text-amber-300">
                    <MapPin className="h-3 w-3 shrink-0" />
                    {selectedLat.toFixed(4)}°, {selectedLon.toFixed(4)}°
                  </div>
                </div>

                <MapPicker
                  selectedLat={selectedLat}
                  selectedLon={selectedLon}
                  selectedName={selectedName}
                  onSelectCoordinate={handleSelectCoordinate}
                  isLoading={nasaLoading || openMeteoLoading || bmkgLoading || analysisLoading}
                  heatmapValue={heatmapValue}
                />

                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 px-1">
                  <span>
                    Lokasi aktif: <span className="font-semibold text-slate-800 dark:text-slate-200">{selectedName}</span>
                  </span>
                  <span className="font-mono text-[11px]">
                    NASA POWER / ERA5 Grid Resolution: ~0.5° x 0.5°
                  </span>
                </div>
              </>
            )}

            {/* HALAMAN MENU DATASET SPASIAL: 3 PANEL GRAFIK/MODEL TERPISAH */}
            {activeMenu === "data" && (
              <MultiSourceDataView
                locationName={selectedName}
                selectedParams={selectedParams}
                nasaPower={{
                  data: nasaData,
                  isLoading: nasaLoading,
                  error: nasaError,
                  startDate: nasaStartDate,
                  endDate: nasaEndDate,
                  temporal: nasaTemporal,
                  onStartDateChange: setNasaStartDate,
                  onEndDateChange: setNasaEndDate,
                  onTemporalChange: setNasaTemporal,
                  onFetch: fetchNasaPower,
                }}
                openMeteo={{
                  data: openMeteoData,
                  isLoading: openMeteoLoading,
                  error: openMeteoError,
                  startDate: openMeteoStartDate,
                  endDate: openMeteoEndDate,
                  temporal: openMeteoTemporal,
                  onStartDateChange: setOpenMeteoStartDate,
                  onEndDateChange: setOpenMeteoEndDate,
                  onTemporalChange: setOpenMeteoTemporal,
                  onFetch: fetchOpenMeteo,
                }}
                bmkg={{
                  data: bmkgData,
                  isLoading: bmkgLoading,
                  error: bmkgError,
                  districts: bmkgDistricts,
                  districtKey: bmkgDistrictKey,
                  adm4: bmkgAdm4,
                  locationsLoading: bmkgLocationsLoading,
                  locationsError: bmkgLocationError,
                  onDistrictChange: (nextKey) => {
                    setBmkgDistrictKey(nextKey);
                    const matching = bmkgDistricts.find((d) => d.key === nextKey);
                    setBmkgAdm4(matching?.villages[0]?.adm4 ?? "");
                  },
                  onAdm4Change: setBmkgAdm4,
                  onFetch: fetchBmkg,
                }}
                onFetchAll={handleFetchAllSources}
                isFetchingAll={isFetchingAll}
              />
            )}

            {activeMenu === "training" &&
              (result || training ? (
                <div className="flex flex-col gap-4">
                  <LiveTraining
                    metrics={
                      result?.training_metrics ?? {
                        model_name: "Two-Stage Calibrated Ensemble (XGBoost + LightGBM)",
                        model_architecture: "Two-Stage Calibrated Ensemble (XGBoost + LightGBM)",
                        r2_score: null,
                        mae: 0,
                        rmse: 0,
                        loss_history: [],
                      }
                    }
                    isTraining={training}
                    onRetrain={runTraining}
                  />
                  {result && (
                    <>
                      <WeatherCharts
                        data={result.chart_data}
                        summary={result.spatial_temporal_summary}
                        locationName={result.location_info.region_name}
                        isLoading={analysisLoading}
                      />
                      <TrainingDiagnostics
                        data={result.chart_data ?? []}
                      />
                    </>
                  )}
                </div>
              ) : !nasaData && !openMeteoData ? (
                <EmptyState
                  icon={<RefreshCw className="mb-3 h-6 w-6 text-amber-500" />}
                  title="Data Step 2 Belum Tersedia"
                  text="Kembali ke Step 2 (Dataset Spasial) dan ambil data dari NASA POWER atau Open-Meteo terlebih dahulu. Data tersebut akan langsung digunakan untuk melatih model di sini."
                />
              ) : (
                <div className="rounded-xl border border-slate-200/90 bg-white p-6 shadow-sm transition-colors duration-200 dark:border-slate-800 dark:bg-slate-900 dark:shadow-xl">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
                    <div className="flex items-center gap-3">
                      <div className="grid h-10 w-10 place-items-center rounded-xl border border-amber-500/30 bg-amber-500/10 text-amber-500 dark:text-amber-400">
                        <Activity className="h-5 w-5" />
                      </div>
                      <div>
                        <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                          Arsitektur Two-Stage Calibrated Ensemble Siap Dilatih
                        </h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          Sistem akan melatih kombinasi model XGBoost dan LightGBM dengan kalibrasi in-situ BMKG
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={runTraining}
                      disabled={training}
                      type="button"
                      className="inline-flex items-center gap-2 rounded-lg bg-amber-500 px-4 py-2 text-xs font-bold text-slate-950 shadow-sm transition-all hover:bg-amber-400 active:scale-95"
                    >
                      <Play className="h-4 w-4 fill-current" />
                      <span>Latih Model Ensemble Sekarang</span>
                    </button>
                  </div>

                  {/* 2 Kolom Tahapan Ensemble */}
                  <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/50">
                      <div className="flex items-center gap-2 text-xs font-bold text-amber-600 dark:text-amber-400 mb-2">
                        <span className="grid h-5 w-5 place-items-center rounded-full bg-amber-500/20 text-[11px] font-bold">1</span>
                        <span>Tahap 1: Multi-Model Stacking</span>
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                        Data historis dipelajari melalui dua sub-model komplementer:
                      </p>
                      <ul className="mt-2 space-y-1.5 text-xs text-slate-500 dark:text-slate-400">
                        <li className="flex items-start gap-2">
                          <span className="h-1.5 w-1.5 mt-1.5 rounded-full bg-amber-500 shrink-0" />
                          <span><strong className="text-slate-800 dark:text-slate-200">Sub-Model A (XGBoost)</strong>: Menangkap pola radiasi UV-B, SZA, dan temperatur modul.</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="h-1.5 w-1.5 mt-1.5 rounded-full bg-sky-500 shrink-0" />
                          <span><strong className="text-slate-800 dark:text-slate-200">Sub-Model B (LightGBM)</strong>: Menangkap dinamika cepat kelembapan relatif dan kecepatan angin.</span>
                        </li>
                      </ul>
                    </div>

                    <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/50">
                      <div className="flex items-center gap-2 text-xs font-bold text-emerald-600 dark:text-emerald-400 mb-2">
                        <span className="grid h-5 w-5 place-items-center rounded-full bg-emerald-500/20 text-[11px] font-bold">2</span>
                        <span>Tahap 2: Site-Adaptation &amp; Kalibrasi BMKG</span>
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                        Prediksi stacking dinormalisasi terhadap data in-situ ground-truth stasiun BMKG tingkat desa/kecamatan (Narvaez et al., 2021) guna mengeliminasi bias lokal atmosfer kepulauan.
                      </p>
                      <div className="mt-3 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 border-t border-slate-200 pt-2 dark:border-slate-800">
                        <span>Optimasi Bayesian (TPE):</span>
                        <span className="font-mono font-bold text-amber-600 dark:text-amber-400">{nTrials} iterasi parameter</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}

            {activeMenu === "visualize" && (
              <MultiSourceChartsView
                locationName={selectedName}
                nasaData={nasaData}
                openMeteoData={openMeteoData}
                bmkgData={bmkgData}
                trainingData={trainingVisualization}
                selectedParams={selectedParams}
                visualType={visualType}
                onVisualTypeChange={setVisualType}
                onNavigateToData={() => setActiveMenu("data")}
                activeSourceTab={chartSourceTab}
                onSourceTabChange={setChartSourceTab}
              />
            )}

            {activeMenu === "prescriptive" &&
              (result ? (
                prescriptiveView === "model" ? (
                  <Solar3DView recipe={result.prescriptive_material_recipe} />
                ) : prescriptiveView === "energy" ? (
                  result.energy_yield_prediction ? (
                    <EnergyYieldCard
                      data={result.energy_yield_prediction}
                      startDate={
                        trainingArchitecture === "nasa-power"
                          ? nasaStartDate
                          : openMeteoStartDate
                      }
                      endDate={
                        trainingArchitecture === "nasa-power"
                          ? nasaEndDate
                          : openMeteoEndDate
                      }
                      locationName={result.location_info.region_name}
                    />
                  ) : (
                    <EmptyState
                      icon={<ShieldAlert className="mb-3 h-6 w-6 text-amber-500" />}
                      title="Proyeksi Energi Belum Tersedia"
                      text="Jalankan training model terlebih dahulu untuk mengkalkulasi proyeksi Energy Yield kWh/m²."
                    />
                  )
                ) : (
                  // "xai" — single-column: SHAP/LIME dashboard stacked above policy panel
                  <div className="flex flex-col gap-4">
                    <XaiDashboard xai={result.xai_explanation} />
                    <PolicyPanel
                      policy={result.dynamic_policy_recommendation}
                      regionName={result.location_info.region_name}
                    />
                  </div>
                )
              ) : (
                <EmptyState
                  icon={<ShieldAlert className="mb-3 h-6 w-6 text-amber-500" />}
                  title="Hasil Preskriptif Belum Tersedia"
                  text="Jalankan training pada koordinat aktif untuk merumuskan rekayasa material heterostruktur SHJ dan kebijakan hilirisasi silika."
                />
              ))}
          </div>
        </section>
      </main>

      {/* Aeronautical Footer */}
      <footer className="mt-auto border-t border-slate-200 bg-white/95 px-3 py-2 text-[11px] text-slate-500 transition-colors duration-200 dark:border-slate-800 dark:bg-[#070c18]/95 dark:text-slate-400 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-2 max-w-[1600px] mx-auto">
          <div className="flex items-center gap-1.5 font-medium text-slate-700 dark:text-slate-300">
            <div className="relative h-4 w-4 shrink-0 overflow-hidden">
              <Image
                src={`${basePath}/logo.png`}
                alt="Logo SATRIA-PV"
                width={16}
                height={16}
                className="h-full w-full object-contain"
                unoptimized
              />
            </div>
            <span className="font-bold text-slate-900 dark:text-slate-100">SATRIA-PV</span>
            <span className="text-slate-300 dark:text-slate-700">•</span>
            <span className="text-[10px] text-slate-500 dark:text-slate-400">
              Site-Adaptive Tropical Resilient Intelligent Architecture for Photovoltaics
            </span>
          </div>
          <div className="flex items-center gap-1.5 text-[10px] font-mono text-slate-500 dark:text-slate-400">
            <span className="inline-flex items-center gap-1 rounded bg-slate-100 px-1.5 py-0.5 dark:bg-slate-800/80">
              <ShieldCheck className="h-2.5 w-2.5 text-emerald-500" /> ESDM 296K
            </span>
            <span className="inline-flex items-center gap-1 rounded bg-slate-100 px-1.5 py-0.5 dark:bg-slate-800/80">
              <Globe className="h-2.5 w-2.5 text-sky-500" /> Multi-Source
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}

function EmptyState({
  title,
  text,
  icon,
}: {
  title?: string;
  text: string;
  icon?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-slate-200/90 bg-white p-10 text-center shadow-sm transition-colors duration-200 dark:border-slate-800 dark:bg-slate-900 dark:shadow-xl">
      {icon}
      {title && (
        <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 mb-1">
          {title}
        </h3>
      )}
      <p className="max-w-md text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
        {text}
      </p>
    </div>
  );
}
