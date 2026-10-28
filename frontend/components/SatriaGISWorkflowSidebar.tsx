"use client";

import React, { useState } from "react";
import {
  MapPin,
  Calendar,
  Layers,
  ChevronDown,
  ChevronUp,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Loader2,
  CheckSquare,
  Square,
  Sun,
  Wind,
  Droplets,
  Thermometer,
  Zap,
  Info,
} from "lucide-react";

export interface GISWorkflowState {
  community: "renewable" | "silica" | "semiconductor";
  temporalResolution: "hourly" | "daily" | "climatology";
  latitude: number;
  longitude: number;
  siteName: string;
  startDate: string;
  endDate: string;
  selectedParams: string[];
  outputFormat: "json" | "csv" | "both";
}

interface SatriaGISWorkflowSidebarProps {
  state: GISWorkflowState;
  onChange: (updates: Partial<GISWorkflowState>) => void;
  onSubmit: () => void;
  loading: boolean;
  isOpen: boolean;
  onToggleOpen: () => void;
  sites: Array<{ site_name: string; latitude: number; longitude: number; province?: string }>;
}

export function SatriaGISWorkflowSidebar({
  state,
  onChange,
  onSubmit,
  loading,
  isOpen,
  onToggleOpen,
  sites,
}: SatriaGISWorkflowSidebarProps) {
  // Accordion section collapse state
  const [openSections, setOpenSections] = useState({
    community: true,
    temporal: true,
    spatial: true,
    time: true,
    params: true,
    output: true,
  });

  const toggleSection = (key: keyof typeof openSections) => {
    setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const toggleParam = (paramKey: string) => {
    if (state.selectedParams.includes(paramKey)) {
      onChange({
        selectedParams: state.selectedParams.filter((p) => p !== paramKey),
      });
    } else {
      onChange({
        selectedParams: [...state.selectedParams, paramKey],
      });
    }
  };

  if (!isOpen) {
    return (
      <div className="absolute top-3 left-3 z-[400]">
        <button
          onClick={onToggleOpen}
          className="flex items-center gap-2 px-3 py-2 rounded-xl bg-[#0a192f] text-white shadow-xl border border-slate-700 text-xs font-bold hover:bg-slate-800 transition"
          title="Buka Panel Parameter DAV"
        >
          <ChevronRight className="w-4 h-4 text-sky-400" />
          <span>Panel Kontrol DAV</span>
        </button>
      </div>
    );
  }

  return (
    <aside className="w-80 sm:w-96 h-full bg-white/98 backdrop-blur-md border-r border-slate-200/90 shadow-2xl flex flex-col z-[400] text-slate-800 text-xs overflow-hidden transition-all duration-300">
      {/* Sidebar Header matching NASA POWER DAV */}
      <div className="p-3.5 bg-[#0a192f] text-white flex items-center justify-between border-b border-slate-700/80 shrink-0">
        <div className="flex items-center gap-2">
          <div className="w-2.5 h-2.5 rounded-full bg-sky-400 animate-pulse" />
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-100">
            Alur Ekstraksi Data & Preskripsi
          </h2>
        </div>
        <button
          onClick={onToggleOpen}
          className="p-1 rounded-md text-slate-400 hover:text-white hover:bg-slate-800 transition"
          title="Tutup Panel Kontrol"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
      </div>

      {/* Scrollable Workflow Steps Body */}
      <div className="flex-1 overflow-y-auto divide-y divide-slate-100 p-1">
        {/* STEP 1: USER COMMUNITY */}
        <div className="p-3">
          <button
            onClick={() => toggleSection("community")}
            className="w-full flex items-center justify-between font-bold text-slate-900 mb-2"
          >
            <span className="flex items-center gap-1.5">
              <span className="w-5 h-5 rounded-md bg-sky-100 text-sky-700 flex items-center justify-center font-bold text-[10px]">
                1
              </span>
              <span>Sektor Pengguna (*User Community*)</span>
            </span>
            {openSections.community ? <ChevronUp className="w-3.5 h-3.5 text-slate-400" /> : <ChevronDown className="w-3.5 h-3.5 text-slate-400" />}
          </button>

          {openSections.community && (
            <div className="space-y-1.5 pl-6">
              {[
                { id: "renewable", label: "Energi Terbarukan (Fotovoltaik SHJ)", desc: "Optimasi sistem PLTS & mitigasi UVID" },
                { id: "silica", label: "Hilirisasi Pasir Silika (ESDM 296.K)", desc: "Peningkatan nilai tambah pasir kuarsa 25x" },
                { id: "semiconductor", label: "Fisika Material & Semikonduktor", desc: "Kinetika disosiasi ikatan Si-H & pasivasi" },
              ].map((item) => (
                <label
                  key={item.id}
                  className={`flex items-start gap-2 p-2 rounded-xl border cursor-pointer transition ${
                    state.community === item.id
                      ? "bg-sky-50/70 border-sky-300 text-sky-950 shadow-xs"
                      : "border-slate-200/70 hover:bg-slate-50 text-slate-700"
                  }`}
                >
                  <input
                    type="radio"
                    name="community"
                    checked={state.community === item.id}
                    onChange={() => onChange({ community: item.id as any })}
                    className="mt-0.5 text-sky-600 focus:ring-sky-500"
                  />
                  <div>
                    <div className="font-bold text-[11px] leading-tight">{item.label}</div>
                    <div className="text-[10px] text-slate-500 mt-0.5">{item.desc}</div>
                  </div>
                </label>
              ))}
            </div>
          )}
        </div>

        {/* STEP 2: TEMPORAL AVERAGE */}
        <div className="p-3">
          <button
            onClick={() => toggleSection("temporal")}
            className="w-full flex items-center justify-between font-bold text-slate-900 mb-2"
          >
            <span className="flex items-center gap-1.5">
              <span className="w-5 h-5 rounded-md bg-sky-100 text-sky-700 flex items-center justify-center font-bold text-[10px]">
                2
              </span>
              <span>Resolusi Temporal (*Temporal Average*)</span>
            </span>
            {openSections.temporal ? <ChevronUp className="w-3.5 h-3.5 text-slate-400" /> : <ChevronDown className="w-3.5 h-3.5 text-slate-400" />}
          </button>

          {openSections.temporal && (
            <div className="grid grid-cols-3 gap-1.5 pl-6">
              {[
                { id: "hourly", label: "Jam-jaman" },
                { id: "daily", label: "Harian" },
                { id: "climatology", label: "Klimatologi" },
              ].map((res) => (
                <button
                  key={res.id}
                  type="button"
                  onClick={() => onChange({ temporalResolution: res.id as any })}
                  className={`py-1.5 px-2 rounded-lg text-center font-semibold text-[11px] border transition ${
                    state.temporalResolution === res.id
                      ? "bg-sky-600 border-sky-600 text-white shadow-xs font-bold"
                      : "border-slate-200 hover:bg-slate-50 text-slate-700"
                  }`}
                >
                  {res.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* STEP 3: SPATIAL COORDINATES (POINT SELECTION) */}
        <div className="p-3">
          <button
            onClick={() => toggleSection("spatial")}
            className="w-full flex items-center justify-between font-bold text-slate-900 mb-2"
          >
            <span className="flex items-center gap-1.5">
              <span className="w-5 h-5 rounded-md bg-sky-100 text-sky-700 flex items-center justify-center font-bold text-[10px]">
                3
              </span>
              <span>Koordinat Titik Spasial (*Location*)</span>
            </span>
            {openSections.spatial ? <ChevronUp className="w-3.5 h-3.5 text-slate-400" /> : <ChevronDown className="w-3.5 h-3.5 text-slate-400" />}
          </button>

          {openSections.spatial && (
            <div className="space-y-2.5 pl-6">
              <div className="p-2 rounded-lg bg-sky-50 border border-sky-100 text-[10.5px] text-sky-900 flex items-start gap-1.5">
                <Info className="w-3.5 h-3.5 text-sky-600 shrink-0 mt-0.5" />
                <span>
                  Klik titik mana saja di peta interaktif untuk menentukan koordinat target secara presisi.
                </span>
              </div>

              {/* Lat & Lon inputs */}
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">
                    Latitude (Lintang)
                  </label>
                  <input
                    type="number"
                    step="0.0001"
                    value={state.latitude}
                    onChange={(e) => onChange({ latitude: parseFloat(e.target.value) || 0 })}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 font-mono text-xs focus:ring-1 focus:ring-sky-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">
                    Longitude (Bujur)
                  </label>
                  <input
                    type="number"
                    step="0.0001"
                    value={state.longitude}
                    onChange={(e) => onChange({ longitude: parseFloat(e.target.value) || 0 })}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 font-mono text-xs focus:ring-1 focus:ring-sky-500 focus:outline-none"
                  />
                </div>
              </div>

              {/* Indonesian Preset Stations */}
              <div>
                <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">
                  Preset Stasiun Iklim Indonesia:
                </label>
                <div className="grid grid-cols-3 gap-1">
                  {sites.map((s) => (
                    <button
                      key={s.site_name}
                      type="button"
                      onClick={() =>
                        onChange({
                          siteName: s.site_name,
                          latitude: s.latitude,
                          longitude: s.longitude,
                        })
                      }
                      className={`px-2 py-1 rounded-md text-[10px] font-bold border transition truncate ${
                        state.siteName === s.site_name
                          ? "bg-slate-900 border-slate-900 text-white"
                          : "border-slate-200 hover:bg-slate-100 text-slate-700"
                      }`}
                      title={`${s.site_name} (${s.latitude.toFixed(2)}°, ${s.longitude.toFixed(2)}°)`}
                    >
                      {s.site_name}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* STEP 4: TIME EXTENT */}
        <div className="p-3">
          <button
            onClick={() => toggleSection("time")}
            className="w-full flex items-center justify-between font-bold text-slate-900 mb-2"
          >
            <span className="flex items-center gap-1.5">
              <span className="w-5 h-5 rounded-md bg-sky-100 text-sky-700 flex items-center justify-center font-bold text-[10px]">
                4
              </span>
              <span>Rentang Waktu (*Time Range*)</span>
            </span>
            {openSections.time ? <ChevronUp className="w-3.5 h-3.5 text-slate-400" /> : <ChevronDown className="w-3.5 h-3.5 text-slate-400" />}
          </button>

          {openSections.time && (
            <div className="grid grid-cols-2 gap-2 pl-6">
              <div>
                <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">
                  Tanggal Mulai
                </label>
                <input
                  type="date"
                  value={state.startDate}
                  onChange={(e) => onChange({ startDate: e.target.value })}
                  className="w-full px-2 py-1.5 rounded-lg border border-slate-300 font-mono text-[11px] focus:ring-1 focus:ring-sky-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">
                  Tanggal Selesai
                </label>
                <input
                  type="date"
                  value={state.endDate}
                  onChange={(e) => onChange({ endDate: e.target.value })}
                  className="w-full px-2 py-1.5 rounded-lg border border-slate-300 font-mono text-[11px] focus:ring-1 focus:ring-sky-500 focus:outline-none"
                />
              </div>
            </div>
          )}
        </div>

        {/* STEP 5: PARAMETERS SELECTION */}
        <div className="p-3">
          <button
            onClick={() => toggleSection("params")}
            className="w-full flex items-center justify-between font-bold text-slate-900 mb-2"
          >
            <span className="flex items-center gap-1.5">
              <span className="w-5 h-5 rounded-md bg-sky-100 text-sky-700 flex items-center justify-center font-bold text-[10px]">
                5
              </span>
              <span>Parameter Cuaca & Preskripsi Fisis</span>
            </span>
            {openSections.params ? <ChevronUp className="w-3.5 h-3.5 text-slate-400" /> : <ChevronDown className="w-3.5 h-3.5 text-slate-400" />}
          </button>

          {openSections.params && (
            <div className="space-y-2 pl-6">
              {/* Solar Group */}
              <div>
                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-1">
                  Radiasi Surya (NASA POWER / Open-Meteo):
                </div>
                <div className="space-y-1">
                  {[
                    { id: "GHI", name: "ALLSKY_SFC_SW_DWN (GHI)", unit: "W/m²" },
                    { id: "UV_B", name: "UVB_IRRADIANCE (Fluks UV-B)", unit: "W/m²" },
                  ].map((p) => (
                    <label
                      key={p.id}
                      onClick={() => toggleParam(p.id)}
                      className="flex items-center justify-between p-1.5 rounded-lg hover:bg-slate-50 cursor-pointer border border-transparent hover:border-slate-200"
                    >
                      <div className="flex items-center gap-2">
                        {state.selectedParams.includes(p.id) ? (
                          <CheckSquare className="w-3.5 h-3.5 text-sky-600" />
                        ) : (
                          <Square className="w-3.5 h-3.5 text-slate-400" />
                        )}
                        <span className="text-[11px] font-medium text-slate-800">{p.name}</span>
                      </div>
                      <span className="text-[10px] font-mono text-slate-400">{p.unit}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Meteorological Group */}
              <div>
                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-1">
                  Meteorologi & Termofisis:
                </div>
                <div className="space-y-1">
                  {[
                    { id: "Ta", name: "T2M (Suhu Udara)", unit: "°C" },
                    { id: "wind_speed", name: "WS10M (Kecepatan Angin)", unit: "m/s" },
                    { id: "RH", name: "RH2M (Kelembapan)", unit: "%" },
                    { id: "Tm_Faiman", name: "TM_FAIMAN (Suhu Modul Faiman)", unit: "°C" },
                    { id: "Degradation_Rate_k", name: "ARRHENIUS_K (Kinetika UVID)", unit: "s⁻¹" },
                  ].map((p) => (
                    <label
                      key={p.id}
                      onClick={() => toggleParam(p.id)}
                      className="flex items-center justify-between p-1.5 rounded-lg hover:bg-slate-50 cursor-pointer border border-transparent hover:border-slate-200"
                    >
                      <div className="flex items-center gap-2">
                        {state.selectedParams.includes(p.id) ? (
                          <CheckSquare className="w-3.5 h-3.5 text-sky-600" />
                        ) : (
                          <Square className="w-3.5 h-3.5 text-slate-400" />
                        )}
                        <span className="text-[11px] font-medium text-slate-800">{p.name}</span>
                      </div>
                      <span className="text-[10px] font-mono text-slate-400">{p.unit}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* STEP 6: OUTPUT FORMAT */}
        <div className="p-3">
          <button
            onClick={() => toggleSection("output")}
            className="w-full flex items-center justify-between font-bold text-slate-900 mb-2"
          >
            <span className="flex items-center gap-1.5">
              <span className="w-5 h-5 rounded-md bg-sky-100 text-sky-700 flex items-center justify-center font-bold text-[10px]">
                6
              </span>
              <span>Format Berkas Output (*Output File*)</span>
            </span>
            {openSections.output ? <ChevronUp className="w-3.5 h-3.5 text-slate-400" /> : <ChevronDown className="w-3.5 h-3.5 text-slate-400" />}
          </button>

          {openSections.output && (
            <div className="grid grid-cols-3 gap-1.5 pl-6">
              {[
                { id: "json", label: "JSON" },
                { id: "csv", label: "CSV" },
                { id: "both", label: "Preskripsi" },
              ].map((fmt) => (
                <button
                  key={fmt.id}
                  type="button"
                  onClick={() => onChange({ outputFormat: fmt.id as any })}
                  className={`py-1.5 px-2 rounded-lg text-center font-bold text-[11px] border transition ${
                    state.outputFormat === fmt.id
                      ? "bg-slate-900 border-slate-900 text-white"
                      : "border-slate-200 hover:bg-slate-50 text-slate-700"
                  }`}
                >
                  {fmt.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Sticky Bottom Submit Button (NASA POWER Primary Action Style) */}
      <div className="p-3.5 bg-slate-50 border-t border-slate-200 shrink-0">
        <button
          onClick={onSubmit}
          disabled={loading}
          className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-sky-600 via-blue-600 to-sky-700 hover:from-sky-500 hover:to-blue-600 text-white font-extrabold text-xs shadow-md shadow-sky-600/25 active:scale-[0.98] transition flex items-center justify-center gap-2 disabled:opacity-60"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin text-white" />
              <span>Memproses Simulasi Fisis...</span>
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4 text-amber-300" />
              <span>SUBMIT / JALANKAN PRESKRIPSI</span>
            </>
          )}
        </button>
      </div>
    </aside>
  );
}

