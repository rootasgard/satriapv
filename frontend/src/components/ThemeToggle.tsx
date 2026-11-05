"use client";

import React from "react";
import { Sun, Moon } from "lucide-react";
import { useTheme } from "@/context/ThemeContext";

export function ThemeToggle({ className = "" }: { className?: string }) {
  const { resolvedTheme, toggleTheme } = useTheme();
  const isDark = resolvedTheme === "dark";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? "Aktifkan Mode Terang" : "Aktifkan Mode Gelap"}
      title={isDark ? "Mode Terang" : "Mode Gelap"}
      className={`group relative inline-flex h-7 w-13 shrink-0 cursor-pointer items-center rounded-full border-2 transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:ring-offset-2 active:scale-95 ${
        isDark
          ? "border-slate-700 bg-slate-800"
          : "border-amber-300 bg-amber-400"
      } ${className}`}
    >
      {/* Trek ikon — Sun kiri, Moon kanan */}
      <span className="pointer-events-none absolute inset-0 flex items-center justify-between px-1.5">
        <Sun
          className={`h-3.5 w-3.5 transition-opacity duration-300 ${
            isDark ? "opacity-30 text-slate-500" : "opacity-100 text-amber-700"
          }`}
        />
        <Moon
          className={`h-3.5 w-3.5 transition-opacity duration-300 ${
            isDark ? "opacity-100 text-slate-300" : "opacity-30 text-amber-600"
          }`}
        />
      </span>

      {/* Thumb yang bergeser */}
      <span
        className={`pointer-events-none relative z-10 inline-block h-5 w-5 rounded-full shadow-md ring-0 transition-transform duration-300 ${
          isDark
            ? "translate-x-6 bg-slate-200"
            : "translate-x-0 bg-white"
        }`}
      />
    </button>
  );
}
