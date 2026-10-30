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
  { id: "location", label: "Pilih Lokasi", icon: MapPinned },
  { id: "data", label: "Data", icon: Database },
  { id: "training", label: "Training", icon: Activity },
  { id: "visualize", label: "Visualize", icon: BarChart3 },
  { id: "prescriptive", label: "Hasil Preskriptif", icon: Layers },
] as const;

export function AnalysisSidebar({ activeMenu, onMenuChange, configuration, isOpen, onToggle }: AnalysisSidebarProps) {
  return (
    <aside className={`h-fit rounded-xl border border-slate-800 bg-slate-900 shadow-xl lg:sticky lg:top-24 lg:max-h-[calc(100vh-7.5rem)] lg:overflow-y-auto ${isOpen ? "p-3 lg:p-4" : "p-2"}`} aria-label="Navigasi workspace">
      <div className={`mb-3 flex items-center ${isOpen ? "justify-between border-b border-slate-800 pb-3" : "justify-center"}`}>
        {isOpen && <div className="text-xs font-bold uppercase tracking-wide text-slate-200">Workspace</div>}
        <button onClick={onToggle} type="button" className="grid h-10 w-10 place-items-center rounded-md text-slate-300 hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-400" aria-label={isOpen ? "Tutup sidebar" : "Buka sidebar"} aria-expanded={isOpen}>
          {isOpen ? <ChevronLeft className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
        </button>
      </div>
      <nav className="flex flex-col gap-1" aria-label="Menu utama">
        {menuItems.map(({ id, label, icon: Icon }) => (
          <div key={id}>
            <button type="button" onClick={() => onMenuChange(id)} aria-current={activeMenu === id ? "page" : undefined} aria-expanded={activeMenu === id && isOpen} title={!isOpen ? label : undefined} className={`flex min-h-11 w-full items-center gap-3 rounded-md px-3 text-left text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-amber-400 ${activeMenu === id ? "bg-amber-500/15 text-amber-300" : "text-slate-400 hover:bg-slate-800 hover:text-slate-100"}`}>
              <Icon className="h-4 w-4 shrink-0" />{isOpen && <span>{label}</span>}
            </button>
            {isOpen && activeMenu === id && configuration && <div className="mt-2 border-l border-slate-700 pl-3" aria-label={`Konfigurasi ${label}`}>{configuration}</div>}
          </div>
        ))}
      </nav>
    </aside>
  );
}
