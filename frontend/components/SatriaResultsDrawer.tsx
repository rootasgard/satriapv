"use client";

import React, { useState } from "react";
import {
  ChevronUp,
  ChevronDown,
  Maximize2,
  Minimize2,
  X,
  TrendingDown,
  Layers,
  Award,
  Download,
  Copy,
  Check,
  BarChart3,
  Table as TableIcon,
  Code2,
  ShieldCheck,
  Sparkles,
  Zap,
  ArrowDownRight,
  ExternalLink,
} from "lucide-react";
import { AnalysisResult } from "@/types/satriapv";
import { SHJModel3DViewer } from "@/components/SHJModel3DViewer";
import { ClimateTrendChart } from "@/components/ClimateTrendChart";
import { HilirisasiPolicyCard } from "@/components/HilirisasiPolicyCard";

interface SatriaResultsDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  result: AnalysisResult | null;
  siteName: string;
  latitude: number;
  longitude: number;
  startDate: string;
  endDate: string;
  onExport: () => void;
}

export function SatriaResultsDrawer({
  isOpen,
  onClose,
  result,
  siteName,
  latitude,
  longitude,
  startDate,
  endDate,
  onExport,
}: SatriaResultsDrawerProps) {
  const [activeTab, setActiveTab] = useState<"charts" | "prescription" | "table" | "api" | "policy">("prescription");
  const [isExpanded, setIsExpanded] = useState<boolean>(false);
  const [copiedApi, setCopiedApi] = useState<boolean>(false);

  if (!isOpen) return null;

  const prescription = result?.prescription;
  const arch = prescription?.prescribed_material_architecture;
  const unmitigated = prescription?.unmitigated_predictions;
  const mitigated = prescription?.mitigated_target_performance;

  const baselinePlr = unmitigated?.predicted_annual_plr_percent ?? 1.85;
  const targetPlr = mitigated?.target_mitigated_plr_percent ?? 0.69;
  const reductionPct = Math.round(((baselinePlr - targetPlr) / baselinePlr) * 100);
  const indiumSaving = arch?.indium_consumption_savings_percent ?? 14.28;
  const stabilizedPce = mitigated?.target_stabilized_pce_percent ?? 18.52;
  const tcoStack = arch?.tco_stack_type ?? "Trilayer ITO/ZnO/ITO (70 nm)";

  // Generate NASA-style REST API URL
  const generatedApiUrl = `http://localhost:8000/analyze?site_name=${encodeURIComponent(
    siteName
  )}&lat=${latitude.toFixed(4)}&lon=${longitude.toFixed(
    4
  )}&start_date=${startDate}&end_date=${endDate}&community=RE&params=GHI,UV_B,T2M,WS10M,TM_FAIMAN,ARRHENIUS_K`;

  const handleCopyApi = () => {
    navigator.clipboard.writeText(generatedApiUrl);
    setCopiedApi(true);
    setTimeout(() => setCopiedApi(false), 2000);
  };

  return (
    <div
      className={`fixed bottom-0 left-0 right-0 z-[500] bg-white border-t border-slate-300 shadow-[0_-10px_40px_rgba(0,0,0,0.18)] transition-all duration-300 flex flex-col ${
        isExpanded ? "h-[85vh]" : "h-[56vh] sm:h-[50vh]"
      }`}
    >
      {/* Drawer Control Header (NASA POWER DAV Style) */}
      <div className="bg-[#0a192f] text-white px-4 py-2.5 flex items-center justify-between border-b border-slate-700 shrink-0 select-none">
        {/* Left: Summary Title & Location */}
        <div className="flex items-center gap-3">
          <div className="w-6 h-6 rounded-md bg-sky-600 flex items-center justify-center font-bold text-xs text-white">
            <Zap className="w-3.5 h-3.5 text-amber-300" />
          </div>
          <div className="flex items-center gap-2">
            <h3 className="font-bold text-xs sm:text-sm text-slate-100">
              Hasil Analisis Preskriptif SATRIA-PV: <strong>{siteName}</strong>
            </h3>
            <span className="text-[10px] font-mono text-sky-300 bg-sky-950 px-2 py-0.5 rounded border border-sky-500/30">
              {latitude.toFixed(4)}°, {longitude.toFixed(4)}°
            </span>
          </div>
        </div>

        {/* Center: Tabs Switcher */}
        <nav className="hidden md:flex items-center gap-1 bg-slate-900/80 p-0.5 rounded-lg border border-slate-700">
          {[
            { id: "prescription", label: "Preskripsi SHJ & 3D Lab", icon: Layers },
            { id: "charts", label: "Grafik Deret Waktu", icon: BarChart3 },
            { id: "table", label: "Tabel Data", icon: TableIcon },
            { id: "api", label: "API Endpoint (DAV)", icon: Code2 },
            { id: "policy", label: "Hilirisasi Silika", icon: Award },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-semibold transition ${
                  isActive
                    ? "bg-sky-600 text-white shadow-xs"
                    : "text-slate-300 hover:text-white hover:bg-slate-800"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Right: Window Controls & Export */}
        <div className="flex items-center gap-2">
          <button
            onClick={onExport}
            className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold transition shadow-xs"
            title="Download JSON Report"
          >
            <Download className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Export</span>
          </button>

          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="p-1 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 transition"
            title={isExpanded ? "Perkecil Panel" : "Perbesar Panel Penuh"}
          >
            {isExpanded ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>

          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 transition font-bold"
            title="Tutup Panel Hasil"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Mobile Tab Strip */}
      <div className="flex md:hidden bg-slate-900 border-b border-slate-800 overflow-x-auto p-1 gap-1">
        {[
          { id: "prescription", label: "Preskripsi SHJ", icon: Layers },
          { id: "charts", label: "Grafik", icon: BarChart3 },
          { id: "table", label: "Tabel", icon: TableIcon },
          { id: "api", label: "API", icon: Code2 },
          { id: "policy", label: "Hilirisasi", icon: Award },
        ].map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-3 py-1 rounded-md text-xs font-semibold whitespace-nowrap ${
                isActive ? "bg-sky-600 text-white" : "text-slate-400 hover:text-white"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Quick Scientific KPI Ribbon (Persistent across drawer tabs) */}
      <div className="bg-slate-50 border-b border-slate-200 px-4 py-2 shrink-0 grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
        <div className="p-2 rounded-lg bg-white border border-slate-200">
          <span className="text-[10px] text-slate-400 font-bold uppercase block">Baseline PLR Tropis</span>
          <strong className="text-slate-900 font-mono text-sm">{baselinePlr.toFixed(2)}% / thn</strong>
        </div>

        <div className="p-2 rounded-lg bg-emerald-50 border border-emerald-200">
          <span className="text-[10px] text-emerald-800 font-bold uppercase block">Target Mitigasi SATRIA</span>
          <div className="flex items-center gap-1.5">
            <strong className="text-emerald-700 font-mono text-sm">{targetPlr.toFixed(2)}% / thn</strong>
            <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-1 rounded">↓{reductionPct}%</span>
          </div>
        </div>

        <div className="p-2 rounded-lg bg-sky-50 border border-sky-200">
          <span className="text-[10px] text-sky-800 font-bold uppercase block">Preskripsi Trilayer TCO</span>
          <strong className="text-sky-950 text-xs truncate block" title={tcoStack}>{tcoStack}</strong>
        </div>

        <div className="p-2 rounded-lg bg-amber-50 border border-amber-200">
          <span className="text-[10px] text-amber-800 font-bold uppercase block">Hilirisasi Pasir Silika</span>
          <strong className="text-amber-900 font-mono text-xs">Nilai Tambah 25x • Indium -14.3%</strong>
        </div>
      </div>

      {/* Drawer Scrollable Content Area */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-slate-100/50">
        {/* TAB 1: PRESCRIPTION & 3D MODEL */}
        {activeTab === "prescription" && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* 3D Model Interactive View */}
              <div className="lg:col-span-7">
                <SHJModel3DViewer
                  topThickness={30}
                  midThickness={10}
                  botThickness={30}
                  boronDoping={arch?.p_type_emitter_boron_doping_percent || 2.0}
                  pce={stabilizedPce}
                  indiumSaving={indiumSaving}
                />
              </div>

              {/* Technical Specifications */}
              <div className="lg:col-span-5 space-y-4">
                <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs space-y-3">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                    <h4 className="font-extrabold text-slate-900 text-xs uppercase tracking-wide">
                      Formulasi Fisik Sel Surya SHJ
                    </h4>
                    <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                      Tervalidasi Termal
                    </span>
                  </div>

                  <div className="space-y-2 text-xs">
                    <div className="p-2.5 rounded-xl bg-sky-50/70 border border-sky-100 flex items-center justify-between">
                      <div>
                        <strong className="text-sky-950 block">Kontak Depan ITO</strong>
                        <span className="text-[10px] text-slate-500">Anti-refleksi optik transparan</span>
                      </div>
                      <span className="font-mono font-bold text-sky-700">30 nm</span>
                    </div>

                    <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-between">
                      <div>
                        <strong className="text-emerald-950 block">Buffer Intermediet ZnO (Perisai Sputtering)</strong>
                        <span className="text-[10px] text-slate-600">Mencegah kerusakan plasma & hemat Indium</span>
                      </div>
                      <span className="font-mono font-bold text-emerald-700">10 nm</span>
                    </div>

                    <div className="p-2.5 rounded-xl bg-sky-50/70 border border-sky-100 flex items-center justify-between">
                      <div>
                        <strong className="text-sky-950 block">Kontak Bawah ITO</strong>
                        <span className="text-[10px] text-slate-500">Kontak rekombinasi Ohmik</span>
                      </div>
                      <span className="font-mono font-bold text-sky-700">30 nm</span>
                    </div>

                    <div className="p-2.5 rounded-xl bg-purple-50/70 border border-purple-100 flex items-center justify-between">
                      <div>
                        <strong className="text-purple-950 block">Doping Boron Emiter p-Type</strong>
                        <span className="text-[10px] text-slate-500">Meredam difusi atom H bebas (UVID)</span>
                      </div>
                      <span className="font-mono font-bold text-purple-700">2.0%</span>
                    </div>
                  </div>

                  <p className="text-[11px] text-slate-600 bg-slate-50 p-2.5 rounded-xl leading-relaxed">
                    💡 {prescription?.scientific_rationale || "Rekomendasi adaptif lokasi menekan laju degradasi tahunan hingga <= 1.0%/thn dan mempertahankan efisiensi konversi daya PCE >= 18.5%."}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: TIME-SERIES CHARTS */}
        {activeTab === "charts" && (
          <div className="space-y-4">
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
              <ClimateTrendChart />
            </div>
          </div>
        )}

        {/* TAB 3: DATA TABLE PREVIEW */}
        {activeTab === "table" && (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="p-4 border-b border-slate-200 flex items-center justify-between">
              <div>
                <h4 className="font-bold text-slate-900 text-xs">Preview Data Jam-jaman (Hourly Extracted Points)</h4>
                <p className="text-[11px] text-slate-500">Stasiun: {siteName} ({latitude.toFixed(4)}°, {longitude.toFixed(4)}°)</p>
              </div>
              <button
                onClick={onExport}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition"
              >
                <Download className="w-3.5 h-3.5 text-slate-600" />
                <span>Unduh Berkas Lengkap (.JSON)</span>
              </button>
            </div>

            <div className="overflow-x-auto max-h-[380px]">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-500 font-mono text-[10.5px] uppercase border-b border-slate-200 sticky top-0">
                  <tr>
                    <th className="py-2 px-3">Waktu</th>
                    <th className="py-2 px-3">GHI (W/m²)</th>
                    <th className="py-2 px-3">UV-B (W/m²)</th>
                    <th className="py-2 px-3">Ta (°C)</th>
                    <th className="py-2 px-3">Tm Faiman (°C)</th>
                    <th className="py-2 px-3">Laju Kinetika k (s⁻¹)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-mono text-[11px]">
                  {(result?.chart_data?.length ? result.chart_data : [
                    { timestamp: "2023-05-12 10:00", GHI: 780, UV_B: 2.85, Ta: 27.2, Tm_Faiman: 54.6, Degradation_Rate_k: 0.000312 },
                    { timestamp: "2023-05-12 11:00", GHI: 940, UV_B: 3.42, Ta: 29.1, Tm_Faiman: 62.4, Degradation_Rate_k: 0.000485 },
                    { timestamp: "2023-05-12 12:00", GHI: 1020, UV_B: 3.90, Ta: 30.5, Tm_Faiman: 66.8, Degradation_Rate_k: 0.000592 },
                    { timestamp: "2023-05-12 13:00", GHI: 980, UV_B: 3.65, Ta: 30.2, Tm_Faiman: 64.7, Degradation_Rate_k: 0.000540 },
                    { timestamp: "2023-05-12 14:00", GHI: 840, UV_B: 3.10, Ta: 29.4, Tm_Faiman: 58.9, Degradation_Rate_k: 0.000410 },
                  ]).slice(0, 15).map((row, idx) => (
                    <tr key={idx} className="hover:bg-sky-50/50">
                      <td className="py-2 px-3 text-slate-800">{row.timestamp}</td>
                      <td className="py-2 px-3 text-amber-600 font-bold">{row.GHI}</td>
                      <td className="py-2 px-3 text-rose-600 font-bold">{row.UV_B}</td>
                      <td className="py-2 px-3 text-slate-700">{row.Ta}</td>
                      <td className="py-2 px-3 text-amber-700 font-bold">{row.Tm_Faiman}</td>
                      <td className="py-2 px-3 text-slate-600">{row.Degradation_Rate_k}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 4: API ENDPOINT GENERATOR (NASA POWER DAV SIGNATURE) */}
        {activeTab === "api" && (
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <div>
              <h4 className="font-bold text-slate-900 text-sm">
                Generated REST API Request URL
              </h4>
              <p className="text-xs text-slate-500">
                Sama seperti NASA POWER DAV, Anda dapat mengotomatisasi pipeline komputasi menggunakan endpoint REST API berikut:
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-900 text-sky-300 font-mono text-xs break-all border border-slate-800 flex items-start justify-between gap-3">
              <code>{generatedApiUrl}</code>
              <button
                onClick={handleCopyApi}
                className="px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white font-sans text-xs font-bold transition shrink-0 flex items-center gap-1.5"
              >
                {copiedApi ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    <span>Disalin!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Salin URL</span>
                  </>
                )}
              </button>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1.5">
              <strong className="text-slate-900 font-bold block">Contoh Permintaan via cURL:</strong>
              <code className="text-slate-700 font-mono text-[11px] block bg-white p-2 rounded border border-slate-200 overflow-x-auto whitespace-pre">
                {`curl -X POST "http://localhost:8000/analyze" -H "Content-Type: application/json" -d '{"site_name": "${siteName}", "lat": ${latitude}, "lon": ${longitude}}'`}
              </code>
            </div>
          </div>
        )}

        {/* TAB 5: HILIRISASI & POLICY */}
        {activeTab === "policy" && (
          <div>
            <HilirisasiPolicyCard
              siteName={siteName}
              policy={prescription?.national_policy_alignment}
              indiumSavings={indiumSaving}
              unmitigatedPlr={baselinePlr}
              mitigatedPlr={targetPlr}
            />
          </div>
        )}
      </div>
    </div>
  );
}
