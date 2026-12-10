"""
SATRIA-PV: API Fetcher Module
Intersepsi REST API NASA POWER, Open-Meteo ERA5, BMKG Open Data, serta geocoding Nominatim.
"""

from datetime import datetime, timedelta
from typing import Any, Dict, List, Optional, Tuple
import numpy as np
import pandas as pd
import requests

# Preset koordinat stasiun meteorologi dan potensi surya Indonesia
INDONESIAN_REGIONS: Dict[str, Dict[str, Any]] = {
    "Kupang": {
        "latitude": -10.1772,
        "longitude": 123.6070,
        "region_name": "Kupang, Nusa Tenggara Timur",
        "silica_region": "Cadangan Silika Wilayah Sulawesi / Nusa Tenggara",
        "climate_profile": "Savana Tropis (Aw) dengan Dosis Radiasi UV Ekstrem",
        "bmkg_adm4": "53.71.01.1001",
    },
    "Tuban": {
        "latitude": -6.8972,
        "longitude": 112.0649,
        "region_name": "Tuban, Jawa Timur",
        "silica_region": "Cadangan Silika Jawa (Tuban 175,9 Juta Ton)",
        "climate_profile": "Pesisir Utara Jawa, Sentra Kuarsa Nasional",
        "bmkg_adm4": "35.23.16.1001",
    },
    "Bandung": {
        "latitude": -6.9175,
        "longitude": 107.6191,
        "region_name": "Bandung, Jawa Barat",
        "silica_region": "Cadangan Silika Jawa (Tuban & Rembang)",
        "climate_profile": "Dataran Tinggi Tropis Basah (Cfb/Af)",
        "bmkg_adm4": "32.73.01.1001",
    },
    "Jakarta": {
        "latitude": -6.2088,
        "longitude": 106.8456,
        "region_name": "DKI Jakarta",
        "silica_region": "Hub Hilirisasi Manufaktur Nasional",
        "climate_profile": "Pesisir Monsun Tropis (Am) dengan Polusi Urban",
        "bmkg_adm4": "31.71.03.1001",
    },
    "Surabaya": {
        "latitude": -7.2575,
        "longitude": 112.7521,
        "region_name": "Surabaya, Jawa Timur",
        "silica_region": "Cadangan Silika Jawa (Tuban 175,9 Juta Ton)",
        "climate_profile": "Pesisir Monsun Tropis Kering",
        "bmkg_adm4": "35.78.01.1001",
    },
    "Pontianak": {
        "latitude": -0.0263,
        "longitude": 109.3425,
        "region_name": "Pontianak, Kalimantan Barat",
        "silica_region": "Cadangan Silika Pasir Kuarsa Kalimantan Barat",
        "climate_profile": "Khatulistiwa Tropis Super Lembap (Af)",
        "bmkg_adm4": "61.71.01.1001",
    },
    "Balikpapan": {
        "latitude": -1.2379,
        "longitude": 116.8289,
        "region_name": "Balikpapan / IKN, Kalimantan Timur",
        "silica_region": "Koridor Pasir Kuarsa Kutai & Penyangga IKN",
        "climate_profile": "Hutan Hujan Tropis Pesisir",
        "bmkg_adm4": "64.71.01.1001",
    },
    "Bangka Belitung": {
        "latitude": -2.1300,
        "longitude": 106.1100,
        "region_name": "Pangkalpinang, Kepulauan Bangka Belitung",
        "silica_region": "Cadangan Pasir Kuarsa Tailing Timah Bangka Belitung",
        "climate_profile": "Tropis Pesisir, Sentra Pasir Kuarsa Barat",
        "bmkg_adm4": "19.71.01.1001",
    },
    "Medan": {
        "latitude": 3.5952,
        "longitude": 98.6722,
        "region_name": "Medan, Sumatera Utara",
        "silica_region": "Cadangan Silika Tapanuli / Sumatera Bagian Utara",
        "climate_profile": "Tropis Basah Khatulistiwa",
        "bmkg_adm4": "12.71.01.1001",
    },
}


