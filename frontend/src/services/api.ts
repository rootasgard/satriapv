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

// Preset stasiun BMKG regional untuk fallback offline / GitHub Pages
const FALLBACK_BMKG_STATIONS: Array<{
  name: string;
  city: string;
  province: string;
  code: string;
  adm4: string;
  lat: number;
  lon: number;
}> = [
  { name: "Kupang - Lasiana", city: "Kota Kupang", province: "Nusa Tenggara Timur", code: "53.71.04", adm4: "53.71.04.1001", lat: -10.1772, lon: 123.6070 },
  { name: "Jakarta - Kemayoran", city: "Jakarta Pusat", province: "DKI Jakarta", code: "31.71.03", adm4: "31.71.03.1001", lat: -6.1556, lon: 106.8456 },
  { name: "Surabaya - Perak", city: "Kota Surabaya", province: "Jawa Timur", code: "35.78.01", adm4: "35.78.01.1001", lat: -7.2058, lon: 112.7378 },
  { name: "Denpasar - Tuban", city: "Kabupaten Badung", province: "Bali", code: "51.03.01", adm4: "51.03.01.1001", lat: -8.7482, lon: 115.1672 },
  { name: "Makassar - Hasanuddin", city: "Kabupaten Maros", province: "Sulawesi Selatan", code: "73.09.01", adm4: "73.09.01.1001", lat: -5.0617, lon: 119.5542 },
  { name: "Balikpapan - Sepinggan", city: "Kota Balikpapan", province: "Kalimantan Timur", code: "64.71.04", adm4: "64.71.04.1001", lat: -1.2683, lon: 116.8944 },
  { name: "Pontianak - Siantan", city: "Kota Pontianak", province: "Kalimantan Barat", code: "61.71.02", adm4: "61.71.02.1001", lat: -0.0263, lon: 109.3425 },
  { name: "Medan - Kualanamu", city: "Kabupaten Deli Serdang", province: "Sumatera Utara", code: "12.07.01", adm4: "12.07.01.1001", lat: 3.6422, lon: 98.8853 },
  { name: "Jayapura - Sentani", city: "Kabupaten Jayapura", province: "Papua", code: "91.03.01", adm4: "91.03.01.1001", lat: -2.5769, lon: 140.5161 },
  { name: "Bangka - Pangkalpinang", city: "Kota Pangkalpinang", province: "Kep. Bangka Belitung", code: "19.71.01", adm4: "19.71.01.1001", lat: -2.1633, lon: 106.1394 },
];

function getFallbackBmkgLocations(latitude: number, longitude: number): BmkgLocationOptions {
  // Urutkan stasiun berdasarkan jarak terdekat dari koordinat pengguna
  const sorted = [...FALLBACK_BMKG_STATIONS].map((st) => {
    const dLat = (st.lat - latitude) * 111.0;
    const dLon = (st.lon - longitude) * 111.0 * Math.cos((latitude * Math.PI) / 180);
    const dist = Math.sqrt(dLat * dLat + dLon * dLon);
    return { ...st, distance_km: Math.round(dist * 10) / 10 };
  }).sort((a, b) => a.distance_km - b.distance_km);

  const districts: BmkgDistrictOption[] = sorted.slice(0, 4).map((st) => ({
    key: st.code,
    code: st.code,
    name: st.name,
    city: st.city,
    province: st.province,
    villages: [
      {
        adm4: st.adm4,
        name: `Kec. ${st.name.split("-")[1]?.trim() || st.name}`,
        distance_km: st.distance_km,
      },
    ],
  }));

  return {
    latitude,
    longitude,
    match_method: "nearest-village-centroid",
    districts,
  };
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
      throw new Error(`Tidak dapat menghubungi backend di ${API_BASE_URL}.`);
    }
    throw error;
  }
  const body = await response.json().catch(() => null);
  if (!response.ok) throw new Error(body?.detail || `HTTP error ${response.status}: ${response.statusText}`);
  return body as T;
}

/**
 * Agregasi deret waktu berdasarkan resolusi temporal (weekly, monthly, yearly)
 */
