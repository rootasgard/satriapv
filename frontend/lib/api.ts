import { AnalysisResult, PipelineRequest, Site } from "@/types/satriapv";

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

async function apiFetch<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) {
    const detail = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(detail.detail || `API error ${res.status}`);
  }
  return res.json() as Promise<T>;
}

export const api = {
  getSites: () => apiFetch<Site[]>("/sites"),

  analyze: (req: PipelineRequest) =>
    apiFetch<AnalysisResult>("/analyze", {
      method: "POST",
      body: JSON.stringify(req),
    }),

  getReport: (siteName: string) =>
    apiFetch(`/report/${encodeURIComponent(siteName)}`),
};
