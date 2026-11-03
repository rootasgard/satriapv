"use client";

import React from "react";
import { Sun, Moon, Laptop } from "lucide-react";
import { useTheme } from "@/context/ThemeContext";

export function ThemeToggle({ className = "" }: { className?: string }) {
  const { theme, resolvedTheme, toggleTheme, setTheme } = useTheme();

  return (
    <div className={`inline-flex items-center rounded-lg border border-slate-200/80 bg-slate-100/90 p-0.5 text-xs font-medium dark:border-slate-800/80 dark:bg-slate-900/90 ${className}`}>
      <button
        type="button"
        onClick={() => setTheme("light")}
        aria-label="Mode Terang"
        title="Aktifkan Mode Terang"
        className={`flex min-h-10 items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs transition-all duration-150 active:scale-95 ${
          theme === "light"
            ? "bg-white text-amber-600 shadow-sm font-semibold dark:bg-slate-800 dark:text-amber-400"
            : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
        }`}
      >
        <Sun className="h-3.5 w-3.5" />
        <span className="hidden sm:inline">Terang</span>
      </button>

      <button
        type="button"
        onClick={() => setTheme("dark")}
        aria-label="Mode Gelap"
        title="Aktifkan Mode Gelap"
        className={`flex min-h-10 items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs transition-all duration-150 active:scale-95 ${
          theme === "dark"
            ? "bg-slate-800 text-amber-400 shadow-sm font-semibold dark:bg-slate-950 dark:text-amber-400"
            : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
        }`}
      >
        <Moon className="h-3.5 w-3.5" />
        <span className="hidden sm:inline">Gelap</span>
      </button>

      <button
        type="button"
        onClick={() => setTheme("system")}
        aria-label="Ikuti Sistem"
        title="Ikuti Pengaturan Sistem"
        className={`flex min-h-10 items-center gap-1.5 rounded-md px-2 py-1.5 text-xs transition-all duration-150 active:scale-95 ${
          theme === "system"
            ? "bg-white text-slate-900 shadow-sm font-semibold dark:bg-slate-800 dark:text-slate-100"
            : "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
        }`}
      >
        <Laptop className="h-3.5 w-3.5" />
        <span className="sr-only">Sistem</span>
      </button>
    </div>
  );
}