def resolve_region_name(lat: float, lon: float, user_name: str | None = None) -> str:
    """Mendeteksi nama wilayah terdekat berdasarkan koordinat latitude dan longitude."""
    if user_name and user_name.strip() and user_name != "Custom":
        return user_name

    closest_name = "Wilayah Maritim Tropis Indonesia"
    min_dist = float("inf")
    for data in INDONESIAN_REGIONS.values():
        dist = ((data["latitude"] - lat) ** 2 + (data["longitude"] - lon) ** 2) ** 0.5
        if dist < min_dist:
            min_dist = dist
            closest_name = data["region_name"]

    if min_dist > 4.5:
        return f"Koordinat Tropis ({lat:.2f}°, {lon:.2f}°)"
    return closest_name


def search_indonesian_places(query: str, limit: int = 5) -> List[Dict[str, str]]:
    """Mencari koordinat wilayah di Indonesia menggunakan OpenStreetMap Nominatim."""
    cleaned = query.strip()
    if not cleaned:
        return []
    response = requests.get(
        "https://nominatim.openstreetmap.org/search",
        params={
            "q": cleaned,
            "format": "jsonv2",
            "limit": str(limit),
            "addressdetails": "1",
            "countrycodes": "id",
        },
        headers={"User-Agent": "SATRIA-PV/2.0 (Pusat Studi Energi Terbarukan)"},
        timeout=10,
    )
    response.raise_for_status()
    return response.json()


def sanitize_meteorological_df(df: pd.DataFrame) -> pd.DataFrame:
    """Enforce physical bounds and chronological forward/backward fill for missing values."""
    cleaned = df.sort_index().copy()
    cleaned = cleaned.ffill().bfill()
    if "GHI" in cleaned.columns:
        cleaned["GHI"] = np.maximum(0.0, pd.to_numeric(cleaned["GHI"], errors="coerce").fillna(0.0))
    if "DNI" in cleaned.columns:
        cleaned["DNI"] = np.maximum(0.0, pd.to_numeric(cleaned["DNI"], errors="coerce").fillna(0.0))
    if "DHI" in cleaned.columns:
        cleaned["DHI"] = np.maximum(0.0, pd.to_numeric(cleaned["DHI"], errors="coerce").fillna(0.0))
    if "UV_B" in cleaned.columns:
        cleaned["UV_B"] = np.maximum(0.0, pd.to_numeric(cleaned["UV_B"], errors="coerce").fillna(0.0))
    if "RH" in cleaned.columns:
        cleaned["RH"] = np.clip(pd.to_numeric(cleaned["RH"], errors="coerce").fillna(75.0), 0.0, 100.0)
    if "wind_speed" in cleaned.columns:
        cleaned["wind_speed"] = np.maximum(0.1, pd.to_numeric(cleaned["wind_speed"], errors="coerce").fillna(1.5))
    return cleaned


