import type { AnalysisResponse } from "@/types";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export interface AnalyzePayload {
  latitude: number;
  longitude: number;
  region_name?: string;
  start_date: string;
  end_date: string;
  n_trials: number;
  source: "open-meteo" | "nasa-power";
}

export interface LocationDataPayload {
  latitude: number;
  longitude: number;
  source: "open-meteo" | "nasa-power" | "bmkg";
  temporal_resolution: "hourly" | "three-hourly" | "daily" | "weekly" | "monthly" | "yearly";
  start_date: string;
  end_date: string;
  parameters: string[];
  bmkg_adm4?: string;
}

export interface LocationDataResponse {
  source: string;
  temporal_resolution: string;
  rows: Array<Record<string, string | number>>;
  note?: string;
}

export interface BmkgVillageOption {
  adm4: string;
  name: string;
  distance_km: number;
}

export interface BmkgDistrictOption {
  key: string;
  code: string;
  name: string;
  city: string;
  province: string;
  villages: BmkgVillageOption[];
}

export interface BmkgLocationOptions {
  latitude: number;
  longitude: number;
  match_method: "nearest-village-centroid";
  districts: BmkgDistrictOption[];
}

async function postJson<T>(path: string, payload: unknown): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
  } catch (error) {
    if (error instanceof TypeError) {
      throw new Error(`Tidak dapat menghubungi backend di ${API_BASE_URL}. Pastikan server Python berjalan pada port 8000.`);
    }
    throw error;
  }
  const body = await response.json().catch(() => null);
  if (!response.ok) throw new Error(body?.detail || `HTTP error ${response.status}: ${response.statusText}`);
  return body as T;
}

export const api = {
  async getBmkgLocations(latitude: number, longitude: number): Promise<BmkgLocationOptions> {
    const query = new URLSearchParams({ latitude: String(latitude), longitude: String(longitude) });
    let response: Response;
    try {
      response = await fetch(`${API_BASE_URL}/api/bmkg/locations?${query}`, { signal: AbortSignal.timeout(120000) });
    } catch (error) {
      if (error instanceof TypeError) {
        throw new Error(`Tidak dapat memuat lokasi BMKG dari backend di ${API_BASE_URL}.`);
      }
      throw error;
    }
    const body = await response.json().catch(() => null);
    if (!response.ok) throw new Error(body?.detail || `Lokasi BMKG gagal dimuat (HTTP ${response.status}).`);
    return body as BmkgLocationOptions;
  },

  async health(): Promise<boolean> {
    try {
      const response = await fetch(`${API_BASE_URL}/api`, { signal: AbortSignal.timeout(3000) });
      if (!response.ok) return false;
      const body = await response.json();
      return body.system === "SATRIA-PV" && body.status === "online";
    } catch {
      return false;
    }
  },
  analyze(payload: AnalyzePayload): Promise<AnalysisResponse> {
    return postJson<AnalysisResponse>("/api/analyze", payload);
  },
  fetchLocationData(payload: LocationDataPayload): Promise<LocationDataResponse> {
    return postJson<LocationDataResponse>("/api/data", payload);
  },
};
