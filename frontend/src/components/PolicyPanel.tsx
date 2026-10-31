"use client";

import React, { useState } from "react";
import { DynamicPolicyRecommendation } from "@/types";
import { Building2, Shield, Download, Check } from "lucide-react";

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
    <div className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-sm transition-colors duration-200 dark:border-slate-800 dark:bg-slate-900 dark:shadow-xl flex flex-col gap-4">
      {/* Header Panel Kebijakan */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <div className="grid h-8 w-8 place-items-center rounded-lg border border-amber-500/30 bg-amber-500/10 text-amber-500 dark:text-amber-400">
            <Building2 className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-sm font-bold tracking-tight text-slate-900 uppercase dark:text-slate-100 sm:text-base">
              Rekomendasi Kebijakan Hilirisasi Silika Dinamis
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Integrasi Rantai Pasok Pasir Kuarsa Nasional Menjadi Solar-Grade Silicon (SoG-Si)
            </p>
          </div>
        </div>

        <button
          onClick={handleExportPolicy}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500 text-slate-950 font-bold text-xs hover:bg-amber-400 transition-all active:scale-95 focus:outline-none focus:ring-2 focus:ring-amber-400"
          aria-label="Unduh Berkas Rekomendasi Kebijakan"
        >
          {downloaded ? (
            <>
              <Check className="w-3.5 h-3.5" /> Terunduh
            </>
          ) : (
            <>
              <Download className="w-3.5 h-3.5" /> Unduh Dokumen (JSON)
            </>
          )}
        </button>
      </div>

      {/* Grid Informasi Regulasi & Rantai Pasok */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        <div className="bg-slate-50 p-3.5 rounded-lg border border-slate-200 dark:bg-slate-950/70 dark:border-slate-800 flex flex-col gap-1.5">
          <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 font-semibold uppercase tracking-wider">
            <Shield className="w-3.5 h-3.5 text-amber-500" /> Kerangka Kebijakan Nasional
          </div>
          <p className="font-bold text-slate-900 text-xs sm:text-sm leading-snug dark:text-slate-100">
            {policy.policy_framework}
          </p>
          <span className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
            Penetapan komoditas pasir kuarsa sebagai mineral bukan logam berstatus strategis nasional.
          </span>
        </div>

        <div className="bg-slate-50 p-3.5 rounded-lg border border-slate-200 dark:bg-slate-950/70 dark:border-slate-800 flex flex-col gap-1.5">
          <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 font-semibold uppercase tracking-wider">
            <Building2 className="w-3.5 h-3.5 text-emerald-500" /> Sumber Alokasi Bahan Baku Terdekat
          </div>
          <p className="font-bold text-emerald-700 text-xs sm:text-sm leading-snug dark:text-emerald-400">
            {policy.silica_supply_source}
          </p>
          <span className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
            Menghubungkan titik instalasi PLTS dengan potensi cadangan silika kuarsa terverifikasi terdekat.
          </span>
        </div>
      </div>

      {/* Highlight Box Nilai Tambah Ekonomi */}
      <div className="bg-amber-500/10 border border-amber-500/25 rounded-lg p-3.5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-400">
            Faktor Pengali Nilai Tambah Ekonomi Nasional
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
            Peningkatan nilai ekonomi dari pasir kuarsa mentah menjadi sel surya SHJ efisiensi tinggi
          </p>
        </div>
        <div className="text-2xl font-mono font-extrabold text-amber-700 dark:text-amber-300">
          {policy.economic_value_added_multiplier}
        </div>
      </div>

      {/* Tindakan Strategis Preskriptif */}
      <div className="bg-slate-50 p-3.5 rounded-lg border border-slate-200 dark:bg-slate-950/70 dark:border-slate-800">
        <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-1.5 dark:text-slate-200">
          Tindakan Strategis Lapangan:
        </h3>
        <p className="text-xs text-slate-700 leading-relaxed dark:text-slate-300">
          {policy.strategic_action}
        </p>
      </div>
    </div>
  );
}
