"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Activity, AlertTriangle, RefreshCw, Sun, Play, MapPin } from "lucide-react";
import { api, type BmkgDistrictOption, type LocationDataResponse } from "@/services/api";
import type { AnalysisResponse } from "@/types";
import { AnalysisSidebar, type WorkspaceMenu } from "@/components/AnalysisSidebar";
import type { DataSource, TemporalResolution, VisualType } from "@/components/AnalysisSidebar";
import { LocationDataView } from "@/components/LocationDataView";
import { MapPicker } from "@/components/MapPicker";
import { WeatherCharts } from "@/components/WeatherCharts";
import { LiveTraining } from "@/components/LiveTraining";
import { Solar3DView } from "@/components/Solar3DView";
import { XaiDashboard } from "@/components/XaiDashboard";
import { PolicyPanel } from "@/components/PolicyPanel";

const sidebarFieldClass = "w-full min-w-0 h-9 rounded-md border border-slate-700 bg-slate-950 px-2 text-xs text-slate-100 focus:outline-none focus:ring-2 focus:ring-amber-400";
const sidebarLabelClass = "flex min-w-0 flex-col gap-1 text-[11px] font-medium text-slate-300";
const sidebarActionClass = "flex min-h-10 w-full items-center justify-center gap-2 rounded-md bg-amber-500 px-2 text-xs font-bold text-slate-950 disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-amber-300";
const parameters = [{ id: "GHI", label: "Radiasi global (GHI)" }, { id: "UV_B", label: "Indeks UV" }, { id: "Ta", label: "Suhu udara" }, { id: "RH", label: "Kelembapan" }, { id: "wind_speed", label: "Kecepatan angin" }];