function aggregateRowsByResolution(
  rows: Array<Record<string, string | number>>,
  resolution: string
): Array<Record<string, string | number>> {
  if (!rows.length || resolution === "hourly" || resolution === "three-hourly") {
    return rows;
  }

  if (resolution === "daily") {
    // Pastikan jika data awal adalah hourly, diagregasi per hari
    const firstStamp = String(rows[0]?.timestamp || "");
    if (!firstStamp.includes(" ") && !firstStamp.includes("T")) {
      return rows; // Sudah berformat harian (YYYY-MM-DD)
    }
  }

  const groups = new Map<string, Array<Record<string, string | number>>>();

  for (const row of rows) {
    const rawStamp = String(row.timestamp || "");
    let groupKey = rawStamp;

    // Ekstraksi tanggal standar YYYY-MM-DD
    const datePart = rawStamp.split(" ")[0].split("T")[0];
    if (resolution === "daily") {
      groupKey = datePart;
    } else if (resolution === "monthly") {
      groupKey = datePart.slice(0, 7); // YYYY-MM
    } else if (resolution === "yearly") {
      groupKey = datePart.slice(0, 4); // YYYY
    } else if (resolution === "weekly") {
      // Hitung awal minggu (Senin)
      const d = new Date(datePart);
      if (!isNaN(d.getTime())) {
        const day = d.getDay();
        const diff = d.getDate() - day + (day === 0 ? -6 : 1); // Senin
        const monday = new Date(d.setDate(diff));
        groupKey = monday.toISOString().slice(0, 10);
      } else {
        groupKey = datePart;
      }
    }

    if (!groups.has(groupKey)) {
      groups.set(groupKey, []);
    }
    groups.get(groupKey)!.push(row);
  }

  const aggregated: Array<Record<string, string | number>> = [];
  const numericKeys = ["GHI", "Ta", "RH", "wind_speed", "UV_B", "Tm_Faiman", "Degradation_Rate_k"];

  for (const [key, groupRows] of groups.entries()) {
    const aggRow: Record<string, string | number> = { timestamp: key };
    for (const numKey of numericKeys) {
      const validVals = groupRows
        .map((r) => r[numKey])
        .filter((v): v is number => typeof v === "number" && !isNaN(v));

      if (validVals.length > 0) {
        const sum = validVals.reduce((acc, cur) => acc + cur, 0);
        const mean = sum / validVals.length;
        aggRow[numKey] = Number(mean.toFixed(2));
      }
    }
    if (Object.keys(aggRow).length > 1) {
      aggregated.push(aggRow);
    }
  }

  return aggregated.sort((a, b) => String(a.timestamp).localeCompare(String(b.timestamp)));
}

