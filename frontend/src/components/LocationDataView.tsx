"use client";

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { LocationDataResponse } from "@/services/api";
import type { VisualType } from "@/components/AnalysisSidebar";
import { useTheme } from "@/context/ThemeContext";

interface LocationDataViewProps {
  data: LocationDataResponse | null;
  isLoading: boolean;
  error: string | null;
  visualType: VisualType;
  visualParam: string;
  locationName: string;
}

const palette = ["#f59e0b", "#0284c7", "#059669", "#d97706", "#6366f1", "#ec4899"];

export function LocationDataView({
  data,
  isLoading,
  error,
  visualType,
  visualParam,
  locationName,
}: LocationDataViewProps) {
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === "dark";

  if (isLoading) {
    return (
      <section
        className="rounded-xl border border-slate-200/90 bg-white p-8 text-sm text-slate-600 shadow-sm transition-colors duration-200 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
        aria-live="polite"
      >
        <div className="flex items-center gap-3">
          <div className="h-4 w-4 animate-spin rounded-full border-2 border-amber-500 border-t-transparent" />
          <span>Mengambil data meteorologi spasial dari API telemetry...</span>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section
        className="rounded-xl border border-red-500/30 bg-red-500/10 p-6 text-sm text-red-700 dark:text-red-200"
        role="alert"
      >
        <div className="font-semibold mb-1">Gagal Mengambil Data:</div>
        {error}
      </section>
    );
  }

  if (!data?.rows.length) {
    return (
      <section className="rounded-xl border border-slate-200/90 bg-white p-8 text-sm text-slate-500 shadow-sm transition-colors duration-200 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
        Pilih sumber data, periode waktu, dan parameter meteorologi pada sidebar, lalu klik &quot;Ambil Data&quot; untuk koordinat pada peta.
      </section>
    );
  }

  const points = data.rows.filter((row) => typeof row[visualParam] === "number");
  const chartRows =
    points.length > 36
      ? points.filter((_, index) => index % Math.ceil(points.length / 36) === 0)
      : points;

  const gridStroke = isDark ? "#1e293b" : "#e2e8f0";
  const axisStroke = isDark ? "#64748b" : "#94a3b8";
  const tooltipStyle = {
    backgroundColor: isDark ? "#0f172a" : "#ffffff",
    borderColor: isDark ? "#334155" : "#cbd5e1",
    color: isDark ? "#f8fafc" : "#0f172a",
    fontSize: "11px",
    borderRadius: "8px",
    boxShadow: "0 4px 14px rgba(0,0,0,0.12)",
  };

  const chart =
    visualType === "area" ? (
      <AreaChart data={chartRows}>
        <CartesianGrid stroke={gridStroke} strokeDasharray="3 3" />
        <XAxis dataKey="timestamp" stroke={axisStroke} tick={{ fontSize: 10 }} />
        <YAxis stroke={axisStroke} tick={{ fontSize: 10 }} />
        <Tooltip contentStyle={tooltipStyle} />
        <Area
          dataKey={visualParam}
          stroke="#f59e0b"
          fill="#f59e0b"
          fillOpacity={isDark ? 0.25 : 0.18}
        />
      </AreaChart>
    ) : visualType === "bar" ? (
      <BarChart data={chartRows}>
        <CartesianGrid stroke={gridStroke} strokeDasharray="3 3" />
        <XAxis dataKey="timestamp" stroke={axisStroke} tick={{ fontSize: 10 }} />
        <YAxis stroke={axisStroke} tick={{ fontSize: 10 }} />
        <Tooltip contentStyle={tooltipStyle} />
        <Bar dataKey={visualParam} fill="#f59e0b" radius={[4, 4, 0, 0]} />
      </BarChart>
    ) : visualType === "pie" ? (
      <PieChart>
        <Tooltip contentStyle={tooltipStyle} />
        <Pie
          data={chartRows.slice(0, 12)}
          dataKey={visualParam}
          nameKey="timestamp"
          outerRadius="78%"
          label
        >
          {chartRows.slice(0, 12).map((row, index) => (
            <Cell key={String(row.timestamp)} fill={palette[index % palette.length]} />
          ))}
        </Pie>
      </PieChart>
    ) : (
      <LineChart data={chartRows}>
        <CartesianGrid stroke={gridStroke} strokeDasharray="3 3" />
        <XAxis dataKey="timestamp" stroke={axisStroke} tick={{ fontSize: 10 }} />
        <YAxis stroke={axisStroke} tick={{ fontSize: 10 }} />
        <Tooltip contentStyle={tooltipStyle} />
        <Line
          dataKey={visualParam}
          stroke="#f59e0b"
          strokeWidth={2}
          dot={false}
          activeDot={{ r: 4 }}
        />
      </LineChart>
    );

  const columns = Object.keys(data.rows[0]);

  return (
    <section className="flex flex-col gap-4 rounded-xl border border-slate-200/90 bg-white p-4 shadow-sm transition-colors duration-200 dark:border-slate-800 dark:bg-slate-900 dark:shadow-xl lg:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 pb-3 dark:border-slate-800">
        <div>
          <h2 className="text-sm font-bold tracking-tight text-slate-900 dark:text-slate-100 sm:text-base">
            Dataset Spasial: {locationName}
          </h2>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Sumber: <span className="font-semibold text-slate-800 dark:text-slate-200">{data.source}</span> · Resolusi: <span className="font-mono text-amber-600 dark:text-amber-400 font-medium">{data.temporal_resolution}</span> · Total {data.rows.length} titik observasi
          </p>
        </div>
        {data.note && (
          <p className="max-w-md rounded-md bg-amber-500/10 px-2.5 py-1 text-xs font-medium text-amber-700 dark:text-amber-300 border border-amber-500/20">
            {data.note}
          </p>
        )}
      </div>

      {points.length > 0 ? (
        <div className="h-72 w-full pt-2">
          <ResponsiveContainer width="100%" height="100%">
            {chart}
          </ResponsiveContainer>
        </div>
      ) : (
        <p className="rounded-lg bg-slate-50 p-4 text-sm text-slate-600 dark:bg-slate-950 dark:text-slate-400 border border-slate-200 dark:border-slate-800">
          Sumber ini tidak memiliki parameter &ldquo;{visualParam}&rdquo;. Pilih parameter lain untuk memvisualisasikan grafik.
        </p>
      )}

      {/* Tabel Runtun Waktu */}
      <div className="max-h-72 overflow-auto rounded-lg border border-slate-200 dark:border-slate-800">
        <table className="w-full min-w-max text-left text-xs">
          <thead className="sticky top-0 bg-slate-100 text-slate-700 dark:bg-slate-950 dark:text-slate-300">
            <tr>
              {columns.map((column) => (
                <th key={column} className="px-3.5 py-2.5 font-bold uppercase tracking-wider text-[11px] border-b border-slate-200 dark:border-slate-800">
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
            {data.rows.slice(0, 300).map((row, index) => (
              <tr
                key={`${row.timestamp}-${index}`}
                className="hover:bg-slate-50/70 text-slate-700 dark:text-slate-300 dark:hover:bg-slate-800/40 transition-colors"
              >
                {columns.map((column) => (
                  <td key={column} className="px-3.5 py-2 font-mono text-[11px]">
                    {row[column] ?? "-"}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
