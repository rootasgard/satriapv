"use client";

import React, { type ReactNode } from "react";
import {
  Activity,
  BarChart3,
  ChevronLeft,
  ChevronRight,
  Database,
  Layers,
  MapPinned,
  CheckCircle2,
  ArrowLeft,
  ArrowRight,
} from "lucide-react";
import type { LocationDataPayload } from "@/services/api";

export type WorkspaceMenu = "location" | "data" | "training" | "visualize" | "prescriptive";
export type DataSource = LocationDataPayload["source"];
export type TemporalResolution = LocationDataPayload["temporal_resolution"];
export type VisualType = "line" | "area" | "bar" | "pie";

export interface StepStatus {
  location?: boolean;
  data?: boolean;
  training?: boolean;
  visualize?: boolean;
  prescriptive?: boolean;
}

interface AnalysisSidebarProps {
  activeMenu: WorkspaceMenu;
  onMenuChange: (menu: WorkspaceMenu) => void;
  configuration?: ReactNode;
  isOpen: boolean;
  onToggle: () => void;
  stepStatus?: StepStatus;
}

export const menuItems = [
  {
    id: "location" as const,
    label: "Pilih Lokasi",
    shortLabel: "1. Lokasi",
    step: 1,
    badge: "Step 1",
    desc: "Titik geospasial & sentra silika",
    icon: MapPinned,
  },
  {
    id: "data" as const,
    label: "Dataset Spasial",
    shortLabel: "2. Data",
    step: 2,
    badge: "Step 2",
    desc: "NASA POWER, Open-Meteo, BMKG",
    icon: Database,
  },
  {
    id: "visualize" as const,
    label: "Visualisasi Grafik",
    shortLabel: "3. Grafik",
    step: 3,
    badge: "Step 3",
    desc: "Deret telemetri & agregasi waktu",
    icon: BarChart3,
  },
  {
    id: "training" as const,
    label: "Model Training",
    shortLabel: "4. ML Training",
    step: 4,
    badge: "Step 4",
    desc: "Two-Stage Ensemble Calibrated",
    icon: Activity,
  },
  {
    id: "prescriptive" as const,
    label: "Hasil Preskriptif",
    shortLabel: "5. Preskripsi",
    step: 5,
    badge: "Step 5",
    desc: "SHJ 3D, Yield, XAI, Kebijakan",
    icon: Layers,
  },
] as const;

