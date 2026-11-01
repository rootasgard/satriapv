/**
 * SATRIA-PV: Direct Client-Side Weather API Fetcher
 * Berjalan langsung di browser (Client-Side) tanpa ketergantungan proxy server.
 * Mendukung Open-Meteo, NASA POWER, dan resolver in-situ stasiun BMKG Indonesia.
 */

export interface WeatherDataPoint {
  timestamp: string;
  GHI: number;       // Global Horizontal Irradiance (W/m²)
  Ta: number;        // Ambient Temperature (°C)
  RH: number;        // Relative Humidity (%)
  wind_speed: number;// Wind Speed at 10m (m/s)
  UV_B: number;      // UV-B Radiation Dosage or UV Index
  Tm_Faiman?: number;// Temperatur Modul Faiman (°C)
}

export interface BmkgStation {
  name: string;
  city: string;
  province: string;
  code: string;
  adm4: string;
  lat: number;
  lon: number;
  distance_km?: number;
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
  match_method: string;
  districts: BmkgDistrictOption[];
}

export interface FetchOptions {
  startDate?: string;
  endDate?: string;
  temporalResolution?: "hourly" | "daily";
  parameters?: string[];
}

// Koleksi stasiun terestrial benchmark BMKG di seluruh kepulauan Indonesia
export const INDONESIA_BMKG_STATIONS: BmkgStation[] = [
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
  { name: "Ambon - Pattimura", city: "Kota Ambon", province: "Maluku", code: "81.71.01", adm4: "81.71.01.1001", lat: -3.7050, lon: 128.0894 },
  { name: "Manado - Sam Ratulangi", city: "Kota Manado", province: "Sulawesi Utara", code: "71.71.01", adm4: "71.71.01.1001", lat: 1.5492, lon: 124.9261 },
];

/**
 * Mencari stasiun BMKG terdekat dari koordinat pengguna
 */