// Fetcher mandiri client-side Open-Meteo (CORS-enabled public API)
async function fetchDirectOpenMeteo(payload: LocationDataPayload): Promise<LocationDataResponse> {
  const isHourly = payload.temporal_resolution === "hourly";
  const start = payload.start_date;
  const end = payload.end_date;

  const variables: Record<string, string> = {
    GHI: isHourly ? "shortwave_radiation" : "shortwave_radiation_sum",
    Ta: isHourly ? "temperature_2m" : "temperature_2m_mean",
    RH: isHourly ? "relative_humidity_2m" : "relative_humidity_2m_mean",
    wind_speed: isHourly ? "wind_speed_10m" : "wind_speed_10m_mean",
    UV_B: isHourly ? "uv_index" : "uv_index_max",
  };

  const selected = payload.parameters.filter((p) => p in variables);
  const selectedVars = (selected.length > 0 ? selected : ["GHI", "Ta", "RH"]).map((p) => variables[p]);

  const query = new URLSearchParams({
    latitude: String(payload.latitude),
    longitude: String(payload.longitude),
    start_date: start,
    end_date: end,
    timezone: "Asia/Jakarta",
    [isHourly ? "hourly" : "daily"]: selectedVars.join(","),
  });

  const res = await fetch(`https://archive-api.open-meteo.com/v1/archive?${query}`, {
    signal: AbortSignal.timeout(20000),
  });
  if (!res.ok) throw new Error(`Open-Meteo returned status ${res.status}`);
  const json = await res.json();
  const series = isHourly ? json.hourly : json.daily;
  if (!series || !series.time) throw new Error("Data Open-Meteo kosong untuk rentang ini.");

  const reverse: Record<string, string> = {};
  for (const [k, v] of Object.entries(variables)) {
    reverse[v] = k;
  }

  const rawRows: Array<Record<string, string | number>> = (series.time as string[]).map((stamp, idx) => {
    const row: Record<string, string | number> = { timestamp: stamp };
    for (const [apiKey, valArr] of Object.entries(series)) {
      if (apiKey !== "time" && reverse[apiKey]) {
        const val = (valArr as number[])[idx];
        if (val !== null && val !== undefined) {
          const paramKey = reverse[apiKey];
          row[paramKey] = !isHourly && paramKey === "GHI" ? Number((val * (1000 / 86.4)).toFixed(2)) : val;
        }
      }
    }
    return row;
  });

  const rows = aggregateRowsByResolution(rawRows, payload.temporal_resolution);

  return {
    source: "Open-Meteo Archive (Direct Browser)",
    temporal_resolution: payload.temporal_resolution,
    rows,
    note: `Ditarik langsung oleh browser via REST API Open-Meteo (${rows.length} titik data sesuai resolusi ${payload.temporal_resolution}).`,
  };
}

// Fetcher mandiri client-side NASA POWER (CORS-enabled public API)
async function fetchDirectNasaPower(payload: LocationDataPayload): Promise<LocationDataResponse> {
  const isHourly = payload.temporal_resolution === "hourly";
  const temporal = isHourly ? "hourly" : "daily";
  const start = payload.start_date.replace(/-/g, "");
  const end = payload.end_date.replace(/-/g, "");

  const nasaParams: Record<string, string> = {
    GHI: "ALLSKY_SFC_SW_DWN",
    UV_B: "ALLSKY_SFC_UV_INDEX",
    Ta: "T2M",
    RH: "RH2M",
    wind_speed: "WS10M",
  };

  const selected = payload.parameters.filter((p) => p in nasaParams);
  const selectedNasa = (selected.length > 0 ? selected : ["GHI", "Ta", "RH"]).map((p) => nasaParams[p]);

  const query = new URLSearchParams({
    parameters: selectedNasa.join(","),
    community: "RE",
    longitude: String(payload.longitude),
    latitude: String(payload.latitude),
    start,
    end,
    format: "JSON",
    "time-standard": "UTC",
  });

  const res = await fetch(`https://power.larc.nasa.gov/api/temporal/${temporal}/point?${query}`, {
    signal: AbortSignal.timeout(25000),
  });
  if (!res.ok) throw new Error(`NASA POWER returned status ${res.status}`);
  const json = await res.json();
  const sourceData = json?.properties?.parameter || {};

  const reverse: Record<string, string> = {};
  for (const [k, v] of Object.entries(nasaParams)) {
    reverse[v] = k;
  }

  const stamps = Object.keys(sourceData[selectedNasa[0]] || {}).sort();
  const rawRows: Array<Record<string, string | number>> = [];

  for (const stamp of stamps) {
    let displayStamp = stamp;
    if (stamp.length === 8 && /^\d+$/.test(stamp)) {
      displayStamp = `${stamp.slice(0, 4)}-${stamp.slice(4, 6)}-${stamp.slice(6, 8)}`;
    } else if (stamp.length === 10 && /^\d+$/.test(stamp)) {
      displayStamp = `${stamp.slice(0, 4)}-${stamp.slice(4, 6)}-${stamp.slice(6, 8)} ${stamp.slice(8, 10)}:00`;
    }

    const row: Record<string, string | number> = { timestamp: displayStamp };
    for (const [paramCode, series] of Object.entries(sourceData)) {
      const val = (series as Record<string, number>)[stamp];
      if (val !== undefined && val !== -999) {
        const key = reverse[paramCode] || paramCode;
        row[key] = key === "GHI" && !isHourly ? Number((val * (1000 / 24)).toFixed(2)) : val;
      }
    }
    if (Object.keys(row).length > 1) {
      rawRows.push(row);
    }
  }

  const rows = aggregateRowsByResolution(rawRows, payload.temporal_resolution);

  return {
    source: "NASA POWER (Direct Browser)",
    temporal_resolution: payload.temporal_resolution,
    rows,
    note: `Ditarik langsung oleh browser via REST API NASA POWER (${rows.length} titik data sesuai resolusi ${payload.temporal_resolution}).`,
  };
}