export default function HomePage() {
  const [selectedLat, setSelectedLat] = useState(-2.5);
  const [selectedLon, setSelectedLon] = useState(118.0);
  const [selectedName, setSelectedName] = useState("Titik koordinat awal");
  const [activeMenu, setActiveMenu] = useState<WorkspaceMenu>("location");
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [source, setSource] = useState<DataSource>("open-meteo");
  const [temporal, setTemporal] = useState<TemporalResolution>("daily");
  const [startDate, setStartDate] = useState("2024-01-01");
  const [endDate, setEndDate] = useState("2024-12-31");
  const [selectedParams, setSelectedParams] = useState(["GHI", "Ta", "RH"]);
  const [bmkgAdm4, setBmkgAdm4] = useState("");
  const [bmkgDistricts, setBmkgDistricts] = useState<BmkgDistrictOption[]>([]);
  const [bmkgDistrictKey, setBmkgDistrictKey] = useState("");
  const [bmkgLocationsLoading, setBmkgLocationsLoading] = useState(false);
  const [bmkgLocationError, setBmkgLocationError] = useState<string | null>(null);
  const [nTrials, setNTrials] = useState(5);
  const [visualType, setVisualType] = useState<VisualType>("line");
  const [visualParam, setVisualParam] = useState("GHI");
  const [prescriptiveView, setPrescriptiveView] = useState<"model" | "analysis">("model");
  const [locationData, setLocationData] = useState<LocationDataResponse | null>(null);
  const [dataLoading, setDataLoading] = useState(false);
  const [training, setTraining] = useState(false);
  const [analysisLoading, setAnalysisLoading] = useState(false);
  const [backendConnected, setBackendConnected] = useState<boolean | null>(null);
  const [dataError, setDataError] = useState<string | null>(null);
  const [analysisError, setAnalysisError] = useState<string | null>(null);
  const [result, setResult] = useState<AnalysisResponse | null>(null);

  useEffect(() => {
    let active = true;
    const checkBackend = async () => {
      const connected = await api.health();
      if (active) setBackendConnected(connected);
    };
    void checkBackend();
    const intervalId = window.setInterval(checkBackend, 15000);
    return () => {
      active = false;
      window.clearInterval(intervalId);
    };
  }, []);

  useEffect(() => {
    if (source !== "bmkg") return;
    let active = true;
    setBmkgDistricts([]);
    setBmkgDistrictKey("");
    setBmkgAdm4("");
    setBmkgLocationsLoading(true);
    setBmkgLocationError(null);
    void api.getBmkgLocations(selectedLat, selectedLon).then((response) => {
      if (!active) return;
      setBmkgDistricts(response.districts);
      const nearestDistrict = response.districts[0];
      setBmkgDistrictKey(nearestDistrict?.key ?? "");
      setBmkgAdm4(nearestDistrict?.villages[0]?.adm4 ?? "");
    }).catch((error) => {
      if (active) setBmkgLocationError(error instanceof Error ? error.message : "Daftar kecamatan BMKG gagal dimuat.");
    }).finally(() => {
      if (active) setBmkgLocationsLoading(false);
    });
    return () => { active = false; };
  }, [source, selectedLat, selectedLon]);

  const setDataSource = (next: DataSource) => {
    setSource(next);
    if (next === "bmkg") {
      setTemporal("three-hourly");
      setSelectedParams(["Ta", "RH", "wind_speed"]);
    } else {
      if (temporal === "three-hourly") setTemporal("daily");
      if (source === "bmkg") setSelectedParams(["GHI", "Ta", "RH"]);
    }
  };

  const handleSelectCoordinate = (lat: number, lon: number, name?: string) => {
    setSelectedLat(lat);
    setSelectedLon(lon);
    setSelectedName(name || `Titik ${lat.toFixed(4)}, ${lon.toFixed(4)}`);
    setBmkgDistricts([]);
    setBmkgDistrictKey("");
    setBmkgAdm4("");
    setLocationData(null);
    setResult(null);
    setDataError(null);
    setAnalysisError(null);
  };

  const fetchData = useCallback(async () => {
    setDataLoading(true);
    setDataError(null);
    try {
      const response = await api.fetchLocationData({
        latitude: selectedLat,
        longitude: selectedLon,
        source,
        temporal_resolution: temporal,
        start_date: startDate,
        end_date: endDate,
        parameters: selectedParams,
        bmkg_adm4: bmkgAdm4 || undefined,
      });
      setLocationData(response);
      setBackendConnected(true);
    } catch (error) {
      setBackendConnected(false);
      setDataError(error instanceof Error ? error.message : "Pengambilan data gagal.");
    } finally {
      setDataLoading(false);
    }
  }, [selectedLat, selectedLon, source, temporal, startDate, endDate, selectedParams, bmkgAdm4]);

  const runTraining = useCallback(async () => {
    if (source === "bmkg") {
      setAnalysisError("Training memerlukan deret radiasi dan meteorologi dari Open-Meteo atau NASA POWER.");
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
        start_date: startDate,
        end_date: endDate,
        n_trials: nTrials,
        source,
      });
      setResult(response);
      setBackendConnected(true);
    } catch (error) {
      setBackendConnected(false);
      setAnalysisError(error instanceof Error ? error.message : "Training gagal dijalankan.");
    } finally {
      setTraining(false);
      setAnalysisLoading(false);
    }
  }, [source, selectedLat, selectedLon, selectedName, startDate, endDate, nTrials]);

  const trainingVisualization: LocationDataResponse | null = result?.chart_data?.length
    ? { source: `${source === "nasa-power" ? "NASA POWER" : "Open-Meteo"} · data training`, temporal_resolution: "sesuai periode training", rows: result.chart_data.map((point) => ({ ...point })) }
    : null;
  const ghiValues = locationData?.rows.map((row) => row.GHI).filter((value): value is number => typeof value === "number") ?? [];
  const heatmapValue = ghiValues.length ? ghiValues.reduce((sum, value) => sum + value, 0) / ghiValues.length : null;
  const updateCoordinate = (axis: "latitude" | "longitude", value: number) => {
    if (!Number.isFinite(value)) return;
    const lat = axis === "latitude" ? value : selectedLat;
    const lon = axis === "longitude" ? value : selectedLon;
    if (lat < -90 || lat > 90 || lon < -180 || lon > 180) return;
    setSelectedLat(lat);
    setSelectedLon(lon);
    setSelectedName(`Titik ${lat.toFixed(4)}, ${lon.toFixed(4)}`);
    setBmkgDistricts([]);
    setBmkgDistrictKey("");
    setBmkgAdm4("");
    setLocationData(null);
    setResult(null);
  };

  const temporalOptions: Array<{ value: TemporalResolution; label: string }> = source === "bmkg"
    ? [{ value: "three-hourly", label: "Per 3 jam · prakiraan 3 hari" }]
    : source === "nasa-power"
      ? [
          { value: "hourly", label: "Jam-jaman · NASA POWER" },
          { value: "daily", label: "Harian · NASA POWER" },
          { value: "weekly", label: "Mingguan · agregasi harian" },
          { value: "monthly", label: "Bulanan · NASA POWER" },
          { value: "yearly", label: "Tahunan · agregasi bulanan" },
        ]
      : [
          { value: "hourly", label: "Jam-jaman · Open-Meteo" },
          { value: "daily", label: "Harian · Open-Meteo" },
          { value: "weekly", label: "Mingguan · agregasi harian" },
          { value: "monthly", label: "Bulanan · agregasi harian" },
          { value: "yearly", label: "Tahunan · agregasi harian" },
        ];
  const availableParameters = source === "bmkg"
    ? parameters.filter((item) => ["Ta", "RH", "wind_speed"].includes(item.id))
    : parameters;
  const selectedBmkgDistrict = bmkgDistricts.find((district) => district.key === bmkgDistrictKey);

  const menuConfiguration = activeMenu === "location" ? <div className="flex flex-col gap-3">
    <p className="text-[11px] font-semibold text-slate-300">Koordinat lokasi</p>
    <label className={sidebarLabelClass}>Latitude<input className={sidebarFieldClass} type="number" step="0.0001" min="-90" max="90" value={selectedLat} onChange={(event) => { if (event.target.value !== "") updateCoordinate("latitude", Number(event.target.value)); }} /></label>
    <label className={sidebarLabelClass}>Longitude<input className={sidebarFieldClass} type="number" step="0.0001" min="-180" max="180" value={selectedLon} onChange={(event) => { if (event.target.value !== "") updateCoordinate("longitude", Number(event.target.value)); }} /></label>
    <p className="text-[10px] leading-relaxed text-slate-500">Pilih titik pada peta di samping atau masukkan koordinat di sini.</p>
  </div> : activeMenu === "data" ? <div className="flex flex-col gap-3">
    <label className={sidebarLabelClass}>Sumber API<select className={sidebarFieldClass} value={source} onChange={(event) => setDataSource(event.target.value as DataSource)}><option value="open-meteo">Open-Meteo Archive</option><option value="nasa-power">NASA POWER</option><option value="bmkg">BMKG Data Terbuka</option></select></label>
    <label className={sidebarLabelClass}>Resolusi<select className={sidebarFieldClass} value={temporal} onChange={(event) => setTemporal(event.target.value as TemporalResolution)}>{temporalOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}</select></label>
    {source === "bmkg" ? <>
      <p className="text-[10px] leading-relaxed text-slate-400">Prakiraan BMKG tersedia per 3 jam untuk 3 hari ke depan. Pilih kecamatan terdekat, lalu desa/kelurahan untuk kode ADM4.</p>
      {bmkgLocationsLoading && <p role="status" className="text-[11px] text-amber-300">Mencari kecamatan dan desa terdekat...</p>}
      {bmkgLocationError && <p role="alert" className="text-[11px] text-red-300">{bmkgLocationError}</p>}
      {!bmkgLocationsLoading && bmkgDistricts.length > 0 && <>
        <label className={sidebarLabelClass}>Kecamatan sekitar titik<select className={sidebarFieldClass} value={bmkgDistrictKey} onChange={(event) => { const nextKey = event.target.value; setBmkgDistrictKey(nextKey); setBmkgAdm4(bmkgDistricts.find((district) => district.key === nextKey)?.villages[0]?.adm4 ?? ""); }}>{bmkgDistricts.map((district) => <option key={district.key} value={district.key}>{district.name} · {district.city}</option>)}</select></label>
        <label className={sidebarLabelClass}>Desa/kelurahan (ADM4)<select className={sidebarFieldClass} value={bmkgAdm4} onChange={(event) => setBmkgAdm4(event.target.value)}>{selectedBmkgDistrict?.villages.map((village) => <option key={village.adm4} value={village.adm4}>{village.name} · {village.distance_km} km</option>)}</select></label>
        {selectedBmkgDistrict && <p className="text-[10px] leading-relaxed text-slate-500">{selectedBmkgDistrict.city}, {selectedBmkgDistrict.province}. Kode ADM4 dipilih dari desa terdekat terhadap titik peta.</p>}
      </>}
    </> : <>
      <label className={sidebarLabelClass}>Mulai<input className={sidebarFieldClass} type="date" value={startDate} onChange={(event) => setStartDate(event.target.value)} /></label>
      <label className={sidebarLabelClass}>Akhir<input className={sidebarFieldClass} type="date" value={endDate} onChange={(event) => setEndDate(event.target.value)} /></label>
      <p className="text-[10px] leading-relaxed text-slate-500">NASA POWER memakai resolusi native hourly/daily/monthly; mingguan dan tahunan diagregasi sesuai data yang diambil. Open-Meteo Archive menyediakan hourly/daily, resolusi lebih rendah diagregasi.</p>
    </>}
    <fieldset><legend className="mb-1 text-[11px] font-semibold text-slate-300">Parameter tersedia</legend><div className="flex flex-col gap-1.5">{availableParameters.map((item) => <label key={item.id} className="flex min-h-8 items-center gap-2 text-[11px] text-slate-300"><input type="checkbox" className="h-4 w-4 accent-amber-500" checked={selectedParams.includes(item.id)} onChange={() => setSelectedParams(selectedParams.includes(item.id) ? selectedParams.filter((p) => p !== item.id) : [...selectedParams, item.id])} />{item.label}</label>)}</div></fieldset>
    <button onClick={fetchData} disabled={dataLoading || (source === "bmkg" && (!bmkgAdm4 || bmkgLocationsLoading))} className={sidebarActionClass}><RefreshCw className={`h-4 w-4 ${dataLoading ? "animate-spin" : ""}`} />{dataLoading ? "Mengambil..." : "Ambil data"}</button>
  </div> : activeMenu === "training" ? <div className="flex flex-col gap-3">
    <label className={sidebarLabelClass}>Sumber data<select className={sidebarFieldClass} value={source === "bmkg" ? "open-meteo" : source} onChange={(event) => setDataSource(event.target.value as DataSource)}><option value="open-meteo">Open-Meteo</option><option value="nasa-power">NASA POWER</option></select></label>
    <label className={sidebarLabelClass}>Mulai<input className={sidebarFieldClass} type="date" value={startDate} onChange={(event) => setStartDate(event.target.value)} /></label>
    <label className={sidebarLabelClass}>Akhir<input className={sidebarFieldClass} type="date" value={endDate} onChange={(event) => setEndDate(event.target.value)} /></label>
    <label className={sidebarLabelClass}>Trial: {nTrials}<input type="range" min="3" max="20" value={nTrials} onChange={(event) => setNTrials(Number(event.target.value))} className="w-full accent-amber-500" /></label>
    <button onClick={runTraining} disabled={training} className={sidebarActionClass}><Play className="h-4 w-4" />{training ? "Melatih..." : "Latih model"}</button>
  </div> : activeMenu === "visualize" ? <div className="flex flex-col gap-3">
    <label className={sidebarLabelClass}>Bentuk<select className={sidebarFieldClass} value={visualType} onChange={(event) => setVisualType(event.target.value as VisualType)}><option value="line">Plot garis</option><option value="area">Area</option><option value="bar">Diagram batang</option><option value="pie">Diagram lingkaran</option></select></label>
    <label className={sidebarLabelClass}>Parameter<select className={sidebarFieldClass} value={visualParam} onChange={(event) => setVisualParam(event.target.value)}>{parameters.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}</select></label>
  </div> : <div className="flex flex-col gap-3">
    <label className={sidebarLabelClass}>Tampilan hasil<select className={sidebarFieldClass} value={prescriptiveView} onChange={(event) => setPrescriptiveView(event.target.value as "model" | "analysis")}><option value="model">Model 3D lapisan SHJ</option><option value="analysis">Analisis & rekomendasi</option></select></label>
    <p className="text-[10px] leading-relaxed text-slate-500">Hasil mengikuti lokasi dan data yang digunakan saat training.</p>
    <button onClick={runTraining} disabled={training} className={sidebarActionClass}><Play className="h-4 w-4" />{training ? "Memproses..." : "Perbarui analisis"}</button>
  </div>;

  return (
    <div className="min-h-screen bg-[#070c18] text-slate-100 flex flex-col font-sans">
      <header className="sticky top-0 z-40 border-b border-slate-800 bg-[#070c18]/95 px-4 py-3 backdrop-blur-md lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-lg border border-amber-500/30 bg-amber-500/10 text-amber-400"><Sun className="h-5 w-5" /></div>
            <div><p className="font-mono text-[11px] font-bold tracking-wide text-amber-400">SATRIA-PV · DATA ACCESS</p><h1 className="text-sm font-bold tracking-tight sm:text-base">Spatial Data & Prescriptive Viewer</h1></div>
          </div>
          <div className="flex items-center gap-3 text-xs">
            <div className="hidden items-center gap-2 text-slate-400 sm:flex"><span className={`h-2 w-2 rounded-full ${backendConnected ? "bg-emerald-400" : backendConnected === false ? "bg-red-400" : "bg-slate-600"}`} />API {backendConnected ? "terhubung" : backendConnected === false ? "tidak terhubung" : "belum digunakan"}</div>
            {activeMenu === "data" && <button onClick={fetchData} disabled={dataLoading} className="flex min-h-10 items-center gap-2 rounded-md border border-slate-700 bg-slate-900 px-3 text-slate-200 hover:bg-slate-800 disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-amber-400"><RefreshCw className={`h-3.5 w-3.5 ${dataLoading ? "animate-spin" : ""}`} />Muat data</button>}
          </div>
        </div>
      </header>

      <main className="flex-1 w-full p-3 sm:p-4 lg:p-6">
        {(analysisError || dataError) && <div role="alert" className="mb-4 flex items-start gap-2 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-200"><AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" /><span>{activeMenu === "data" || activeMenu === "location" ? dataError : analysisError || dataError}</span></div>}
        <section className="grid grid-cols-1 items-start gap-4 lg:grid-cols-12 lg:gap-5">
          <div className={isSidebarOpen ? "lg:col-span-3" : "lg:col-span-1"}>
            <AnalysisSidebar activeMenu={activeMenu} onMenuChange={setActiveMenu} configuration={menuConfiguration} isOpen={isSidebarOpen} onToggle={() => setIsSidebarOpen((open) => !open)} />
          </div>
          <div className={`${isSidebarOpen ? "lg:col-span-9" : "lg:col-span-11"} min-w-0 flex flex-col gap-4`}>
            {activeMenu === "location" && <>
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-900 p-4">
                <div><h2 className="font-semibold text-slate-100">Pilih Lokasi</h2><p className="mt-1 text-xs text-slate-400">Cari alamat atau pilih titik langsung pada peta untuk mengatur lokasi analisis.</p></div>
                <div className="flex items-center gap-2 rounded-lg border border-amber-500/25 bg-amber-500/5 px-3 py-2 font-mono text-xs text-amber-300"><MapPin className="h-4 w-4" />{selectedLat.toFixed(4)}°, {selectedLon.toFixed(4)}°</div>
              </div>
              <MapPicker selectedLat={selectedLat} selectedLon={selectedLon} selectedName={selectedName} onSelectCoordinate={handleSelectCoordinate} isLoading={dataLoading || analysisLoading} heatmapValue={heatmapValue} />
              <p className="text-xs text-slate-500">Lokasi aktif: <span className="text-slate-300">{selectedName}</span>. Koordinat ini digunakan oleh menu Data dan Training.</p>
            </>}
            {activeMenu === "data" && <LocationDataView data={locationData} isLoading={dataLoading} error={dataError} visualType={visualType} visualParam={visualParam} locationName={selectedName} />}
            {activeMenu === "training" && (result ? <div className="flex flex-col gap-4"><LiveTraining metrics={result.training_metrics} isTraining={training} onRetrain={runTraining} /><WeatherCharts data={result.chart_data} summary={result.spatial_temporal_summary} locationName={result.location_info.region_name} isLoading={analysisLoading} /></div> : <EmptyState icon={<Activity className="mb-3 h-5 w-5 text-amber-400" />} text="Konfigurasikan training di sidebar, lalu jalankan model untuk titik koordinat aktif." />)}
            {activeMenu === "visualize" && (trainingVisualization ? <LocationDataView data={trainingVisualization} isLoading={analysisLoading} error={analysisError} visualType={visualType} visualParam={visualParam} locationName={selectedName} /> : <EmptyState text="Belum ada data training. Jalankan training terlebih dahulu untuk memvisualisasikan hasilnya." />)}
            {activeMenu === "prescriptive" && (result ? prescriptiveView === "model" ? <Solar3DView recipe={result.prescriptive_material_recipe} /> : <div className="grid grid-cols-1 gap-4 xl:grid-cols-2"><XaiDashboard xai={result.xai_explanation} /><PolicyPanel policy={result.dynamic_policy_recommendation} regionName={result.location_info.region_name} /></div> : <EmptyState text="Belum ada hasil preskriptif. Jalankan training pada koordinat aktif untuk menghitung rekomendasi dan model 3D." />)}
          </div>
        </section>
      </main>

      <footer className="mt-auto border-t border-slate-800 bg-[#070c18] px-4 py-3 text-xs text-slate-500 lg:px-8"><div className="flex flex-wrap items-center justify-between gap-2"><span>SATRIA-PV · data iklim dan preskripsi sel surya SHJ berbasis lokasi</span><span>Open-Meteo · NASA POWER · BMKG</span></div></footer>
    </div>
  );
}

function EmptyState({ text, icon }: { text: string; icon?: React.ReactNode }) {
  return <div className="rounded-xl border border-slate-800 bg-slate-900 p-6 text-sm text-slate-400">{icon}{text}</div>;
}