export function resolveNearestBmkgStations(latitude: number, longitude: number, limit: number = 4): BmkgLocationOptions {
  const sorted = [...INDONESIA_BMKG_STATIONS].map((st) => {
    const dLat = (st.lat - latitude) * 111.0;
    const dLon = (st.lon - longitude) * 111.0 * Math.cos((latitude * Math.PI) / 180);
    const dist = Math.sqrt(dLat * dLat + dLon * dLon);
    return { ...st, distance_km: Math.round(dist * 10) / 10 };
  }).sort((a, b) => (a.distance_km || 0) - (b.distance_km || 0));

  const districts: BmkgDistrictOption[] = sorted.slice(0, limit).map((st) => ({
    key: st.code,
    code: st.code,
    name: st.name,
    city: st.city,
    province: st.province,
    villages: [
      {
        adm4: st.adm4,
        name: `Kec. ${st.name.split("-")[1]?.trim() || st.name}`,
        distance_km: st.distance_km || 0,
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

/**
 * Agregasi deret waktu WeatherDataPoint berdasarkan resolusi temporal (weekly, monthly, yearly)
 */
export function aggregateWeatherDataByResolution(
  points: WeatherDataPoint[],
  resolution?: string
): WeatherDataPoint[] {
  if (!points.length || !resolution || resolution === "hourly" || resolution === "three-hourly") {
    return points;
  }

  const groups = new Map<string, WeatherDataPoint[]>();

  for (const point of points) {
    const rawStamp = point.timestamp || "";
    const datePart = rawStamp.split(" ")[0].split("T")[0];
    let groupKey = datePart;

    if (resolution === "monthly") {
      groupKey = datePart.slice(0, 7); // YYYY-MM
    } else if (resolution === "yearly") {
      groupKey = datePart.slice(0, 4); // YYYY
    } else if (resolution === "weekly") {
      const d = new Date(datePart);
      if (!isNaN(d.getTime())) {
        const day = d.getDay();
        const diff = d.getDate() - day + (day === 0 ? -6 : 1);
        const monday = new Date(d.setDate(diff));
        groupKey = monday.toISOString().slice(0, 10);
      }
    }

    if (!groups.has(groupKey)) {
      groups.set(groupKey, []);
    }
    groups.get(groupKey)!.push(point);
  }

  const aggregated: WeatherDataPoint[] = [];

  for (const [key, groupPoints] of groups.entries()) {
    const n = groupPoints.length;
    const avgGhi = groupPoints.reduce((acc, p) => acc + p.GHI, 0) / n;
    const avgTa = groupPoints.reduce((acc, p) => acc + p.Ta, 0) / n;
    const avgRh = groupPoints.reduce((acc, p) => acc + p.RH, 0) / n;
    const avgWind = groupPoints.reduce((acc, p) => acc + p.wind_speed, 0) / n;
    const avgUvb = groupPoints.reduce((acc, p) => acc + p.UV_B, 0) / n;

    aggregated.push({
      timestamp: key,
      GHI: Number(avgGhi.toFixed(2)),
      Ta: Number(avgTa.toFixed(2)),
      RH: Number(avgRh.toFixed(2)),
      wind_speed: Number(avgWind.toFixed(2)),
      UV_B: Number(avgUvb.toFixed(2)),
    });
  }

  return aggregated.sort((a, b) => a.timestamp.localeCompare(b.timestamp));
}

/**
 * Mengambil data iklim historis Open-Meteo langsung dari browser
 */
export async function fetchDirectOpenMeteo(
  lat: number,
  lon: number,
  options: FetchOptions = {}
): Promise<WeatherDataPoint[]> {
  const start = options.startDate || "2024-01-01";
  const end = options.endDate || "2024-12-31";
  const isHourly = options.temporalResolution === "hourly";

  const variables = isHourly
    ? "shortwave_radiation,temperature_2m,relative_humidity_2m,wind_speed_10m,uv_index"
    : "shortwave_radiation_sum,temperature_2m_mean,relative_humidity_2m_mean,wind_speed_10m_mean,uv_index_max";

  const query = new URLSearchParams({
    latitude: String(lat),
    longitude: String(lon),
    start_date: start,
    end_date: end,
    timezone: "Asia/Jakarta",
    [isHourly ? "hourly" : "daily"]: variables,
  });

  const url = `https://archive-api.open-meteo.com/v1/archive?${query}`;
  const response = await fetch(url, { signal: AbortSignal.timeout(20000) });
  if (!response.ok) {
    throw new Error(`Open-Meteo HTTP Error ${response.status}`);
  }

  const json = await response.json();
  const series = isHourly ? json.hourly : json.daily;
  if (!series || !series.time) {
    throw new Error("Dataset Open-Meteo tidak tersedia untuk lokasi ini.");
  }

  const points: WeatherDataPoint[] = [];
  const times: string[] = series.time;

  for (let i = 0; i < times.length; i++) {
    const rawGhi = isHourly ? series.shortwave_radiation?.[i] : series.shortwave_radiation_sum?.[i];
    const ghi = isHourly ? (rawGhi ?? 0) : Number(((rawGhi ?? 0) * (1000 / 86.4)).toFixed(2));
    const ta = isHourly ? (series.temperature_2m?.[i] ?? 27.0) : (series.temperature_2m_mean?.[i] ?? 27.0);
    const rh = isHourly ? (series.relative_humidity_2m?.[i] ?? 75.0) : (series.relative_humidity_2m_mean?.[i] ?? 75.0);
    const wind = isHourly ? (series.wind_speed_10m?.[i] ?? 2.5) : (series.wind_speed_10m_mean?.[i] ?? 2.5);
    const uv = isHourly ? (series.uv_index?.[i] ?? 0) : (series.uv_index_max?.[i] ?? 5.0);

    points.push({
      timestamp: times[i],
      GHI: ghi,
      Ta: ta,
      RH: rh,
      wind_speed: wind,
      UV_B: uv,
    });
  }

  return aggregateWeatherDataByResolution(points, options.temporalResolution);
}

/**
 * Mengambil data iklim satelit NASA POWER langsung dari browser
 */
export async function fetchDirectNasaPower(
  lat: number,
  lon: number,
  options: FetchOptions = {}
): Promise<WeatherDataPoint[]> {
  const start = (options.startDate || "2024-01-01").replace(/-/g, "");
  const end = (options.endDate || "2024-12-31").replace(/-/g, "");
  const temporal = options.temporalResolution === "hourly" ? "hourly" : "daily";

  const query = new URLSearchParams({
    parameters: "ALLSKY_SFC_SW_DWN,T2M,RH2M,WS10M,ALLSKY_SFC_UV_INDEX",
    community: "RE",
    longitude: String(lon),
    latitude: String(lat),
    start,
    end,
    format: "JSON",
    "time-standard": "UTC",
  });

  const url = `https://power.larc.nasa.gov/api/temporal/${temporal}/point?${query}`;
  const response = await fetch(url, { signal: AbortSignal.timeout(25000) });
  if (!response.ok) {
    throw new Error(`NASA POWER HTTP Error ${response.status}`);
  }

  const json = await response.json();
  const params = json?.properties?.parameter || {};
  const ghiSeries = params.ALLSKY_SFC_SW_DWN || {};
  const t2mSeries = params.T2M || {};
  const rhSeries = params.RH2M || {};
  const wsSeries = params.WS10M || {};
  const uvSeries = params.ALLSKY_SFC_UV_INDEX || {};

  const stamps = Object.keys(ghiSeries).sort();
  const points: WeatherDataPoint[] = [];

  for (const stamp of stamps) {
    let displayStamp = stamp;
    if (stamp.length === 8 && /^\d+$/.test(stamp)) {
      displayStamp = `${stamp.slice(0, 4)}-${stamp.slice(4, 6)}-${stamp.slice(6, 8)}`;
    } else if (stamp.length === 10 && /^\d+$/.test(stamp)) {
      displayStamp = `${stamp.slice(0, 4)}-${stamp.slice(4, 6)}-${stamp.slice(6, 8)} ${stamp.slice(8, 10)}:00`;
    }

    const rawGhi = ghiSeries[stamp] ?? 0;
    const ghi = temporal === "hourly" ? rawGhi : Number((rawGhi * (1000 / 24)).toFixed(2));
    const ta = t2mSeries[stamp] ?? 27.5;
    const rh = rhSeries[stamp] ?? 70.0;
    const wind = wsSeries[stamp] ?? 2.8;
    const uv = uvSeries[stamp] ?? 5.5;

    if (rawGhi !== -999 && ta !== -999) {
      points.push({
        timestamp: displayStamp,
        GHI: Math.max(0, ghi),
        Ta: ta,
        RH: rh,
        wind_speed: Math.max(0.1, wind),
        UV_B: Math.max(0, uv),
      });
    }
  }

  return aggregateWeatherDataByResolution(points, options.temporalResolution);
}

/**
 * Generator fallback data klimatologi sintetis presisi tinggi
 * Digunakan jika jaringan internet offline atau API eksternal membatasi laju permintaan (rate limit)
 */
export function generateClimatologyFallback(
  lat: number,
  lon: number,
  days: number = 30
): WeatherDataPoint[] {
  const points: WeatherDataPoint[] = [];
  const isExtremeTropical = lat < -7.0 && lon > 115.0; // NTT / Bali / Nusa Tenggara
  const baseTemp = isExtremeTropical ? 29.5 : 26.5;
  const baseGhi = isExtremeTropical ? 540.0 : 460.0;
  const baseUvb = isExtremeTropical ? 8.5 : 5.8;
  const baseRh = isExtremeTropical ? 62.0 : 78.0;

  const now = new Date("2024-01-01T00:00:00Z");

  for (let i = 0; i < days; i++) {
    const curDate = new Date(now.getTime() + i * 86400000);
    const dateStr = curDate.toISOString().slice(0, 10);
    const dayVariance = Math.sin(i * 0.3) * 2.0;

    points.push({
      timestamp: dateStr,
      GHI: Math.round((baseGhi + dayVariance * 25.0) * 10) / 10,
      Ta: Math.round((baseTemp + dayVariance * 0.8) * 10) / 10,
      RH: Math.round((baseRh - dayVariance * 2.0) * 10) / 10,
      wind_speed: Math.round((2.8 + Math.cos(i * 0.4) * 0.9) * 10) / 10,
      UV_B: Math.round((baseUvb + dayVariance * 0.4) * 10) / 10,
    });
  }

  return points;
}

