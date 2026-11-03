"use client";

import { useMemo, useState } from "react";
import type { ChartDataPoint } from "@/types";
import { useTheme } from "@/context/ThemeContext";

interface HexbinScatterPlotProps {
  data: ChartDataPoint[];
}

interface HexBin {
  x: number;
  y: number;
  count: number;
}

const WIDTH = 800;
const HEIGHT = 320;
const PADDING = { top: 18, right: 24, bottom: 42, left: 54 };
const HEX_RADIUS = 12;

function getDomain(values: number[]) {
  const min = Math.min(...values);
  const max = Math.max(...values);
  const padding = (max - min || Math.abs(max) || 1) * 0.06;
  return [min - padding, max + padding] as const;
}

function toHexagon(cx: number, cy: number, radius: number) {
  return Array.from({ length: 6 }, (_, index) => {
    const angle = (Math.PI / 3) * index;
    return `${cx + radius * Math.cos(angle)},${cy + radius * Math.sin(angle)}`;
  }).join(" ");
}

export function HexbinScatterPlot({ data }: HexbinScatterPlotProps) {
  const { resolvedTheme } = useTheme();
  const [activeBin, setActiveBin] = useState<HexBin | null>(null);

  const chart = useMemo(() => {
    const points = data
      .filter((point) => Number.isFinite(point.GHI) && Number.isFinite(point.Ta))
      .map((point) => ({ x: point.GHI, y: point.Ta }));

    if (points.length === 0) return null;

    const xDomain = getDomain(points.map((point) => point.x));
    const yDomain = getDomain(points.map((point) => point.y));
    const plotWidth = WIDTH - PADDING.left - PADDING.right;
    const plotHeight = HEIGHT - PADDING.top - PADDING.bottom;
    const xScale = (value: number) =>
      PADDING.left + ((value - xDomain[0]) / (xDomain[1] - xDomain[0])) * plotWidth;
    const yScale = (value: number) =>
      HEIGHT - PADDING.bottom - ((value - yDomain[0]) / (yDomain[1] - yDomain[0])) * plotHeight;
    const bins = new Map<string, HexBin>();

    for (const point of points) {
      const screenX = xScale(point.x);
      const screenY = yScale(point.y);
      const column = Math.round((screenX - PADDING.left) / (HEX_RADIUS * 1.5));
      const row = Math.round(
        (screenY - PADDING.top - (column % 2 ? HEX_RADIUS : 0)) / (HEX_RADIUS * Math.sqrt(3))
      );
      const centerX = PADDING.left + column * HEX_RADIUS * 1.5;
      const centerY =
        PADDING.top + row * HEX_RADIUS * Math.sqrt(3) + (column % 2 ? HEX_RADIUS : 0);
      const key = `${column}:${row}`;
      const current = bins.get(key);
      bins.set(key, { x: centerX, y: centerY, count: (current?.count ?? 0) + 1 });
    }

    const hexBins = [...bins.values()];
    return {
      bins: hexBins,
      maxCount: Math.max(...hexBins.map((bin) => bin.count)),
      xDomain,
      yDomain,
      pointCount: points.length,
    };
  }, [data]);

  if (!chart) {
    return (
      <div className="flex h-64 items-center justify-center rounded-lg border border-dashed border-slate-300 text-xs text-slate-500 dark:border-slate-700 dark:text-slate-400">
        Data GHI dan suhu ambien belum tersedia untuk hexbin.
      </div>
    );
  }

  const isDark = resolvedTheme === "dark";
  const gridColor = isDark ? "#1e293b" : "#e2e8f0";
  const textColor = isDark ? "#94a3b8" : "#64748b";
  const formatValue = (value: number) => value.toLocaleString("id-ID", { maximumFractionDigits: 1 });

  return (
    <div className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 dark:shadow-xl">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 pb-3 dark:border-slate-800">
        <div>
          <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
            Hexbin Scatter Plot
          </h3>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Kepadatan pasangan radiasi global (GHI) dan suhu ambien dari data training.
          </p>
        </div>
        <span className="font-mono text-[10px] text-slate-500 dark:text-slate-400">
          {chart.pointCount.toLocaleString("id-ID")} titik
        </span>
      </div>

      <div className="relative mt-3 w-full overflow-hidden">
        <svg
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          role="img"
          aria-label="Hexbin scatter plot GHI terhadap suhu ambien"
          className="h-auto w-full"
        >
          {[0, 0.5, 1].map((ratio) => {
            const y = HEIGHT - PADDING.bottom - ratio * (HEIGHT - PADDING.top - PADDING.bottom);
            return (
              <line
                key={ratio}
                x1={PADDING.left}
                x2={WIDTH - PADDING.right}
                y1={y}
                y2={y}
                stroke={gridColor}
                strokeDasharray="3 4"
              />
            );
          })}
          {chart.bins.map((bin) => {
            const intensity = 0.25 + (bin.count / chart.maxCount) * 0.75;
            return (
              <polygon
                key={`${bin.x}:${bin.y}`}
                points={toHexagon(bin.x, bin.y, HEX_RADIUS)}
                fill="#f59e0b"
                fillOpacity={intensity}
                stroke="#b45309"
                strokeOpacity={0.45}
                tabIndex={0}
                aria-label={`${bin.count} titik data`}
                onMouseEnter={() => setActiveBin(bin)}
                onMouseLeave={() => setActiveBin(null)}
                onFocus={() => setActiveBin(bin)}
                onBlur={() => setActiveBin(null)}
                className="cursor-crosshair outline-none focus-visible:stroke-slate-950 focus-visible:stroke-2 dark:focus-visible:stroke-white"
              />
            );
          })}
          <line
            x1={PADDING.left}
            x2={WIDTH - PADDING.right}
            y1={HEIGHT - PADDING.bottom}
            y2={HEIGHT - PADDING.bottom}
            stroke={textColor}
          />
          <line
            x1={PADDING.left}
            x2={PADDING.left}
            y1={PADDING.top}
            y2={HEIGHT - PADDING.bottom}
            stroke={textColor}
          />
          <text x={WIDTH / 2} y={HEIGHT - 8} textAnchor="middle" fill={textColor} fontSize="11">
            GHI (W/m²)
          </text>
          <text
            x="14"
            y={HEIGHT / 2}
            textAnchor="middle"
            fill={textColor}
            fontSize="11"
            transform={`rotate(-90 14 ${HEIGHT / 2})`}
          >
            Suhu ambien (°C)
          </text>
          <text x={PADDING.left} y={HEIGHT - PADDING.bottom + 18} fill={textColor} fontSize="10">
            {formatValue(chart.xDomain[0])}
          </text>
          <text
            x={WIDTH - PADDING.right}
            y={HEIGHT - PADDING.bottom + 18}
            textAnchor="end"
            fill={textColor}
            fontSize="10"
          >
            {formatValue(chart.xDomain[1])}
          </text>
          <text x={PADDING.left - 8} y={HEIGHT - PADDING.bottom + 4} textAnchor="end" fill={textColor} fontSize="10">
            {formatValue(chart.yDomain[0])}
          </text>
          <text x={PADDING.left - 8} y={PADDING.top + 4} textAnchor="end" fill={textColor} fontSize="10">
            {formatValue(chart.yDomain[1])}
          </text>
        </svg>
        {activeBin && (
          <div className="pointer-events-none absolute right-3 top-2 rounded-md border border-amber-500/30 bg-white/95 px-2.5 py-2 text-[10px] text-slate-700 shadow-sm dark:bg-slate-950/95 dark:text-slate-200">
            <div className="font-semibold text-amber-700 dark:text-amber-300">Kepadatan bin</div>
            <div>{activeBin.count.toLocaleString("id-ID")} titik</div>
          </div>
        )}
      </div>
      <p className="mt-1 text-[10px] text-slate-500 dark:text-slate-400">
        Warna lebih pekat menunjukkan lebih banyak titik pada rentang nilai yang sama.
      </p>
    </div>
  );
}
