"use client";

import type { ReactNode } from "react";
import { Activity, BarChart3, ChevronLeft, ChevronRight, Database, Layers, MapPinned } from "lucide-react";
import type { LocationDataPayload } from "@/services/api";

export type WorkspaceMenu = "location" | "data" | "training" | "visualize" | "prescriptive";
export type DataSource = LocationDataPayload["source"];
export type TemporalResolution = LocationDataPayload["temporal_resolution"];
export type VisualType = "line" | "area" | "bar" | "pie";

interface AnalysisSidebarProps {
  activeMenu: WorkspaceMenu;
  onMenuChange: (menu: WorkspaceMenu) => void;
  configuration?: ReactNode;
  isOpen: boolean;
  onToggle: () => void;
}

const menuItems = [
  { id: "location", label: "Pilih Lokasi", icon: MapPinned, badge: "Step 1" },
  { id: "data", label: "Dataset Spasial", icon: Database, badge: "Step 2" },
  { id: "training", label: "Model Training", icon: Activity, badge: "Step 3" },
  { id: "visualize", label: "Visualisasi Grafik", icon: BarChart3, badge: "Step 4" },
  { id: "prescriptive", label: "Hasil Preskriptif", icon: Layers, badge: "Step 5" },
] as const;

export function AnalysisSidebar({ activeMenu, onMenuChange, configuration, isOpen, onToggle }: AnalysisSidebarProps) {
  return (
    <aside
      className={`h-fit rounded-xl border border-slate-200/90 bg-white shadow-sm transition-all duration-200 dark:border-slate-800 dark:bg-slate-900 dark:shadow-xl lg:sticky lg:top-20 lg:max-h-[calc(100vh-6.5rem)] lg:overflow-y-auto ${
        isOpen ? "p-3.5 lg:p-4" : "p-2"
      }`}
      aria-label="Navigasi alur kerja SATRIA-PV"
    >
      <div
        className={`mb-3 flex items-center ${
          isOpen ? "justify-between border-b border-slate-200 pb-2.5 dark:border-slate-800" : "justify-center"
        }`}
      >
        {isOpen && (
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-amber-500 animate-pulse" />
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
              Alur Kerja Analisis
            </span>
          </div>
        )}
        <button
          onClick={onToggle}
          type="button"
          className="grid h-8 w-8 place-items-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100 transition-colors focus:outline-none focus:ring-2 focus:ring-amber-500"
          aria-label={isOpen ? "Tutup bilah menu" : "Buka bilah menu"}
          aria-expanded={isOpen}
        >
          {isOpen ? <ChevronLeft className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
        </button>
      </div>

      <nav className="flex flex-col gap-1.5" aria-label="Langkah Alur Kerja">
        {menuItems.map(({ id, label, icon: Icon, badge }) => {
          const isActive = activeMenu === id;
          return (
            <div key={id} className="transition-all">
              <button
                type="button"
                onClick={() => onMenuChange(id)}
                aria-current={isActive ? "page" : undefined}
                aria-expanded={isActive && isOpen}
                title={!isOpen ? label : undefined}
                className={`group flex min-h-11 w-full items-center justify-between rounded-lg px-3 text-left text-xs font-semibold transition-all duration-150 active:scale-98 focus:outline-none focus:ring-2 focus:ring-amber-500 ${
                  isActive
                    ? "bg-amber-500/15 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300 border border-amber-500/30 font-bold"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100 border border-transparent"
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <Icon
                    className={`h-4 w-4 shrink-0 transition-transform ${
                      isActive ? "text-amber-600 dark:text-amber-400 scale-110" : "text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-300"
                    }`}
                  />
                  {isOpen && <span className="truncate">{label}</span>}
                </div>
                {isOpen && (
                  <span
                    className={`font-mono text-[9px] px-1.5 py-0.5 rounded font-bold uppercase ${
                      isActive
                        ? "bg-amber-500 text-slate-950"
                        : "bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400"
                    }`}
                  >
                    {badge}
                  </span>
                )}
              </button>

              {isOpen && isActive && configuration && (
                <div
                  className="mt-2.5 mb-1 rounded-lg border-l-2 border-amber-500 bg-slate-50/80 p-3 pl-3.5 dark:bg-slate-950/60 dark:border-amber-400"
                  aria-label={`Konfigurasi ${label}`}
                >
                  {configuration}
                </div>
              )}
            </div>
          );
        })}
      </nav>
    </aside>
  );
}
