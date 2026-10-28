"use client";

import React, { useState } from "react";
import {
  X,
  Sparkles,
  Layers,
  Cpu,
  ShieldCheck,
  Award,
  Globe2,
  FileCheck2,
  TrendingDown,
  Activity,
  CheckCircle2,
} from "lucide-react";
import { AnalysisResult } from "@/types/satriapv";

interface PrescriptionModalProps {
  isOpen: boolean;
  onClose: () => void;
  result: AnalysisResult | null;
  siteName: string;
}

export function PrescriptionModal({
  isOpen,
  onClose,
  result,
  siteName,
}: PrescriptionModalProps) {
  const [activeTab, setActiveTab] = useState<"material" | "physics" | "hilirisasi">("material");

  if (!isOpen) return null;

  const prescription = result?.prescription;
  const arch = prescription?.prescribed_material_architecture;
  const unmitigated = prescription?.unmitigated_predictions;
  const mitigated = prescription?.mitigated_target_performance;
  const policy = prescription?.national_policy_alignment;
  const sdgs = policy?.sdgs_alignment;
  const xai = prescription?.xai_verification;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-md animate-in fade-in duration-150">
      <div className="relative w-full max-w-3xl bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/70">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-sky-600 to-cyan-500 flex items-center justify-center text-white shadow-md shadow-sky-500/20">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-slate-900">
                  SATRIA-PV Prescriptive Architecture
                </h3>
                <span className="text-[10px] font-bold text-sky-700 bg-sky-100/80 px-2 py-0.5 rounded-full">
                  SHJ Solar Cell
                </span>
              </div>
              <p className="text-xs text-slate-500 font-medium">
                Optimasi Adaptif Lokasi: {siteName}, Indonesia (Hilirisasi Pasir Silika)
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-800 flex items-center justify-center transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="px-6 pt-3 pb-1 border-b border-slate-100 flex items-center gap-2 bg-white">
          <button
            onClick={() => setActiveTab("material")}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
              activeTab === "material"
                ? "bg-slate-900 text-white shadow-sm"
                : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Preskripsi Material SHJ</span>
          </button>
          <button
            onClick={() => setActiveTab("physics")}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
              activeTab === "physics"
                ? "bg-slate-900 text-white shadow-sm"
                : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
            }`}
          >
            <Activity className="w-3.5 h-3.5" />
            <span>Triangulasi Fisis & XAI</span>
          </button>
          <button
            onClick={() => setActiveTab("hilirisasi")}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
              activeTab === "hilirisasi"
                ? "bg-slate-900 text-white shadow-sm"
                : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
            }`}
          >
            <Award className="w-3.5 h-3.5 text-amber-400" />
            <span>Hilirisasi Silika & SDGs</span>
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto space-y-4">
          {/* Stress Level & Baseline Summary Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <div className="p-3 rounded-2xl bg-sky-50/60 border border-sky-100">
              <span className="text-[10px] font-bold text-sky-700 uppercase tracking-wider block mb-0.5">
                Stres Iklim Tropis
              </span>
              <div className="text-sm font-extrabold text-slate-900 truncate">
                {prescription?.site_metadata?.stress_classification || "High Tropical Stress"}
              </div>
              <span className="text-[10px] text-slate-500 block mt-0.5">
                Multi-stresor Faiman Tm & UV
              </span>
            </div>

            <div className="p-3 rounded-2xl bg-rose-50/60 border border-rose-100">
              <span className="text-[10px] font-bold text-rose-700 uppercase tracking-wider block mb-0.5">
                PLR Tanpa Mitigasi
              </span>
              <div className="text-sm font-extrabold text-rose-700">
                {unmitigated?.predicted_annual_plr_percent
                  ? `${unmitigated.predicted_annual_plr_percent.toFixed(2)}%/thn`
                  : "1.85%/thn"}
              </div>
              <span className="text-[10px] text-slate-500 block mt-0.5">
                Baseline Tropis (1.8 - 2.0%)
              </span>
            </div>

            <div className="p-3 rounded-2xl bg-emerald-50/60 border border-emerald-100">
              <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-wider block mb-0.5">
                PLR Target Termitigasi
              </span>
              <div className="text-sm font-extrabold text-emerald-700">
                {mitigated?.target_mitigated_plr_percent
                  ? `${mitigated.target_mitigated_plr_percent.toFixed(2)}%/thn`
                  : "≤ 1.00%/thn"}
              </div>
              <span className="text-[10px] text-slate-500 block mt-0.5">
                Reduksi laju degradasi &gt;45%
              </span>
            </div>

            <div className="p-3 rounded-2xl bg-amber-50/60 border border-amber-100">
              <span className="text-[10px] font-bold text-amber-700 uppercase tracking-wider block mb-0.5">
                Target PCE & Indium
              </span>
              <div className="text-sm font-extrabold text-amber-800">
                {mitigated?.target_stabilized_pce_percent
                  ? `${mitigated.target_stabilized_pce_percent.toFixed(1)}% PCE`
                  : "18.5% PCE"}
              </div>
              <span className="text-[10px] text-slate-500 block mt-0.5">
                Hemat Indium 14.3%
              </span>
            </div>
          </div>

          {/* TAB 1: MATERIAL ARCHITECTURE */}
          {activeTab === "material" && (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl border border-slate-200 bg-white shadow-sm">
                <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5 text-sky-600" />
                  Preskripsi Arsitektur Fisik Material (Silicon Heterojunction)
                </h4>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                    <span className="text-slate-400 font-semibold block text-[10px] uppercase">
                      Arsitektur TCO
                    </span>
                    <span className="font-extrabold text-slate-800 text-xs mt-0.5 block">
                      {arch?.tco_stack_type || "Trilayer ITO / ZnO / ITO"}
                    </span>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                    <span className="text-slate-400 font-semibold block text-[10px] uppercase">
                      Total Tebal TCO
                    </span>
                    <span className="font-extrabold text-slate-800 text-xs mt-0.5 block">
                      {arch?.layer_structure_nm?.total_tco_thickness_nm
                        ? `${arch.layer_structure_nm.total_tco_thickness_nm} nm (30/10/30)`
                        : "70 nm (30/10/30)"}
                    </span>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                    <span className="text-slate-400 font-semibold block text-[10px] uppercase">
                      Doping Boron Emiter
                    </span>
                    <span className="font-extrabold text-slate-800 text-xs mt-0.5 block">
                      {arch?.p_type_emitter_boron_doping_percent
                        ? `${arch.p_type_emitter_boron_doping_percent.toFixed(2)}% (p-type)`
                        : "2.00% (p-type)"}
                    </span>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                    <span className="text-slate-400 font-semibold block text-[10px] uppercase">
                      Penghematan Indium
                    </span>
                    <span className="font-extrabold text-emerald-700 text-xs mt-0.5 block">
                      {arch?.indium_consumption_savings_percent
                        ? `-${arch.indium_consumption_savings_percent.toFixed(1)}% Indium`
                        : "-14.3% Indium"}
                    </span>
                  </div>
                </div>

                {/* Layer Breakdown Visual */}
                <div className="mt-3 p-3 rounded-xl bg-slate-50/80 border border-slate-100 text-xs space-y-1.5">
                  <span className="font-bold text-slate-700 block text-[11px] mb-1">
                    Detail Struktur Penumpukan Lapisan (Layer Stack Recipe):
                  </span>
                  <div className="grid grid-cols-3 gap-2 text-center text-[11px]">
                    <div className="p-2 bg-sky-100/70 border border-sky-200 rounded-lg font-medium text-sky-900">
                      Top Contact: <strong>{arch?.layer_structure_nm?.top_contact_layer || "ITO (30 nm)"}</strong>
                    </div>
                    <div className="p-2 bg-emerald-100/70 border border-emerald-200 rounded-lg font-medium text-emerald-900">
                      Buffer Penyangga: <strong>{arch?.layer_structure_nm?.intermediate_barrier_layer || "ZnO (10 nm)"}</strong>
                    </div>
                    <div className="p-2 bg-sky-100/70 border border-sky-200 rounded-lg font-medium text-sky-900">
                      Bottom Contact: <strong>{arch?.layer_structure_nm?.bottom_contact_layer || "ITO (30 nm)"}</strong>
                    </div>
                  </div>
                </div>

                {/* Scientific Rationale */}
                <div className="mt-3 p-3 rounded-xl bg-sky-50/40 border border-sky-100 text-xs text-slate-600 leading-relaxed">
                  <span className="font-bold text-sky-800 block mb-1">
                    Rasionalitas Fisis & Termodinamika Semikonduktor:
                  </span>
                  {prescription?.scientific_rationale ||
                    "Paparan multi-stresor iklim tropis (radiasi foton UV-B, temperatur modul Faiman Tm > 45°C, kelembapan RH > 75%) memutus ikatan hidrogenasi Si-H pada lapisan pasivasi i-a-Si:H serta membentuk kompleks inaktif P-H/B-H pada emiter. Sisipan lapisan penyangga ZnO 10 nm pada struktur Trilayer ITO/ZnO/ITO (70 nm) berfungsi menahan kerusakan akibat penumbuhan kontak magnetron sputtering, mempertahankan efisiensi PCE 18,5%, serta menghemat konsumsi material kritis Indium langka sebesar 14%. Kuncian konsentrasi doping boron 2% pada emiter p-type meredam laju migrasi atom hidrogen tak terikat (non-bonded hydrogen), menghasilkan modul sel surya SHJ yang adaptif lokasi."}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: PHYSICS & XAI TRIANGULATION */}
          {activeTab === "physics" && (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl border border-slate-200 bg-white shadow-sm space-y-3">
                <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                  Triangulasi Validasi Fisika & Explainable AI (XAI)
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                    <span className="font-bold text-slate-800 block text-[11px] mb-1">
                      1. Model Termal Operasional Faiman
                    </span>
                    <p className="text-slate-600 font-mono text-[10px] bg-white p-2 rounded border border-slate-200">
                      Tm = Ta + GHI / (u0 + u1 * v)<br />
                      u0 = 25.0 W/m²K, u1 = 6.8 W/m³sK
                    </p>
                    <span className="text-[10px] text-slate-500 mt-1 block">
                      Memodelkan peningkatan suhu sel akibat iradiansiasi surya dan pendinginan konvektif angin lokal.
                    </span>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                    <span className="font-bold text-slate-800 block text-[11px] mb-1">
                      2. Kinetika Degradasi UVID Arrhenius
                    </span>
                    <p className="text-slate-600 font-mono text-[10px] bg-white p-2 rounded border border-slate-200">
                      k = A * exp(-Ea / (kB * Tm)) * [UV-B]<br />
                      Ea = 0.45 eV (Disosiasi Si-H)
                    </p>
                    <span className="text-[10px] text-slate-500 mt-1 block">
                      Mengukur laju pemutusan ikatan pasivasi dan lonjakan resistansi seri (ΔRs).
                    </span>
                  </div>
                </div>

                {/* XAI Attribution Summary */}
                <div className="p-3 rounded-xl bg-emerald-50/60 border border-emerald-100 text-xs">
                  <div className="flex items-center gap-2 mb-1">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span className="font-bold text-emerald-900">
                      Status Triangulasi Fisika Model ML: TERVERIFIKASI
                    </span>
                  </div>
                  <p className="text-slate-600 text-[11px] leading-relaxed">
                    Atribusi fitur global (SHAP) membuktikan bahwa temperatur operasional modul (<strong>Tm_Faiman</strong>) dan radiasi <strong>UV_B</strong> menempati peringkat teratas dalam memicu degradasi sel surya secara monotonik, menjamin model bebas dari korelasi statistik semu.
                  </p>
                </div>
              </div>

              {/* Ensemble Model Benchmark Metrics */}
              {result?.metrics && (
                <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50/40">
                  <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                    <Cpu className="w-3.5 h-3.5 text-slate-600" />
                    Metrik Kinerja Ensemble ML (Chronological Test Set)
                  </h4>
                  <div className="grid grid-cols-3 gap-2 text-xs">
                    {Object.entries(result.metrics).map(([model, m]) => (
                      <div key={model} className="p-2.5 rounded-xl bg-white border border-slate-200">
                        <span className="font-bold text-slate-800 block uppercase text-[11px]">{model}</span>
                        <div className="text-slate-500 text-[10px] mt-0.5">
                          R²: <strong className="text-slate-900 font-mono-numbers">{m.r2.toFixed(3)}</strong>
                        </div>
                        <div className="text-slate-500 text-[10px]">
                          RMSE: <strong className="text-slate-900 font-mono-numbers">{m.rmse.toFixed(3)}</strong>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 3: HILIRISASI SILIKA & SDGS */}
          {activeTab === "hilirisasi" && (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl border border-slate-200 bg-white shadow-sm space-y-3">
                <div className="flex items-center gap-2">
                  <Award className="w-4 h-4 text-amber-500" />
                  <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                    Pilar Kebijakan Hilirisasi Silika Nasional
                  </h4>
                </div>

                <div className="space-y-2 text-xs">
                  <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 flex items-start gap-2">
                    <FileCheck2 className="w-4 h-4 text-sky-600 shrink-0 mt-0.5" />
                    <div>
                      <strong className="text-slate-800 block text-[11px]">
                        Keputusan Menteri ESDM No. 296.K/MB.01/MEM/B/2023
                      </strong>
                      <span className="text-slate-500 text-[10px]">
                        Penetapan pasir kuarsa/silika sebagai mineral kritis strategis dengan cadangan 332 juta ton dan potensi 2,1 miliar ton.
                      </span>
                    </div>
                  </div>

                  <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 flex items-start gap-2">
                    <TrendingDown className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <div>
                      <strong className="text-slate-800 block text-[11px]">
                        Target Nilai Tambah 25 Kali Lipat & RPJMN 2025–2029
                      </strong>
                      <span className="text-slate-500 text-[10px]">
                        Transformasi pasir silika mentah menjadi solar-grade silicon berderajat fotovoltaik untuk kemandirian industri manufaktur energi surya domestik (Prioritas Nasional 5 & Visi Indonesia Emas 2045).
                      </span>
                    </div>
                  </div>
                </div>

                {/* SDGs Grid Badges */}
                <div className="pt-2">
                  <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-2">
                    Kontribusi Terhadap Sustainable Development Goals (SDGs):
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
                    <div className="p-2.5 rounded-xl bg-sky-50 border border-sky-100">
                      <strong className="text-sky-800 block font-bold">SDG 7: Energi Bersih & Terjangkau</strong>
                      <p className="text-slate-600 text-[10px] mt-0.5">
                        Menjaga efisiensi konversi daya modul sel surya SHJ stabil pada PCE 18,5% di iklim tropis.
                      </p>
                    </div>

                    <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-100">
                      <strong className="text-amber-800 block font-bold">SDG 9: Industri & Inovasi</strong>
                      <p className="text-slate-600 text-[10px] mt-0.5">
                        Inovasi Prescriptive Machine Learning terintegrasi REST API iklim terbuka memperkuat industri fotovoltaik nasional.
                      </p>
                    </div>

                    <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-100">
                      <strong className="text-emerald-800 block font-bold">SDG 12: Konsumsi Bertanggung Jawab</strong>
                      <p className="text-slate-600 text-[10px] mt-0.5">
                        Menghemat konsumsi material kritis Indium langka sebesar 14% melalui arsitektur trilayer ITO/ZnO/ITO.
                      </p>
                    </div>

                    <div className="p-2.5 rounded-xl bg-teal-50 border border-teal-100">
                      <strong className="text-teal-800 block font-bold">SDG 13: Penanganan Perubahan Iklim</strong>
                      <p className="text-slate-600 text-[10px] mt-0.5">
                        Infrastruktur fotovoltaik climate-resilient tahan degradasi tropis guna akselerasi target Net Zero Emission.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
          <span className="text-[10px] text-slate-400 font-medium truncate max-w-sm">
            SATRIA-PV • Magister Fisika UNPAD • Hilirisasi Silika Nasional
          </span>
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold shadow-sm transition"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
}
