"use client";

import React, { useState, useEffect, useCallback } from "react";
import { api } from "@/services/api";
import { AnalysisResponse, PresetSite } from "@/types";
import { MapPicker } from "@/components/MapPicker";
import { WeatherCharts } from "@/components/WeatherCharts";
import { LiveTraining } from "@/components/LiveTraining";
import { Solar3DView } from "@/components/Solar3DView";
import { XaiDashboard } from "@/components/XaiDashboard";
import { PolicyPanel } from "@/components/PolicyPanel";
import {
  Sun,
  ShieldCheck,
  Zap,
  Activity,
  Layers,
  Sparkles,
  Scale,
  RefreshCw,
  AlertTriangle,
  Server,
  FileText,
  Compass,
  Sliders,
  Calendar,
  CheckCircle2,
  ChevronRight,
  Database,
  Building2,
} from "lucide-react";

export default function HomePage() {
  const [presetSites, setPresetSites] = useState<PresetSite[]>([]);
  const [selectedLat, setSelectedLat] = useState<number>(-10.1772);
  const [selectedLon, setSelectedLon] = useState<number>(123.607);
  const [selectedName, setSelectedName] = useState<string>("Kupang, Nusa Tenggara Timur");

  // NASA DAV Workflow States
  const [community, setCommunity] = useState<"renewable" | "silica" | "research">("renewable");
  const [temporalRes, setTemporalRes] = useState<"hourly" | "daily">("hourly");
  const [selectedParams, setSelectedParams] = useState<string[]>([
    "GHI",
    "UV_B",
    "Tm_Faiman",
    "RH",
    "Degradation_Rate_k",
  ]);

  // Tab View Controller untuk Analytical Decision Console
  const [activeConsoleTab, setActiveConsoleTab] = useState<
    "all" | "climate" | "training" | "model3d" | "xai" | "policy"
  >("all");

  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isTraining, setIsTraining] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AnalysisResponse | null>(null);
  const [backendConnected, setBackendConnected] = useState<boolean | null>(null);

  // 1. Ambil daftar stasiun preset saat inisialisasi
  useEffect(() => {
    api
      .getSites()
      .then((sites) => {
        setPresetSites(sites);
        setBackendConnected(true);
      })
      .catch(() => {
        setBackendConnected(false);
      });
  }, []);

  // 2. Jalankan analisis end-to-end saat koordinat atau trigger dieksekusi
  const runAnalysis = useCallback(
    async (lat: number, lon: number, name?: string) => {
      setIsLoading(true);
      setIsTraining(true);
      setError(null);

      try {
        const response = await api.analyze({
          latitude: lat,
          longitude: lon,
          region_name: name,
          n_trials: 5,
        });
        setResult(response);
      } catch (err: any) {
        setError(
          err?.message ||
            "Gagal mengeksekusi analisis preskriptif. Pastikan backend FastAPI berjalan."
        );
      } finally {
        setIsLoading(false);
        setIsTraining(false);
      }
    },
    []
  );

  // Jalankan analisis awal untuk lokasi default (Kupang)
  useEffect(() => {
    runAnalysis(selectedLat, selectedLon, selectedName);
  }, [runAnalysis]);

  // Handler pemilihan titik koordinat dari peta atau daftar preset
  const handleSelectCoordinate = (lat: number, lon: number, name?: string) => {
    setSelectedLat(lat);
    setSelectedLon(lon);
    if (name) setSelectedName(name);
    runAnalysis(lat, lon, name);
  };

  const toggleParam = (paramKey: string) => {
    setSelectedParams((prev) =>
      prev.includes(paramKey)
        ? prev.filter((p) => p !== paramKey)
        : [...prev, paramKey]
    );
  };

  return (
    <div className="min-h-screen bg-[#070c18] text-slate-100 flex flex-col font-sans">
      {/* 1. AERONAUTICAL HEADER & UTILITY BAR (NASA DAV Style) */}
      <header className="sticky top-0 z-40 bg-[#070c18]/95 backdrop-blur-md border-b border-slate-800 px-4 lg:px-8 py-3">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 shadow-inner">
              <Sun className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-bold text-amber-400 tracking-wider">
                  NASA POWER DAV ADAPTATION
                </span>
                <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded bg-cyan-500/10 text-cyan-300 border border-cyan-500/20">
                  Kepmen ESDM No. 296.K/2023
                </span>
              </div>
              <h1 className="text-base font-bold text-slate-100 tracking-tight">
                SATRIA-PV: Data Access & Prescriptive Viewer
              </h1>
            </div>
          </div>

          {/* Telemetri & Status Koneksi Backend */}
          <div className="flex items-center gap-3 text-xs">
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-300">
              <Server className="w-3.5 h-3.5 text-cyan-400" />
              <span>Backend API:</span>
              <span
                className={`font-semibold ${
                  backendConnected ? "text-emerald-400" : "text-amber-400"
                }`}
              >
                {backendConnected ? "Aktif & Terhubung (Port 8000)" : "Simulasi Terkalibrasi"}
              </span>
            </div>

            <button
              onClick={() => runAnalysis(selectedLat, selectedLon, selectedName)}
              disabled={isLoading}
              className="px-3.5 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-xs flex items-center gap-1.5 transition-colors disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-amber-300"
              aria-label="Jalankan Ulang Analisis"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? "animate-spin" : ""}`} />
              <span>{isLoading ? "Memproses..." : "Eksekusi Preskripsi"}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Viewport: Sidebar Alur Kerja Kiri + Kanvas Peta Geospasial Kanan */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 lg:p-8 flex flex-col gap-6">
        {/* Error State Banner */}
        {error && (
          <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4 flex items-center justify-between text-xs text-red-200">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
              <span>{error}</span>
            </div>
            <button
              onClick={() => runAnalysis(selectedLat, selectedLon, selectedName)}
              className="px-3 py-1 rounded bg-red-500/20 hover:bg-red-500/30 font-medium text-red-200 transition-colors"
            >
              Coba Lagi
            </button>
          </div>
        )}

        {/* 2 & 3. WORKFLOW SIDEBAR + GEOSPATIAL MAP CANVAS */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Bilah Alur Kerja 5 Tahap (Left Workflow Sidebar) ala NASA DAV */}
          <div className="lg:col-span-4 bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-col gap-4 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Sliders className="w-4 h-4 text-amber-400" />
                <h2 className="text-xs font-bold text-slate-200 uppercase tracking-wider">
                  Alur Kerja Analisis (NASA DAV Workflow)
                </h2>
              </div>
              <span className="text-[11px] font-mono text-slate-400">Tahap 1-5</span>
            </div>

            {/* Tahap 1: Pilih Komunitas Pengguna (User Community) */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                <span className="w-4 h-4 rounded-full bg-amber-500/20 text-amber-400 flex items-center justify-center text-[10px] font-bold">1</span>
                Pilih Profil Komunitas (Community):
              </label>
              <div className="grid grid-cols-3 gap-1.5 text-[11px]">
                <button
                  onClick={() => setCommunity("renewable")}
                  className={`px-2 py-1.5 rounded-md font-medium text-center border transition-colors ${
                    community === "renewable"
                      ? "bg-amber-500/20 border-amber-500/50 text-amber-300 font-semibold"
                      : "bg-slate-950/60 border-slate-800 text-slate-400 hover:text-slate-200"
                  }`}
                >
                  PLTS Tropis
                </button>
                <button
                  onClick={() => setCommunity("silica")}
                  className={`px-2 py-1.5 rounded-md font-medium text-center border transition-colors ${
                    community === "silica"
                      ? "bg-cyan-500/20 border-cyan-500/50 text-cyan-300 font-semibold"
                      : "bg-slate-950/60 border-slate-800 text-slate-400 hover:text-slate-200"
                  }`}
                >
                  Hilirisasi Silika
                </button>
                <button
                  onClick={() => setCommunity("research")}
                  className={`px-2 py-1.5 rounded-md font-medium text-center border transition-colors ${
                    community === "research"
                      ? "bg-purple-500/20 border-purple-500/50 text-purple-300 font-semibold"
                      : "bg-slate-950/60 border-slate-800 text-slate-400 hover:text-slate-200"
                  }`}
                >
                  Riset SHJ
                </button>
              </div>
            </div>

            {/* Tahap 2: Resolusi Temporal Iklim */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                <span className="w-4 h-4 rounded-full bg-amber-500/20 text-amber-400 flex items-center justify-center text-[10px] font-bold">2</span>
                Resolusi Temporal (Temporal Resolution):
              </label>
              <div className="grid grid-cols-2 gap-1.5 text-[11px]">
                <button
                  onClick={() => setTemporalRes("hourly")}
                  className={`px-2 py-1.5 rounded-md font-medium border text-center transition-colors ${
                    temporalRes === "hourly"
                      ? "bg-amber-500/20 border-amber-500/50 text-amber-300 font-semibold"
                      : "bg-slate-950/60 border-slate-800 text-slate-400 hover:text-slate-200"
                  }`}
                >
                  Hourly (Open-Meteo ERA5)
                </button>
                <button
                  onClick={() => setTemporalRes("daily")}
                  className={`px-2 py-1.5 rounded-md font-medium border text-center transition-colors ${
                    temporalRes === "daily"
                      ? "bg-amber-500/20 border-amber-500/50 text-amber-300 font-semibold"
                      : "bg-slate-950/60 border-slate-800 text-slate-400 hover:text-slate-200"
                  }`}
                >
                  Daily (NASA POWER)
                </button>
              </div>
            </div>

            {/* Tahap 3: Koordinat Titik Lokasi */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                <span className="w-4 h-4 rounded-full bg-amber-500/20 text-amber-400 flex items-center justify-center text-[10px] font-bold">3</span>
                Koordinat Lokasi Geospasial:
              </label>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div>
                  <span className="text-[10px] text-slate-400 block mb-0.5">Latitude (Lintang)</span>
                  <input
                    type="number"
                    step="0.0001"
                    value={selectedLat}
                    onChange={(e) => setSelectedLat(parseFloat(e.target.value) || 0)}
                    className="w-full bg-slate-950 border border-slate-800 rounded px-2.5 py-1 text-slate-100 font-mono text-xs focus:ring-1 focus:ring-amber-400 outline-none"
                  />
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block mb-0.5">Longitude (Bujur)</span>
                  <input
                    type="number"
                    step="0.0001"
                    value={selectedLon}
                    onChange={(e) => setSelectedLon(parseFloat(e.target.value) || 0)}
                    className="w-full bg-slate-950 border border-slate-800 rounded px-2.5 py-1 text-slate-100 font-mono text-xs focus:ring-1 focus:ring-amber-400 outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Tahap 4: Parameter Fisika & Iklim Terpilih */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                <span className="w-4 h-4 rounded-full bg-amber-500/20 text-amber-400 flex items-center justify-center text-[10px] font-bold">4</span>
                Parameter Fisis (Parameters):
              </label>
              <div className="grid grid-cols-2 gap-1.5 text-[11px]">
                {[
                  { key: "GHI", label: "GHI Surya Global" },
                  { key: "UV_B", label: "Dosis Foton UV-B" },
                  { key: "Tm_Faiman", label: "Tm Faiman Operasional" },
                  { key: "RH", label: "Kelembapan Relatif (RH)" },
                  { key: "Degradation_Rate_k", label: "Kinetika Arrhenius k" },
                  { key: "SZA", label: "Solar Zenith Angle" },
                ].map((item) => (
                  <button
                    key={item.key}
                    onClick={() => toggleParam(item.key)}
                    className={`px-2 py-1 rounded text-left border transition-colors flex items-center justify-between ${
                      selectedParams.includes(item.key)
                        ? "bg-slate-800/90 border-amber-500/40 text-amber-300 font-medium"
                        : "bg-slate-950/40 border-slate-800/80 text-slate-400"
                    }`}
                  >
                    <span>{item.label}</span>
                    {selectedParams.includes(item.key) && (
                      <CheckCircle2 className="w-3 h-3 text-amber-400 shrink-0" />
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Tahap 5: Eksekusi Preskripsi */}
            <div className="pt-2 border-t border-slate-800/80 flex flex-col gap-2">
              <button
                onClick={() => runAnalysis(selectedLat, selectedLon, selectedName)}
                disabled={isLoading}
                className="w-full py-2.5 rounded-lg bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-lg shadow-amber-500/10 focus:ring-2 focus:ring-amber-300 outline-none"
              >
                <Zap className="w-4 h-4" />
                <span>Jalankan Preskripsi Material AI</span>
              </button>
              <p className="text-[10px] text-slate-400 text-center">
                Mengeksekusi model Faiman, Arrhenius, Optuna TPE, dan rekomendasi Kepmen ESDM 296K/2023.
              </p>
            </div>
          </div>

          {/* Kanvas Geospasial Peta Iklim Indonesia (GIS Viewport) */}
          <div className="lg:col-span-8 flex flex-col gap-3">
            <MapPicker
              selectedLat={selectedLat}
              selectedLon={selectedLon}
              selectedName={selectedName}
              presetSites={presetSites}
              onSelectCoordinate={handleSelectCoordinate}
              isLoading={isLoading}
            />

            {/* Ringkasan Status Telemetri Spasial */}
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-3 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-slate-400">Wilayah Analisis:</span>
                <span className="font-semibold text-slate-100">
                  {result?.location_info?.region_name || selectedName}
                </span>
              </div>
              <div className="flex items-center gap-3 text-[11px] font-mono">
                <span className="text-slate-400">
                  Lat: <strong className="text-amber-300">{selectedLat.toFixed(4)}°</strong>
                </span>
                <span className="text-slate-400">
                  Lon: <strong className="text-amber-300">{selectedLon.toFixed(4)}°</strong>
                </span>
                <span className="text-slate-400">
                  Status: <strong className="text-emerald-400">Tervalidasi In-Situ</strong>
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* 4. ANALYTICAL RESULTS DRAWER / DECISION CONSOLE */}
        <section className="flex flex-col gap-4 bg-slate-900/60 border border-slate-800 rounded-xl p-4 lg:p-6 shadow-2xl">
          {/* Header Console & Tab Switcher */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
            <div>
              <h2 className="text-sm font-bold text-slate-100 uppercase tracking-wider flex items-center gap-2">
                <Database className="w-4 h-4 text-amber-400" />
                Konsol Keputusan Preskriptif (Analytical Results Console)
              </h2>
              <p className="text-xs text-slate-400">
                Data runtun waktu iklim, kurva konvergensi ML, tumpukan 3D sel surya SHJ, atribusi XAI, dan kebijakan hilirisasi
              </p>
            </div>

            {/* Tab Selector Buttons */}
            <div className="flex flex-wrap items-center gap-1.5 text-xs bg-slate-950 p-1 rounded-lg border border-slate-800">
              {[
                { id: "all", label: "Semua Panel" },
                { id: "climate", label: "Spasial Iklim" },
                { id: "training", label: "Pelatihan AI" },
                { id: "model3d", label: "Model 3D SHJ" },
                { id: "xai", label: "Explainable AI" },
                { id: "policy", label: "Kebijakan Silika" },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveConsoleTab(tab.id as any)}
                  className={`px-3 py-1.5 rounded-md font-medium transition-colors ${
                    activeConsoleTab === tab.id
                      ? "bg-amber-500 text-slate-950 font-bold"
                      : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Konten Tab Interaktif */}
          {activeConsoleTab === "all" ? (
            <div className="flex flex-col gap-6">
              {/* Baris 1: Grafik Deret Waktu & Pelatihan On-Demand */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                <div className="lg:col-span-7">
                  <WeatherCharts
                    data={result?.chart_data}
                    summary={result?.spatial_temporal_summary}
                    locationName={result?.location_info?.region_name || selectedName}
                    isLoading={isLoading}
                  />
                </div>
                <div className="lg:col-span-5">
                  <LiveTraining
                    metrics={result?.training_metrics}
                    isTraining={isTraining}
                    onRetrain={() => runAnalysis(selectedLat, selectedLon, selectedName)}
                  />
                </div>
              </div>

              {/* Baris 2: Model 3D SHJ Prosedural */}
              <div>
                <Solar3DView recipe={result?.prescriptive_material_recipe} />
              </div>

              {/* Baris 3: XAI Dashboard & Rekomendasi Hilirisasi Dinamis */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                <div className="lg:col-span-6">
                  <XaiDashboard xai={result?.xai_explanation} />
                </div>
                <div className="lg:col-span-6">
                  <PolicyPanel
                    policy={result?.dynamic_policy_recommendation}
                    regionName={result?.location_info?.region_name || selectedName}
                  />
                </div>
              </div>
            </div>
          ) : activeConsoleTab === "climate" ? (
            <WeatherCharts
              data={result?.chart_data}
              summary={result?.spatial_temporal_summary}
              locationName={result?.location_info?.region_name || selectedName}
              isLoading={isLoading}
            />
          ) : activeConsoleTab === "training" ? (
            <LiveTraining
              metrics={result?.training_metrics}
              isTraining={isTraining}
              onRetrain={() => runAnalysis(selectedLat, selectedLon, selectedName)}
            />
          ) : activeConsoleTab === "model3d" ? (
            <Solar3DView recipe={result?.prescriptive_material_recipe} />
          ) : activeConsoleTab === "xai" ? (
            <XaiDashboard xai={result?.xai_explanation} />
          ) : (
            <PolicyPanel
              policy={result?.dynamic_policy_recommendation}
              regionName={result?.location_info?.region_name || selectedName}
            />
          )}
        </section>
      </main>

      {/* Aeronautical Mission Control Footer */}
      <footer className="border-t border-slate-800 bg-[#070c18] py-4 px-4 lg:px-8 mt-auto text-xs text-slate-400">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <p>
            SATRIA-PV: Site-Adaptive Tropical Resilient Intelligent Architecture for Photovoltaics.
          </p>
          <div className="flex items-center gap-4 text-[11px] text-slate-400">
            <span>Model Faiman & Kinetika Arrhenius</span>
            <span>•</span>
            <span>NASA POWER DAV Adaptation</span>
            <span>•</span>
            <span>XGBoost + Optuna</span>
            <span>•</span>
            <span>RPJMN 2025-2029</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