export function AnalysisSidebar({
  activeMenu,
  onMenuChange,
  configuration,
  isOpen,
  onToggle,
  stepStatus = {},
}: AnalysisSidebarProps) {
  const currentIndex = menuItems.findIndex((m) => m.id === activeMenu);
  const activeItem = menuItems[currentIndex] || menuItems[0];
  const prevStep = currentIndex > 0 ? menuItems[currentIndex - 1] : null;
  const nextStep = currentIndex < menuItems.length - 1 ? menuItems[currentIndex + 1] : null;
  const progressPercent = Math.round(((currentIndex + 1) / menuItems.length) * 100);

  return (
    <>
      {/* =========================================================================
          1. TAMPILAN MOBILE (< lg): BOTTOM NAVIGATION
          ========================================================================= */}
      <div className="flex w-full flex-col gap-3 lg:hidden">
        {configuration && (
          <section
            className="rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900"
            aria-label={`Konfigurasi ${activeItem.label}`}
          >
            <header className="flex items-center justify-between gap-3 border-b border-slate-200 px-3.5 py-3 dark:border-slate-800">
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-amber-700 dark:text-amber-400">
                  Konfigurasi langkah {activeItem.step}
                </p>
                <h2 className="mt-0.5 truncate text-sm font-bold text-slate-900 dark:text-slate-100">
                  {activeItem.label}
                </h2>
              </div>
              <span className="shrink-0 rounded-md bg-slate-100 px-2 py-1 text-[10px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                {currentIndex + 1}/5
              </span>
            </header>
            <div className="p-3.5 sm:p-4">{configuration}</div>
          </section>
        )}

        <nav
          className="mobile-bottom-nav fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 px-2 pt-2 shadow-[0_-8px_24px_rgba(15,23,42,0.08)] backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/95"
          aria-label="Navigasi Alur Kerja"
        >
          <div className="mx-auto flex max-w-lg items-stretch justify-between gap-1.5">
            {menuItems.map(({ id, shortLabel, icon: Icon, badge }) => {
              const isActive = activeMenu === id;
              const isDone = Boolean(stepStatus[id]);

              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onMenuChange(id)}
                  aria-current={isActive ? "step" : undefined}
                  aria-label={`${badge}: ${shortLabel}`}
                  className={`relative flex min-h-14 min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-t-lg px-1 py-1 text-[10px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-amber-500 ${
                    isActive
                      ? "bg-amber-500/12 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300"
                      : isDone
                      ? "text-slate-700 dark:text-slate-300"
                      : "text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-900"
                  }`}
                >
                  <Icon
                    className={`h-4 w-4 ${
                      isActive
                        ? "text-amber-600 dark:text-amber-400"
                        : isDone
                        ? "text-emerald-500"
                        : "text-slate-400"
                    }`}
                  />
                  <span className="max-w-full truncate leading-none">{shortLabel.replace(/^\d+\.\s*/, "")}</span>
                  {isDone && !isActive && (
                    <span className="absolute right-1/4 top-1.5 h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  )}
                </button>
              );
            })}
          </div>
          <div className="mx-auto h-[env(safe-area-inset-bottom)] max-w-lg" />
        </nav>
      </div>

      {/* =========================================================================
          2. TAMPILAN DESKTOP (>= lg): FLEXIBLE, DYNAMIC & PREMIUM SIDEBAR
          ========================================================================= */}
      <aside
        className={`hidden lg:flex flex-col rounded-xl border border-slate-200 bg-white shadow-sm transition-all duration-300 dark:border-slate-800 dark:bg-slate-900 ${
          isOpen ? "p-4 w-full" : "p-2.5 w-16 items-center"
        }`}
        aria-label="Navigasi Alur Kerja SATRIA-PV"
      >
        {/* Header Sidebar Desktop */}
        <div
          className={`flex items-center w-full ${
            isOpen
              ? "justify-between border-b border-slate-200 pb-3 dark:border-slate-800"
              : "justify-center pb-2 border-b border-slate-200 dark:border-slate-800"
          }`}
        >
          {isOpen && (
            <div className="flex flex-col min-w-0">
              <div className="flex items-center gap-2">
                <span className="flex h-2 w-2 rounded-full bg-amber-500" />
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-800 dark:text-slate-100">
                  Alur Rekayasa
                </span>
              </div>
              <span className="text-[10px] text-slate-500 dark:text-slate-400">
                Step {currentIndex + 1} dari 5 · {progressPercent}% progres
              </span>
            </div>
          )}

          <button
            onClick={onToggle}
            type="button"
            className="grid h-8 w-8 place-items-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100 transition-all focus:outline-none focus:ring-2 focus:ring-amber-500 active:scale-95"
            aria-label={isOpen ? "Tutup bilah menu samping" : "Buka bilah menu samping"}
            aria-expanded={isOpen}
            title={isOpen ? "Tutup bilah samping" : "Buka bilah samping"}
          >
            {isOpen ? <ChevronLeft className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
          </button>
        </div>

        {/* Progress Track (Jika Open) */}
        {isOpen && (
          <div className="mt-2.5 mb-2 h-1 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
            <div
              className="h-full bg-amber-500 transition-all duration-300 rounded-full"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        )}

        {/* List Menu Langkah Kerja */}
        <nav
          className="mt-2 flex flex-col gap-1.5 w-full overflow-y-auto max-h-[calc(100vh-14rem)] pr-0.5"
          aria-label="Langkah Alur Kerja"
        >
          {menuItems.map(({ id, label, icon: Icon, badge, desc }) => {
            const isActive = activeMenu === id;
            const isDone = Boolean(stepStatus[id]);

            return (
              <div key={id} className="transition-all">
                <button
                  type="button"
                  onClick={() => onMenuChange(id)}
                  aria-current={isActive ? "page" : undefined}
                  aria-expanded={isActive && isOpen}
                  title={!isOpen ? `${badge}: ${label}` : undefined}
                  className={`group relative flex min-h-11 w-full items-center rounded-lg text-left text-xs font-semibold transition-colors duration-200 active:scale-98 focus:outline-none focus:ring-2 focus:ring-amber-500 ${
                    isOpen ? "justify-between px-3 py-2" : "justify-center px-0 py-2.5"
                  } ${
                    isActive
                      ? "bg-amber-500/15 text-amber-900 dark:bg-amber-500/20 dark:text-amber-300 border border-amber-500/35 font-bold shadow-sm"
                      : isDone
                      ? "bg-slate-50/90 text-slate-700 hover:bg-slate-100 dark:bg-slate-800/40 dark:text-slate-300 dark:hover:bg-slate-800/80 border border-slate-200/50 dark:border-slate-800/60"
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/70 dark:hover:text-slate-100 border border-transparent"
                  }`}
                >
                  <div className={`flex items-center gap-2.5 min-w-0 ${!isOpen ? "justify-center" : ""}`}>
                    <div className="relative shrink-0">
                      <Icon
                        className={`h-4 w-4 transition-transform ${
                          isActive
                            ? "text-amber-600 dark:text-amber-400 scale-110"
                            : isDone
                            ? "text-emerald-500"
                            : "text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-300"
                        }`}
                      />
                      {/* Titik indikator selesai di tampilan slim rail */}
                      {!isOpen && isDone && (
                        <span className="absolute -top-1 -right-1 h-2 w-2 rounded-full bg-emerald-500" />
                      )}
                    </div>

                    {isOpen && (
                      <div className="flex flex-col min-w-0">
                        <span className="truncate leading-tight">{label}</span>
                        <span className="text-[10px] font-normal text-slate-500 dark:text-slate-400 truncate">
                          {desc}
                        </span>
                      </div>
                    )}
                  </div>

                  {isOpen && (
                    <div className="flex items-center gap-1.5 shrink-0 pl-1">
                      {isDone ? (
                        <span
                          title="Langkah telah selesai"
                          className="flex items-center gap-0.5 rounded-md bg-emerald-500/15 px-1.5 py-0.5 text-[9px] font-bold text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300"
                        >
                          <CheckCircle2 className="h-2.5 w-2.5" />
                          <span>Siap</span>
                        </span>
                      ) : (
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
                    </div>
                  )}
                </button>

                {isOpen && isActive && configuration && (
                  <div
                    className="mt-2.5 mb-1.5 rounded-lg border border-slate-200 bg-slate-50/90 p-3.5 dark:border-slate-800 dark:bg-slate-950/70 transition-colors"
                    aria-label={`Konfigurasi ${label}`}
                  >
                    {configuration}

                    <div className="mt-3.5 flex items-center justify-between gap-2 border-t border-slate-200/80 pt-2.5 dark:border-slate-800/80">
                      {prevStep ? (
                        <button
                          type="button"
                          onClick={() => onMenuChange(prevStep.id)}
                          className="flex min-h-11 items-center gap-1 text-[11px] font-semibold text-slate-600 transition-colors hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 dark:text-slate-400 dark:hover:text-slate-200"
                        >
                          <ArrowLeft className="h-3 w-3" />
                          <span>{prevStep.label}</span>
                        </button>
                      ) : <div />}

                      {nextStep && (
                        <button
                          type="button"
                          onClick={() => onMenuChange(nextStep.id)}
                          className="flex min-h-11 items-center gap-1 rounded-md bg-amber-500/20 px-2.5 py-1 text-[11px] font-bold text-amber-800 transition-colors hover:bg-amber-500/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 dark:text-amber-300"
                        >
                          <span>Lanjut: {nextStep.label}</span>
                          <ArrowRight className="h-3 w-3" />
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </nav>
      </aside>
    </>
  );
}
