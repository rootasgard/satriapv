"use client";

import React, { useState } from "react";
import {
  Sparkles,
  MapPin,
  ChevronDown,
  Download,
  Loader2,
  Activity,
  Layers,
  Cpu,
  Award,
  Sun,
  ShieldCheck,
} from "lucide-react";

export type NavTabType = "climate" | "material" | "ml" | "hilirisasi";

interface HeaderProps {
  selectedSite: string;
  onSelectSite: (site: string) => void;
  sites: Array<{ site_name: string; latitude: number; longitude: number; province?: string }>;
  activeTab: NavTabType;
  onSelectTab: (tab: NavTabType) => void;
  onAnalyze: () => void;
  onExport: () => void;
  loading: boolean;
  backendOnline: boolean;
}

export function Header({
  selectedSite,
  onSelectSite,
  sites,
  activeTab,
  onSelectTab,
  onAnalyze,
  onExport,
  loading,
  backendOnline,
}: HeaderProps) {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const currentSiteObj = sites.find((s) => s.site_name === selectedSite) || sites[0];

  const navItems: Array<{ id: NavTabType; label: string; icon: React.ElementType }> = [
    { id: "climate", label: "1. Pemantauan Iklim & Peta", icon: MapPin },
    { id: "material", label: "2. Preskripsi SHJ & 3D Lab", icon: Layers },
    { id: "ml", label: "3. ML Engine & XAI", icon: Cpu },
    { id: "hilirisasi", label: "4. Hilirisasi & SDGs", icon: Award },
  ];

  return (
    <header className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur-md border-b border-slate-200/90 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-3">
          {/* Left: Brand & Indonesian Location Selector */}
          <div className="flex items-center gap-4">
            {/* Logo */}
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-sky-600 to-cyan-500 flex items-center justify-center text-white shadow-sm font-extrabold text-base tracking-tight">
                S
              </div>
              <div className="flex flex-col">
                <div className="flex items-center gap-1.5">
                  <span className="text-base font-extrabold tracking-tight text-slate-900 leading-none">
                    satria<span className="text-sky-600">.pv</span>
                  </span>
                  <span className="hidden md:inline-flex text-[9px] font-bold bg-amber-50 text-amber-800 border border-amber-200/80 px-1.5 py-0.5 rounded">
                    Kepmen ESDM 296.K/2023
                  </span>
                </div>
                <span className="text-[10px] font-semibold text-slate-500 tracking-wider uppercase">
                  Prescriptive SHJ Architecture
                </span>
              </div>
            </div>

            {/* Location Dropdown Pill */}
            <div className="relative">
              <button
                onClick={() => setDropdownOpen(!dropdownOpen)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200/90 text-xs font-semibold text-slate-800 transition active:scale-95"
              >
                <MapPin className="w-3.5 h-3.5 text-sky-600 shrink-0" />
                <span>{selectedSite}, ID</span>
                <span className="hidden xl:inline text-[10px] font-mono text-slate-500">
                  ({currentSiteObj?.latitude.toFixed(2)}°, {currentSiteObj?.longitude.toFixed(2)}°)
                </span>
                <ChevronDown className="w-3 h-3 text-slate-400" />
              </button>

              {dropdownOpen && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setDropdownOpen(false)} />
                  <div className="absolute left-0 mt-2 w-64 rounded-2xl bg-white shadow-xl border border-slate-200 py-2 z-50 animate-in fade-in zoom-in-95 duration-100">
                    <div className="px-3 py-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                      Pilih Stasiun Uji Indonesia
                    </div>
                    {sites.map((s) => (
                      <button
                        key={s.site_name}
                        onClick={() => {
                          onSelectSite(s.site_name);
                          setDropdownOpen(false);
                        }}
                        className={`w-full text-left px-3.5 py-2 text-xs flex items-center justify-between hover:bg-sky-50 transition ${
                          selectedSite === s.site_name
                            ? "text-sky-700 font-bold bg-sky-50/70"
                            : "text-slate-700 font-medium"
                        }`}
                      >
                        <div className="flex flex-col">
                          <span>{s.site_name}</span>
                          <span className="text-[10px] text-slate-400">{s.province || "Indonesia"}</span>
                        </div>
                        <span className="text-[10px] font-mono text-slate-400">
                          {s.latitude.toFixed(1)}°, {s.longitude.toFixed(1)}°
                        </span>
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Center: Clean Workflow Navigation Tabs */}
          <nav className="hidden lg:flex items-center gap-1 bg-slate-100/80 p-1 rounded-xl border border-slate-200/60">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => onSelectTab(item.id)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                    isActive
                      ? "bg-white text-slate-900 shadow-xs"
                      : "text-slate-600 hover:text-slate-900 hover:bg-white/50"
                  }`}
                >
                  <Icon className={`w-3.5 h-3.5 ${isActive ? "text-sky-600" : "text-slate-400"}`} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Right: Status Pill & Primary CTAs */}
          <div className="flex items-center gap-2.5">
            {/* Backend Status Indicator */}
            <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-100 text-[11px] font-medium text-slate-600">
              <span
                className={`w-2 h-2 rounded-full ${
                  backendOnline ? "bg-emerald-500 animate-pulse" : "bg-amber-400"
                }`}
              />
              <span className="hidden xl:inline">
                {backendOnline ? "API Online" : "Mode Standalone"}
              </span>
            </div>

            {/* Export Report Button */}
            <button
              onClick={onExport}
              title="Download Prescriptive JSON Report"
              className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200/80 text-slate-700 text-xs font-bold transition active:scale-95 border border-slate-200/80"
            >
              <Download className="w-3.5 h-3.5 text-slate-500" />
              <span className="hidden sm:inline">Export</span>
            </button>

            {/* Primary Action Button: Run Physics & Prescriptive Simulation */}
            <button
              onClick={onAnalyze}
              disabled={loading}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold shadow-xs transition active:scale-95 disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Simulasi...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-3.5 h-3.5 text-sky-200" />
                  <span>Jalankan Preskripsi</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Mobile Sub-Navigation Bar */}
        <div className="flex lg:hidden overflow-x-auto py-2 gap-1 border-t border-slate-100">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onSelectTab(item.id)}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold whitespace-nowrap transition ${
                  isActive
                    ? "bg-slate-900 text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                <Icon className="w-3 h-3" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
}
