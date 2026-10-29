"use client";

import React, { useState } from "react";
import { DynamicPolicyRecommendation } from "@/types";
import { FileText, TrendingUp, Building2, Shield, Download, Check, ExternalLink } from "lucide-react";

interface PolicyPanelProps {
  policy?: DynamicPolicyRecommendation;
  regionName?: string;
}

export function PolicyPanel({
  policy = {
    silica_supply_source: "Cadangan Silika Wilayah Sulawesi / Nusa Tenggara",
    policy_framework: "Kepmen ESDM No. 296K/2023 & Prioritas Nasional 5 RPJMN 2025-2029",
    strategic_action:
      "Direkomendasikan penggelaran modul SHJ Grade-A dengan penambahan ketebalan protective buffer layer ZnO untuk PLTS Terpusat skala besar di NTT guna menahan paparan UV ekstrem.",
    economic_value_added_multiplier: "25x",
  },
  regionName = "Wilayah Pilihan",
}: PolicyPanelProps) {
  const [downloaded, setDownloaded] = useState<boolean>(false);

  const handleExportPolicy = () => {
    const reportData = {
      judul: `SATRIA-PV: Rekomendasi Kebijakan Hilirisasi Silika - ${regionName}`,
      tanggal: new Date().toISOString(),
      kerangka_regulasi: policy.policy_framework,
      sumber_silika: policy.silica_supply_source,
      tindakan_strategis: policy.strategic_action,
      faktor_nilai_tambah_ekonomi: policy.economic_value_added_multiplier,
      ringkasan_eksekutif:
        "Preskripsi ini mendukung sasaran hilirisasi mineral non-logam strategis pasir kuarsa menjadi solar-grade silicon (SoG-Si) dan sel surya Silicon Heterojunction (SHJ) site-adaptive di Indonesia.",
    };

    const blob = new Blob([JSON.stringify(reportData, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `satria_pv_policy_${regionName.toLowerCase().replace(/[^a-z0-9]/g, "_")}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    setDownloaded(true);
    setTimeout(() => setDownloaded(false), 3000);
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl flex flex-col gap-4">
      {/* Header Panel Kebijakan */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <Building2 className="w-5 h-5 text-amber-400" />
          <div>
            <h2 className="text-sm font-semibold text-slate-100 uppercase tracking-wider">
              Rekomendasi Kebijakan Hilirisasi Silika Dinamis
            </h2>
            <p className="text-xs text-slate-400">
              Integrasi Neraca Cadangan Pasir Silika & Kerangka Regulasi Hilirisasi Energi Nasional
            </p>
          </div>
        </div>

        {/* Tombol Ekspor Laporan Kebijakan */}
        <button
          onClick={handleExportPolicy}
          className="px-3 py-1.5 rounded-md bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-semibold flex items-center gap-1.5 transition-colors focus:outline-none focus:ring-2 focus:ring-amber-300"
          aria-label="Unduh Rekomendasi Kebijakan Format JSON"
        >
          {downloaded ? (
            <>
              <Check className="w-3.5 h-3.5" /> Berhasil Diunduh
            </>
          ) : (
            <>
              <Download className="w-3.5 h-3.5" /> Unduh Dokumen Kebijakan
            </>
          )}
        </button>
      </div>

      {/* Grid Informasi Kebijakan & Rantai Pasok */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
        {/* Kartu 1: Landasan Regulasi */}
        <div className="bg-slate-950/70 border border-slate-800 rounded-lg p-3.5 flex flex-col gap-1.5">
          <span className="text-[11px] font-medium text-slate-400 flex items-center gap-1.5">
            <Shield className="w-3.5 h-3.5 text-cyan-400" />
            Landasan Kebijakan & Regulasi
          </span>
          <div className="font-semibold text-slate-100 text-xs mt-1 leading-snug">
            {policy.policy_framework}
          </div>
          <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">
            Menegaskan pasir kuarsa/silika sebagai komoditas mineral non-logam kritis strategis
            nasional untuk kemandirian industri fotovoltaik.
          </p>
        </div>

        {/* Kartu 2: Sumber Pasokan Pasir Silika */}
        <div className="bg-slate-950/70 border border-slate-800 rounded-lg p-3.5 flex flex-col gap-1.5">
          <span className="text-[11px] font-medium text-slate-400 flex items-center gap-1.5">
            <FileText className="w-3.5 h-3.5 text-amber-400" />
            Pasokan Bahan Baku Regional
          </span>
          <div className="font-semibold text-amber-300 text-xs mt-1 leading-snug">
            {policy.silica_supply_source}
          </div>
          <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">
            Menghubungkan pusat pembangkit energi surya dengan klaster pertambangan kuarsa terdekat
            guna meminimalkan jejak karbon logistik rantai pasok.
          </p>
        </div>

        {/* Kartu 3: Nilai Tambah Ekonomi */}
        <div className="bg-slate-950/70 border border-slate-800 rounded-lg p-3.5 flex flex-col gap-1.5">
          <span className="text-[11px] font-medium text-slate-400 flex items-center gap-1.5">
            <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
            Faktor Pengali Nilai Tambah
          </span>
          <div className="text-2xl font-mono font-bold text-emerald-400 mt-0.5">
            {policy.economic_value_added_multiplier}
          </div>
          <p className="text-[11px] text-slate-400 leading-relaxed">
            Peningkatan nilai ekonomi komoditas dari pasir silika mentah menjadi solar-grade silicon
            dan sel surya SHJ berdaya tahan tropis tinggi.
          </p>
        </div>
      </div>

      {/* Box Tindakan Strategis Regional */}
      <div className="bg-slate-950/90 border border-amber-500/30 rounded-lg p-4 flex flex-col gap-2">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
          <h3 className="text-xs font-semibold text-amber-300 uppercase tracking-wider">
            Arahan Tindakan Strategis Alokasi Industri di {regionName}
          </h3>
        </div>
        <p className="text-xs text-slate-200 leading-relaxed font-sans">
          {policy.strategic_action}
        </p>
      </div>
    </div>
  );
}

