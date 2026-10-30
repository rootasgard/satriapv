"use client";

import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { LocationDataResponse } from "@/services/api";
import type { VisualType } from "@/components/AnalysisSidebar";

interface LocationDataViewProps {
  data: LocationDataResponse | null;
  isLoading: boolean;
  error: string | null;
  visualType: VisualType;
  visualParam: string;
  locationName: string;
}

const palette = ["#f59e0b", "#38bdf8", "#a78bfa", "#34d399", "#fb7185", "#facc15"];

export function LocationDataView({ data, isLoading, error, visualType, visualParam, locationName }: LocationDataViewProps) {
  if (isLoading) return <section className="rounded-xl border border-slate-800 bg-slate-900 p-6 text-sm text-slate-300" aria-live="polite">Mengambil data lokasi dari sumber yang dipilih…</section>;
  if (error) return <section className="rounded-xl border border-red-500/30 bg-red-500/10 p-6 text-sm text-red-200" role="alert">{error}</section>;
  if (!data?.rows.length) return <section className="rounded-xl border border-slate-800 bg-slate-900 p-6 text-sm text-slate-400">Pilih sumber, periode, dan parameter, lalu ambil data untuk koordinat pada peta.</section>;

  const points = data.rows.filter((row) => typeof row[visualParam] === "number");
  const chartRows = points.length > 36 ? points.filter((_, index) => index % Math.ceil(points.length / 36) === 0) : points;
  const chart = visualType === "area" ? <AreaChart data={chartRows}><CartesianGrid stroke="#1e293b" strokeDasharray="3 3" /><XAxis dataKey="timestamp" tick={{ fill: "#94a3b8", fontSize: 10 }} /><YAxis tick={{ fill: "#94a3b8", fontSize: 10 }} /><Tooltip contentStyle={{ background: "#0f172a", borderColor: "#334155" }} /><Area dataKey={visualParam} stroke="#f59e0b" fill="#f59e0b" fillOpacity={0.18} /></AreaChart>
    : visualType === "bar" ? <BarChart data={chartRows}><CartesianGrid stroke="#1e293b" strokeDasharray="3 3" /><XAxis dataKey="timestamp" tick={{ fill: "#94a3b8", fontSize: 10 }} /><YAxis tick={{ fill: "#94a3b8", fontSize: 10 }} /><Tooltip contentStyle={{ background: "#0f172a", borderColor: "#334155" }} /><Bar dataKey={visualParam} fill="#f59e0b" /></BarChart>
    : visualType === "pie" ? <PieChart><Tooltip contentStyle={{ background: "#0f172a", borderColor: "#334155" }} /><Pie data={chartRows.slice(0, 12)} dataKey={visualParam} nameKey="timestamp" outerRadius="78%" label>{chartRows.slice(0, 12).map((row, index) => <Cell key={String(row.timestamp)} fill={palette[index % palette.length]} />)}</Pie></PieChart>
    : <LineChart data={chartRows}><CartesianGrid stroke="#1e293b" strokeDasharray="3 3" /><XAxis dataKey="timestamp" tick={{ fill: "#94a3b8", fontSize: 10 }} /><YAxis tick={{ fill: "#94a3b8", fontSize: 10 }} /><Tooltip contentStyle={{ background: "#0f172a", borderColor: "#334155" }} /><Line dataKey={visualParam} stroke="#f59e0b" strokeWidth={2} dot={false} /></LineChart>;

  const columns = Object.keys(data.rows[0]);
  return <section className="flex flex-col gap-4 rounded-xl border border-slate-800 bg-slate-900 p-4 lg:p-6">
    <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-800 pb-3"><div><h2 className="text-sm font-semibold text-slate-100">Data lokasi: {locationName}</h2><p className="mt-1 text-xs text-slate-400">{data.source} · resolusi {data.temporal_resolution} · {data.rows.length} titik data</p></div>{data.note && <p className="max-w-md text-xs text-amber-200">{data.note}</p>}</div>
    {points.length > 0 ? <div className="h-72 w-full"><ResponsiveContainer width="100%" height="100%">{chart}</ResponsiveContainer></div> : <p className="rounded-md bg-slate-950 p-4 text-sm text-slate-400">Sumber ini tidak memiliki parameter “{visualParam}”. Pilih parameter lain untuk membuat grafik.</p>}
    <div className="max-h-72 overflow-auto rounded-md border border-slate-800"><table className="w-full min-w-max text-left text-xs"><thead className="sticky top-0 bg-slate-950 text-slate-300"><tr>{columns.map((column) => <th key={column} className="px-3 py-2 font-semibold">{column}</th>)}</tr></thead><tbody>{data.rows.slice(0, 300).map((row, index) => <tr key={`${row.timestamp}-${index}`} className="border-t border-slate-800/80 text-slate-300">{columns.map((column) => <td key={column} className="px-3 py-2 font-mono">{row[column] ?? "Tidak tersedia"}</td>)}</tr>)}</tbody></table></div>
  </section>;
}
