"use client";

import React, { useState, type ReactNode } from "react";
import {
  Activity,
  BarChart3,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  Database,
  Layers,
  MapPinned,
  CheckCircle2,
  SlidersHorizontal,
  ArrowRight,
  ArrowLeft,
  Sparkles,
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
    id: "training" as const,
    label: "Model Training",
    shortLabel: "3. ML Training",
    step: 3,
    badge: "Step 3",
    desc: "Two-Stage Ensemble Calibrated",
    icon: Activity,
  },
  {
    id: "visualize" as const,
    label: "Visualisasi Grafik",
    shortLabel: "4. Grafik",
    step: 4,
    badge: "Step 4",
    desc: "Deret telemetri & agregasi waktu",
    icon: BarChart3,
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
  // Kontrol buka-tutup drawer konfigurasi di tampilan layar mobile
  const [isMobileConfigOpen, setIsMobileConfigOpen] = useState(false);

  const currentIndex = menuItems.findIndex((m) => m.id === activeMenu);
  const activeItem = menuItems[currentIndex] || menuItems[0];
  const prevStep = currentIndex > 0 ? menuItems[currentIndex - 1] : null;
  const nextStep = currentIndex < menuItems.length - 1 ? menuItems[currentIndex + 1] : null;

  const completedCount = Object.values(stepStatus).filter(Boolean).length;
  const progressPercent = Math.round(((currentIndex + 1) / menuItems.length) * 100);

  return (
    <>
      {/* =========================================================================
          1. TAMPILAN MOBILE (< lg): HORIZONTAL STEPPER & EXPANDABLE DRAWER
          ========================================================================= */}
      <div className="flex flex-col gap-2.5 lg:hidden w-full">
        {/* Horizontal Scrollable Step Bar */}
        <div className="rounded-xl border border-slate-200/90 bg-white/95 p-2 shadow-sm backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/90">
          <div className="flex items-center justify-between px-1.5 pb-2 border-b border-slate-100 dark:border-slate-800/80 text-[11px]">
            <div className="flex items-center gap-1.5 font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200">
              <Sparkles className="h-3.5 w-3.5 text-amber-500 animate-pulse" />
              <span>Alur Analisis: {activeItem.badge}</span>
            </div>
            <span className="font-mono text-[10px] font-semibold text-slate-500 dark:text-slate-400">
              {currentIndex + 1} / {menuItems.length} ({progressPercent}%)
            </span>
          </div>

          {/* Micro Progress Bar */}
          <div className="h-1 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800 mt-1.5 mb-2">
            <div
              className="h-full bg-gradient-to-r from-amber-500 to-amber-400 transition-all duration-300 rounded-full"
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          {/* Step Pills Slider (Touch target min 44px) */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none" role="tablist">
            {menuItems.map(({ id, label, shortLabel, icon: Icon, step }) => {
              const isActive = activeMenu === id;
              const isDone = Boolean(stepStatus[id]);

              return (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => {
                    onMenuChange(id);
                    setIsMobileConfigOpen(true);
                  }}
                  className={`flex min-h-[44px] shrink-0 items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all duration-150 active:scale-95 ${
                    isActive
                      ? "bg-amber-500/15 text-amber-800 border border-amber-500/40 shadow-sm dark:bg-amber-500/25 dark:text-amber-300 dark:border-amber-500/50"
                      : isDone
                      ? "bg-slate-50 text-slate-700 border border-slate-200/80 dark:bg-slate-800/70 dark:text-slate-300 dark:border-slate-700/60"
                      : "text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800"
                  }`}
                >
                  <div className="relative">
                    <Icon
                      className={`h-4 w-4 ${
                        isActive
                          ? "text-amber-600 dark:text-amber-400"
                          : isDone
                          ? "text-emerald-500"
                          : "text-slate-400"
                      }`}
                    />
                    {isDone && !isActive && (
                      <span className="absolute -top-1 -right-1.5 flex h-2 w-2 rounded-full bg-emerald-500" />
                    )}
                  </div>
                  <span className="whitespace-nowrap font-medium text-[11px] sm:text-xs">
                    {shortLabel}
                  </span>
                  {isActive && (
                    <span className="h-1.5 w-1.5 rounded-full bg-amber-500 animate-ping" />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Mobile Expandable Configuration Card */}
        {configuration && (
          <div className="rounded-xl border border-slate-200/90 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900 overflow-hidden">
            <button
              type="button"
              onClick={() => setIsMobileConfigOpen((prev) => !prev)}
              className="flex min-h-[44px] w-full items-center justify-between px-3.5 py-2 text-left bg-slate-50/80 hover:bg-slate-100/80 dark:bg-slate-950/60 dark:hover:bg-slate-950/90 transition-colors"
            >
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="h-3.5 w-3.5 text-amber-500" />
                <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                  Panel Parameter: {activeItem.label}
                </span>
              </div>
              <div className="flex items-center gap-1.5 text-slate-500 text-[11px]">
                <span className="text-[10px]">{isMobileConfigOpen ? "Sembunyikan" : "Buka Form"}</span>
                {isMobileConfigOpen ? (
                  <ChevronUp className="h-4 w-4" />
                ) : (
                  <ChevronDown className="h-4 w-4" />
                )}
              </div>
            </button>

            {isMobileConfigOpen && (
              <div className="p-3.5 border-t border-slate-200 dark:border-slate-800">
                {configuration}

                {/* Mobile Workflow Flow Navigation */}
                <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between gap-2">
                  {prevStep ? (
                    <button
                      type="button"
                      onClick={() => onMenuChange(prevStep.id)}
                      className="flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 active:scale-95 transition-all"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" />
                      <span>{prevStep.shortLabel}</span>
                    </button>
                  ) : <div />}

                  {nextStep && (
                    <button
                      type="button"
                      onClick={() => onMenuChange(nextStep.id)}
                      className="flex min-h-[38px] items-center gap-1.5 rounded-lg bg-amber-500 px-3.5 py-1.5 text-xs font-bold text-slate-950 shadow-sm hover:bg-amber-400 active:scale-95 transition-all"
                    >
                      <span>Lanjut: {nextStep.shortLabel}</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* =========================================================================
          2. TAMPILAN DESKTOP (>= lg): FLEXIBLE, DYNAMIC & PREMIUM SIDEBAR
          ========================================================================= */}
      <aside
        className={`hidden lg:flex flex-col rounded-2xl border border-slate-200/90 bg-white/95 backdrop-blur-md shadow-sm transition-all duration-300 dark:border-slate-800 dark:bg-slate-900/95 dark:shadow-2xl ${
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
                <span className="flex h-2 w-2 rounded-full bg-amber-500 animate-pulse" />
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
              className="h-full bg-gradient-to-r from-amber-500 to-amber-400 transition-all duration-300 rounded-full"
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
                  className={`group relative flex min-h-11 w-full items-center rounded-xl text-left text-xs font-semibold transition-all duration-200 active:scale-98 focus:outline-none focus:ring-2 focus:ring-amber-500 ${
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

                {/* Konfigurasi Terbuka di Bawah Menu Aktif */}
                {isOpen && isActive && configuration && (
                  <div
                    className="mt-2.5 mb-1.5 rounded-xl border-l-2 border-amber-500 bg-slate-50/90 p-3.5 pl-3.5 shadow-inner dark:bg-slate-950/70 dark:border-amber-400 transition-all"
                    aria-label={`Konfigurasi ${label}`}
                  >
                    {configuration}

                    {/* Tombol Alur Kerja Desktop (Lanjut/Kembali) */}
                    <div className="mt-3.5 pt-2.5 border-t border-slate-200/80 dark:border-slate-800/80 flex items-center justify-between gap-2">
                      {prevStep ? (
                        <button
                          type="button"
                          onClick={() => onMenuChange(prevStep.id)}
                          className="flex items-center gap-1 text-[11px] font-semibold text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200 transition-colors"
                        >
                          <ArrowLeft className="h-3 w-3" />
                          <span>{prevStep.label}</span>
                        </button>
                      ) : <div />}

                      {nextStep && (
                        <button
                          type="button"
                          onClick={() => onMenuChange(nextStep.id)}
                          className="flex items-center gap-1 rounded-md bg-amber-500/20 hover:bg-amber-500/30 text-amber-800 dark:text-amber-300 px-2 py-1 text-[11px] font-bold transition-colors"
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
