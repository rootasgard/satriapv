"use client";

import React, { useState } from "react";
import { MapPin, ChevronDown, Download, AlertTriangle, ArrowRight } from "lucide-react";

interface SubHeaderRibbonProps {
  selectedSite: string;
  onSiteChange: (site: string) => void;
  sites: Array<{ site_name: string; latitude: number; longitude: number; province?: string }>;
  onExport?: () => void;
  onOpenForecast?: () => void;
}

export function SubHeaderRibbon({
  selectedSite,
  onSiteChange,
  sites,
  onExport,
  onOpenForecast,
}: SubHeaderRibbonProps) {
  const [dropdownOpen, setDropdownOpen] = useState(false);

  return (
    <div className="w-full px-8 py-4 flex flex-wrap items-center justify-between gap-4 bg-white/40 border-b border-slate-100">
      {/* Live Update Alert Banner */}
      <div className="flex items-center gap-2 text-xs sm:text-sm">
        <span className="font-extrabold tracking-wider text-sky-700 uppercase text-[10px] bg-sky-100/70 px-2 py-0.5 rounded-md border border-sky-200">
          TROPICAL MONITOR
        </span>
        <span className="text-slate-600 font-medium">
          Multi-Stresor Tropis (Faiman Tm & UV-B): Laju PLR awal 1.8% – 2.0%/thn terpantau di stasiun aktif.
        </span>
        <button
          onClick={onOpenForecast}
          className="inline-flex items-center gap-1 font-semibold text-sky-600 hover:text-sky-700 hover:underline transition"
        >
          Lihat Preskripsi Material <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Location Selector & Export Button */}
      <div className="flex items-center gap-3">
        {/* Dropdown Location */}
        <div className="relative">
          <button
            onClick={() => setDropdownOpen(!dropdownOpen)}
            className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-800 text-sm font-semibold shadow-sm transition"
          >
            <MapPin className="w-4 h-4 text-sky-600" />
            <span>{selectedSite}, ID</span>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
          </button>

          {dropdownOpen && (
            <>
              <div
                className="fixed inset-0 z-40"
                onClick={() => setDropdownOpen(false)}
              />
              <div className="absolute right-0 mt-2 w-56 rounded-2xl bg-white shadow-xl border border-slate-100 py-1.5 z-50 animate-in fade-in zoom-in-95 duration-100">
                <div className="px-3 py-1.5 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                  Select Indonesia Test Site
                </div>
                {sites.map((site) => (
                  <button
                    key={site.site_name}
                    onClick={() => {
                      onSiteChange(site.site_name);
                      setDropdownOpen(false);
                    }}
                    className={`w-full text-left px-3.5 py-2 text-sm flex items-center justify-between hover:bg-sky-50 transition ${
                      selectedSite === site.site_name
                        ? "text-sky-600 font-bold bg-sky-50/60"
                        : "text-slate-700 font-medium"
                    }`}
                  >
                    <span>{site.site_name}, ID</span>
                    <span className="text-[11px] font-mono text-slate-400">
                      {site.latitude.toFixed(1)}°, {site.longitude.toFixed(1)}°
                    </span>
                  </button>
                ))}
              </div>
            </>
          )}
        </div>

        {/* Export Button */}
        <button
          onClick={onExport}
          className="flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-sky-500 hover:bg-sky-600 text-white text-sm font-semibold shadow-sm shadow-sky-500/20 active:scale-95 transition"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Export</span>
        </button>
      </div>
    </div>
  );
}