class WeatherAPIIngestor:
    """
    Fetcher data meteorologi multi-sumber:
    1. Open-Meteo ERA5 Reanalysis API
    2. NASA POWER API
    3. BMKG Open Data Weather API
    """

    def __init__(self, offline_mode: bool = False):
        self.offline_mode = offline_mode

    def fetch_open_meteo_era5(
        self,
        lat: float,
        lon: float,
        start_date: str = "2023-01-01",
        end_date: str = "2023-12-31",
    ) -> Optional[pd.DataFrame]:
        """Intersepsi REST API Open-Meteo ERA5 Reanalysis."""
        try:
            url = "https://archive-api.open-meteo.com/v1/era5"
            params = {
                "latitude": lat,
                "longitude": lon,
                "start_date": start_date,
                "end_date": end_date,
                "hourly": [
                    "temperature_2m",
                    "relative_humidity_2m",
                    "shortwave_radiation",
                    "wind_speed_10m",
                    "direct_normal_irradiance",
                    "diffuse_radiation",
                ],
                "timezone": "Asia/Jakarta",
            }
            resp = requests.get(url, params=params, timeout=12)
            if resp.status_code == 200:
                data = resp.json().get("hourly", {})
                times = pd.to_datetime(data["time"])
                ghi = np.maximum(0.0, np.array(data.get("shortwave_radiation", []), dtype=float))
                ta = np.array(data.get("temperature_2m", []), dtype=float)
                rh = np.clip(np.array(data.get("relative_humidity_2m", []), dtype=float), 0.0, 100.0)
                wind = np.maximum(0.1, np.array(data.get("wind_speed_10m", []), dtype=float))
                dni = np.maximum(0.0, np.array(data.get("direct_normal_irradiance", np.zeros_like(ghi)), dtype=float))
                dhi = np.maximum(0.0, np.array(data.get("diffuse_radiation", np.zeros_like(ghi)), dtype=float))
                uv_b = np.clip((ghi / 28.0) * 0.11, 0.0, 5.0)

                df = pd.DataFrame(
                    {
                        "timestamp": times,
                        "GHI": ghi,
                        "DNI": dni,
                        "DHI": dhi,
                        "Ta": ta,
                        "RH": rh,
                        "wind_speed": wind,
                        "UV_B": uv_b,
                    }
                ).set_index("timestamp")
                return sanitize_meteorological_df(df)
        except Exception:
            pass
        return None

    def fetch_nasa_power(
        self,
        lat: float,
        lon: float,
        start_date: str = "2023-01-01",
        end_date: str = "2023-12-31",
    ) -> Optional[Dict[str, Any]]:
        """Intersepsi NASA POWER API."""
        try:
            start_fmt = start_date.replace("-", "")
            end_fmt = end_date.replace("-", "")
            url = "https://power.larc.nasa.gov/api/temporal/daily/point"
            params = {
                "parameters": "ALLSKY_SFC_SW_DWN,ALLSKY_SFC_UV_INDEX,T2M,RH2M,WS10M",
                "community": "RE",
                "longitude": lon,
                "latitude": lat,
                "start": start_fmt,
                "end": end_fmt,
                "format": "JSON",
            }
            resp = requests.get(url, params=params, timeout=12)
            if resp.status_code == 200:
                data = resp.json()
                params_data = data.get("properties", {}).get("parameter", {})
                return {
                    "source": "NASA POWER Climatology (0.5° Grid)",
                    "mean_ghi_kwh": np.mean(list(params_data.get("ALLSKY_SFC_SW_DWN", {}).values())),
                    "mean_t2m": np.mean(list(params_data.get("T2M", {}).values())),
                    "mean_rh": np.mean(list(params_data.get("RH2M", {}).values())),
                    "raw": params_data,
                }
        except Exception:
            pass
        return None

    def fetch_nasa_power_series(
        self,
        lat: float,
        lon: float,
        start_date: str = "2023-01-01",
        end_date: str = "2023-12-31",
    ) -> Optional[pd.DataFrame]:
        """Fetch a location-specific NASA POWER daily time series."""
        try:
            response = requests.get(
                "https://power.larc.nasa.gov/api/temporal/daily/point",
                params={
                    "parameters": "ALLSKY_SFC_SW_DWN,ALLSKY_SFC_UV_INDEX,T2M,RH2M,WS10M",
                    "community": "RE",
                    "longitude": lon,
                    "latitude": lat,
                    "start": start_date.replace("-", ""),
                    "end": end_date.replace("-", ""),
                    "format": "JSON",
                    "time-standard": "UTC",
                },
                timeout=20,
            )
            response.raise_for_status()
            parameters = response.json().get("properties", {}).get("parameter", {})
            ghi = parameters.get("ALLSKY_SFC_SW_DWN", {})
            ta = parameters.get("T2M", {})
            rh = parameters.get("RH2M", {})
            uv = parameters.get("ALLSKY_SFC_UV_INDEX", {})
            wind = parameters.get("WS10M", {})
            dates = sorted(set(ghi) & set(ta) & set(rh))
            if not dates:
                return None
            frame = pd.DataFrame({
                "timestamp": pd.to_datetime(dates, format="%Y%m%d"),
                "GHI": [float(ghi[d]) * (1000 / 24) for d in dates],
                "Ta": [float(ta[d]) for d in dates],
                "RH": [float(rh[d]) for d in dates],
                "wind_speed": [float(wind.get(d, 1.0)) for d in dates],
                "UV_B": [float(uv.get(d, 0.0)) * 0.025 for d in dates],
            }).set_index("timestamp")
            frame = frame.replace([-999, -999.0], np.nan).dropna()
            return sanitize_meteorological_df(frame)
        except Exception:
            return None

    @staticmethod
    def summarize_weather_data(df: pd.DataFrame) -> Dict[str, float]:
        """Summarize measured or reanalysis rows without a location preset."""
        ghi_mean = float(df["GHI"].mean())
        ta_mean = float(df["Ta"].mean())

        if "Tm_Faiman" in df.columns:
            avg_tm = float(np.round(df["Tm_Faiman"].mean(), 1))
        elif "wind_speed" in df.columns:
            wind = np.maximum(df["wind_speed"].values, 0.1)
            ghi = np.maximum(df["GHI"].values, 0.0)
            tm = df["Ta"].values + (ghi / (25.0 + 6.84 * wind))
            avg_tm = float(np.round(np.mean(tm), 1))
        else:
            avg_tm = float(np.round(ta_mean + 25 * (ghi_mean / 800), 1))

        return {
            "avg_uvb_radiation": float(np.round(np.clip(df["UV_B"].mean() * 3.6 * 24 * 0.95, 0, 200), 1)),
            "avg_module_temp": avg_tm,
            "avg_humidity": float(np.round(df["RH"].mean(), 1)),
        }

    def fetch_bmkg_weather(
        self,
        adm4_code: str = "31.71.03.1001",
    ) -> Optional[Dict[str, Any]]:
        """Intersepsi BMKG Open Data Prakiraan Cuaca Terbuka."""
        try:
            url = f"https://api.bmkg.go.id/publik/prakiraan-cuaca?adm4={adm4_code}"
            resp = requests.get(url, timeout=10)
            if resp.status_code == 200:
                data = resp.json()
                lokasi = data.get("lokasi", {})
                cuaca_data = data.get("data", [])
                return {
                    "source": "BMKG Automatic Weather Sensor Ground Truth",
                    "lokasi": lokasi,
                    "records": cuaca_data,
                }
        except Exception:
            pass
        return None

    def fetch_bmkg_series(
        self,
        lat: float,
        lon: float,
        adm4_code: Optional[str] = None,
    ) -> Optional[Tuple[pd.DataFrame, str]]:
        """
        Mengambil data prakiraan 3-jam BMKG Open Data pada tingkat ADM4 terdekat
        dan menginterpolasinya ke resolusi per jam dengan estimasi iradiansi GHI
        berbasis tutupan awan BMKG (tcc) dan posisi matahari astronomis (Kasten-Czeplak).
        """
        from satria_pv.services.bmkg_locations import find_nearby_bmkg_locations
        from satria_pv.services.physics_engine import compute_solar_zenith_angle

        chosen_adm4 = adm4_code
        if not chosen_adm4:
            try:
                loc_info = find_nearby_bmkg_locations(lat, lon)
                districts = loc_info.get("districts", [])
                if districts and districts[0].get("villages"):
                    chosen_adm4 = districts[0]["villages"][0]["adm4"]
            except Exception:
                # Fallback ke stasiun preset terdekat bila database wilayah tidak tersedia
                closest = min(
                    INDONESIAN_REGIONS.values(),
                    key=lambda m: (m["latitude"] - lat) ** 2 + (m["longitude"] - lon) ** 2,
                )
                chosen_adm4 = closest.get("bmkg_adm4", "53.71.01.1001")

        payload = self.fetch_bmkg_weather(chosen_adm4 or "53.71.01.1001")
        if not payload:
            return None

        rows = []
        for group in payload.get("records", []):
            for period in group.get("cuaca", []):
                for item in (period if isinstance(period, list) else [period]):
                    stamp = item.get("local_datetime") or item.get("utc_datetime")
                    if not stamp:
                        continue
                    rows.append({
                        "timestamp": pd.to_datetime(stamp),
                        "Ta": float(item.get("t", 28.0)),
                        "RH": float(item.get("hu", 75.0)),
                        "wind_speed": max(0.1, float(item.get("ws", 2.0))),
                        "tcc": float(item.get("tcc", 50.0)),
                    })

        if len(rows) < 3:
            return None

        df_3h = pd.DataFrame(rows).drop_duplicates(subset=["timestamp"]).set_index("timestamp").sort_index()
        df_1h = df_3h.resample("1h").interpolate(method="time")

        sza = compute_solar_zenith_angle(df_1h.index, latitude=lat, longitude=lon)
        cos_sza = np.maximum(0.0, np.cos(np.radians(sza)))
        # Clear-sky Ineichen/Kasten-Czeplak approximation modulated by BMKG total cloud cover (tcc %)
        ghi_clear = np.where(
            cos_sza > 0.02,
            1098.0 * cos_sza * np.exp(-0.057 / np.maximum(cos_sza, 0.05)),
            0.0,
        )
        cloud_frac = np.clip(df_1h["tcc"].values / 100.0, 0.0, 1.0)
        ghi = np.maximum(0.0, ghi_clear * (1.0 - 0.75 * np.power(cloud_frac, 3.4)))
        dhi = np.clip(ghi * (0.20 + 0.65 * cloud_frac), 0.0, ghi)
        dni = np.where(cos_sza > 0.08, np.clip((ghi - dhi) / np.maximum(cos_sza, 0.08), 0.0, 1100.0), 0.0)
        uv_b = np.clip((ghi / 28.0) * 0.11, 0.0, 5.0)

        df_out = pd.DataFrame(
            {
                "GHI": ghi,
                "DNI": dni,
                "DHI": dhi,
                "Ta": df_1h["Ta"].values,
                "RH": df_1h["RH"].values,
                "wind_speed": df_1h["wind_speed"].values,
                "UV_B": uv_b,
            },
            index=df_1h.index,
        )
        return sanitize_meteorological_df(df_out), str(chosen_adm4)

    def fetch_weather_data(
        self,
        lat: float,
        lon: float,
        start_date: str = "2023-01-01",
        end_date: str = "2023-12-31",
    ) -> Tuple[pd.DataFrame, Dict[str, Any]]:
        """
        Menarik data cuaca terintegrasi dari Open-Meteo ERA5 atau sintesis fisis offline.
        """
        df = None
        if not self.offline_mode:
            df = self.fetch_open_meteo_era5(lat, lon, start_date, end_date)

        if df is None:
            if not self.offline_mode:
                raise RuntimeError("Open-Meteo tidak mengembalikan data; tidak ada data sintetis yang digunakan.")
            df = self._simulate_tropical_weather(lat, lon, start_date, end_date)

        return df, self.summarize_weather_data(df)

    def _simulate_tropical_weather(
        self, lat: float, lon: float, start_date: str, end_date: str
    ) -> pd.DataFrame:
        """Sintesis fisis iklim kepulauan tropis Indonesia."""
        start_dt = datetime.strptime(start_date, "%Y-%m-%d")
        end_dt = datetime.strptime(end_date, "%Y-%m-%d")
        n_days = max(1, (end_dt - start_dt).days + 1)
        n_hours = n_days * 24

        seed = int(abs(lat * 1000) + abs(lon * 1000)) % 100000
        rng = np.random.RandomState(seed)

        timestamps = [start_dt + timedelta(hours=i) for i in range(n_hours)]
        day_of_year = np.array([t.timetuple().tm_yday for t in timestamps])
        hour = np.array([t.hour for t in timestamps])

        monsoon = 0.5 + 0.5 * np.sin(2 * np.pi * (day_of_year - 80) / 365.0)
        cloud = np.clip(
            0.50 * (1 - monsoon) + 0.35 * rng.beta(2, 2, n_hours), 0.05, 0.95
        )

        zenith = np.maximum(0.0, np.sin(np.pi * (hour - 6) / 12.0))
        zenith[hour < 6] = 0.0
        zenith[hour > 18] = 0.0

        ghi_max = 1080.0 * (1.0 - 0.03 * abs(lat))
        ghi = np.clip(
            ghi_max * zenith * (1.0 - 0.70 * cloud) + rng.normal(0, 10, n_hours),
            0.0,
            1250.0,
        )

        uv_b = np.clip((ghi / 28.0) * 0.11 + rng.normal(0, 0.02, n_hours), 0.0, 4.8)

        ta_base = 27.5 - 0.005 * max(0.0, abs(lat) * 20.0)
        ta = (
            ta_base
            + 4.8 * np.sin(np.pi * (hour - 8) / 12.0)
            + rng.normal(0, 0.7, n_hours)
        )

        rh = np.clip(
            84.0 - 24.0 * zenith + 12.0 * monsoon + rng.normal(0, 2.5, n_hours),
            35.0,
            99.0,
        )

        wind = np.clip(2.6 + 1.2 * zenith + rng.normal(0, 0.4, n_hours), 0.2, 12.0)
        dhi = np.clip(ghi * (0.25 + 0.55 * cloud), 0.0, ghi)
        dni = np.where(zenith > 0.08, np.clip((ghi - dhi) / np.maximum(zenith, 0.08), 0.0, 1100.0), 0.0)

        df = pd.DataFrame(
            {
                "timestamp": timestamps,
                "GHI": ghi,
                "DNI": dni,
                "DHI": dhi,
                "Ta": ta,
                "RH": rh,
                "wind_speed": wind,
                "UV_B": uv_b,
            }
        ).set_index("timestamp")
        return sanitize_meteorological_df(df)