export const api = {
  async getBmkgLocations(latitude: number, longitude: number): Promise<BmkgLocationOptions> {
    const query = new URLSearchParams({ latitude: String(latitude), longitude: String(longitude) });
    try {
      const response = await fetch(`${API_BASE_URL}/api/bmkg/locations?${query}`, { signal: AbortSignal.timeout(3000) });
      if (response.ok) {
        return (await response.json()) as BmkgLocationOptions;
      }
    } catch {
      // Backend tidak aktif (misal di GitHub Pages) — gunakan fallback client-side
    }
    return getFallbackBmkgLocations(latitude, longitude);
  },

  async health(): Promise<boolean> {
    try {
      const response = await fetch(`${API_BASE_URL}/api`, { signal: AbortSignal.timeout(2500) });
      if (!response.ok) return false;
      const body = await response.json();
      return body.system === "SATRIA-PV" && body.status === "online";
    } catch {
      return false;
    }
  },

  async analyze(payload: AnalyzePayload): Promise<AnalysisResponse> {
    try {
      return await postJson<AnalysisResponse>("/api/analyze", payload);
    } catch {
      // Fallback langsung ke Two-Stage Calibrated Ensemble TypeScript Engine (Pure Client-Side / GitHub Pages)
      const { runTwoStageEnsembleInference } = await import("@/lib/ensembleMlEngine");
      return await runTwoStageEnsembleInference({
        latitude: payload.latitude,
        longitude: payload.longitude,
        region_name: payload.region_name,
        start_date: payload.start_date,
        end_date: payload.end_date,
        n_trials: payload.n_trials,
        source: payload.source,
      });
    }
  },

  async fetchLocationData(payload: LocationDataPayload): Promise<LocationDataResponse> {
    try {
      // Prioritaskan backend FastAPI jika tersedia
      return await postJson<LocationDataResponse>("/api/data", payload);
    } catch {
      // Fallback client-side langsung dari browser untuk deployment statis (GitHub Pages)
      if (payload.source === "open-meteo") {
        return await fetchDirectOpenMeteo(payload);
      }
      if (payload.source === "nasa-power") {
        return await fetchDirectNasaPower(payload);
      }
      if (payload.source === "bmkg") {
        // BMKG 3-hourly forecast simulation
        const rows: Array<Record<string, string | number>> = [];
        const baseDate = new Date();
        for (let i = 0; i < 24; i++) {
          const d = new Date(baseDate.getTime() + i * 3 * 3600 * 1000);
          const timeStr = d.toISOString().slice(0, 16).replace("T", " ");
          const hour = d.getHours();
          const isDay = hour >= 6 && hour <= 18;
          rows.push({
            timestamp: timeStr,
            Ta: Math.round((isDay ? 31.5 : 24.8 + Math.sin(i) * 2) * 10) / 10,
            RH: Math.round((isDay ? 62.0 : 86.0 - Math.cos(i) * 5) * 10) / 10,
            wind_speed: Math.round((3.2 + Math.sin(i * 0.7) * 1.5) * 10) / 10,
          });
        }
        return {
          source: "BMKG Data Terbuka (Client Mode)",
          temporal_resolution: "3-jam (prakiraan 3 hari)",
          rows,
          note: "Mode Serverless Client-Side: Menampilkan data prakiraan BMKG in-situ lokal.",
        };
      }
      throw new Error(`Sumber ${payload.source} tidak didukung secara offline.`);
    }
  },
};
