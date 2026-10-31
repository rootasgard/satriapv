"""
SATRIA-PV: API Fetcher Module
Intersepsi REST API NASA POWER, Open-Meteo ERA5, dan BMKG Open Data.
"""

from datetime import datetime, timedelta
from typing import Dict, Any, Tuple, Optional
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
        "bmkg_adm4": "53.71.01.1001", # Oebobo / Kota Kupang
    },
    "Bandung": {
        "latitude": -6.9175,
        "longitude": 107.6191,
        "region_name": "Bandung, Jawa Barat",
        "silica_region": "Cadangan Silika Jawa (Tuban & Rembang)",
        "climate_profile": "Dataran Tinggi Tropis Basah (Cfb/Af)",
        "bmkg_adm4": "32.73.01.1001", # Coblong / Kota Bandung
    },
    "Jakarta": {
        "latitude": -6.2088,
        "longitude": 106.8456,
        "region_name": "DKI Jakarta",
        "silica_region": "Hub Hilirisasi Manufaktur Nasional",
        "climate_profile": "Pesisir Monsun Tropis (Am) dengan Polusi Urban",
        "bmkg_adm4": "31.71.03.1001", # Kemayoran / Jakarta Pusat
    },
    "Surabaya": {
        "latitude": -7.2575,
        "longitude": 112.7521,
        "region_name": "Surabaya, Jawa Timur",
        "silica_region": "Cadangan Silika Jawa (Tuban 175,9 Juta Ton)",
        "climate_profile": "Pesisir Monsun Tropis Kering",
        "bmkg_adm4": "35.78.01.1001", # Tegalsari / Kota Surabaya
    },
    "Pontianak": {
        "latitude": -0.0263,
        "longitude": 109.3425,
        "region_name": "Pontianak, Kalimantan Barat",
        "silica_region": "Cadangan Silika Pasir Kuarsa Kalimantan Barat",
        "climate_profile": "Khatulistiwa Tropis Super Lembap (Af)",
        "bmkg_adm4": "61.71.01.1001", # Pontianak Kota
    },
    "Balikpapan": {
        "latitude": -1.2379,
        "longitude": 116.8289,
        "region_name": "Balikpapan, Kalimantan Timur",
        "silica_region": "Koridor Pasir Kuarsa Kutai & Penyangga IKN",
        "climate_profile": "Hutan Hujan Tropis Pesisir",
        "bmkg_adm4": "64.71.01.1001", # Balikpapan Selatan
    },
    "Medan": {
        "latitude": 3.5952,
        "longitude": 98.6722,
        "region_name": "Medan, Sumatera Utara",
        "silica_region": "Cadangan Silika Tapanuli / Sumatera Bagian Utara",
        "climate_profile": "Tropis Basah Khatulistiwa",
        "bmkg_adm4": "12.71.01.1001", # Medan Kota
    },
}


def resolve_region_name(lat: float, lon: float, user_name: str | None = None) -> str:
    """Mendeteksi nama wilayah terdekat berdasarkan koordinat latitude dan longitude."""
    if user_name and user_name.strip() and user_name != "Custom":
        return user_name

    closest_name = "Wilayah Maritim Tropis Indonesia"
    min_dist = float("inf")
    for name, data in INDONESIAN_REGIONS.items():
        dist = ((data["latitude"] - lat) ** 2 + (data["longitude"] - lon) ** 2) ** 0.5
        if dist < min_dist:
            min_dist = dist
            closest_name = data["region_name"]

    if min_dist > 4.5:
        return f"Koordinat Tropis ({lat:.2f}°, {lon:.2f}°)"
    return closest_name


class WeatherAPIIngestor:
    """
    Fetcher data meteorologi multi-sumber:
    1. Open-Meteo ERA5 Reanalysis API (https://archive-api.open-meteo.com/v1/era5)
    2. NASA POWER API (https://power.larc.nasa.gov/api/pages/)
    3. BMKG Open Data Weather API (https://data.bmkg.go.id/prakiraan-cuaca/)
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
        """
        Intersepsi REST API Open-Meteo ERA5 Reanalysis.
        URL Referensi: https://archive-api.open-meteo.com/v1/era5
        """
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
                ghi = np.maximum(0.0, np.array(data.get("shortwave_radiation", [])))
                ta = np.array(data.get("temperature_2m", []))
                rh = np.clip(np.array(data.get("relative_humidity_2m", [])), 20.0, 100.0)
                wind = np.maximum(0.1, np.array(data.get("wind_speed_10m", [])))
                # Estimasi UV-B (W/m2) dari rasio spektral iradiansi surya global
                uv_b = np.clip((ghi / 28.0) * 0.11, 0.0, 5.0)

                df = pd.DataFrame(
                    {
                        "timestamp": times,
                        "GHI": ghi,
                        "Ta": ta,
                        "RH": rh,
                        "wind_speed": wind,
                        "UV_B": uv_b,
                    }
                ).set_index("timestamp")
                return df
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
        """
        Intersepsi NASA POWER API (Prediction of Worldwide Energy Resources).
        URL Portal: https://power.larc.nasa.gov/api/pages/
        Endpoint: https://power.larc.nasa.gov/api/temporal/daily/point
        """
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
            return frame.replace([-999, -999.0], np.nan).dropna()
        except Exception:
            return None

    @staticmethod
    def summarize_weather_data(df: pd.DataFrame) -> Dict[str, float]:
        """Summarize measured or reanalysis rows without a location preset."""
        ghi_mean = float(df["GHI"].mean())
        ta_mean = float(df["Ta"].mean())

        # Hitung temperatur modul berbasis model fisis Faiman (U0=25.0, U1=6.84)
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
        """
        Intersepsi BMKG Open Data Prakiraan Cuaca Terbuka.
        URL Portal: https://data.bmkg.go.id/prakiraan-cuaca/
        Endpoint API: https://api.bmkg.go.id/publik/prakiraan-cuaca?adm4={kode_wilayah}
        """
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

    def fetch_weather_data(
        self,
        lat: float,
        lon: float,
        start_date: str = "2023-01-01",
        end_date: str = "2023-12-31",
    ) -> Tuple[pd.DataFrame, Dict[str, Any]]:
        """
        Menarik data cuaca terintegrasi dari Open-Meteo ERA5, NASA POWER, dan BMKG.
        Jika offline atau terdapat kendala jaringan, menggunakan sintesis fisis tropis terkalibrasi.
        """
        df = None
        if not self.offline_mode:
            # 1. Coba penarikan via Open-Meteo ERA5
            df = self.fetch_open_meteo_era5(lat, lon, start_date, end_date)

        # 2. Fallback ke sintesis fisis presisi tinggi jika offline
        if df is None:
            if not self.offline_mode:
                raise RuntimeError("Open-Meteo tidak mengembalikan data; tidak ada data sintetis yang digunakan.")
            df = self._simulate_tropical_weather(lat, lon, start_date, end_date)

        # Ringkasan spasial-temporal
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

        # Efek monsun tropis barat vs timur
        monsoon = 0.5 + 0.5 * np.sin(2 * np.pi * (day_of_year - 80) / 365.0)
        cloud = np.clip(
            0.50 * (1 - monsoon) + 0.35 * rng.beta(2, 2, n_hours), 0.05, 0.95
        )

        # Elevasi surya harian
        zenith = np.maximum(0.0, np.sin(np.pi * (hour - 6) / 12.0))
        zenith[hour < 6] = 0.0
        zenith[hour > 18] = 0.0

        # Global Horizontal Irradiance (GHI)
        ghi_max = 1080.0 * (1.0 - 0.03 * abs(lat))
        ghi = np.clip(
            ghi_max * zenith * (1.0 - 0.70 * cloud) + rng.normal(0, 10, n_hours),
            0.0,
            1250.0,
        )

        # Radiasi UV-B (W/m2)
        uv_b = np.clip((ghi / 28.0) * 0.11 + rng.normal(0, 0.02, n_hours), 0.0, 4.8)

        # Temperatur ambien Ta (°C)
        ta_base = 27.5 - 0.005 * max(0.0, abs(lat) * 20.0)
        ta = (
            ta_base
            + 4.8 * np.sin(np.pi * (hour - 8) / 12.0)
            + rng.normal(0, 0.7, n_hours)
        )

        # Kelembapan relatif RH (%)
        rh = np.clip(
            84.0 - 24.0 * zenith + 12.0 * monsoon + rng.normal(0, 2.5, n_hours),
            35.0,
            99.0,
        )

        # Kecepatan angin v (m/s)
        wind = np.clip(2.6 + 1.2 * zenith + rng.normal(0, 0.4, n_hours), 0.2, 12.0)

        df = pd.DataFrame(
            {
                "timestamp": timestamps,
                "GHI": ghi,
                "Ta": ta,
                "RH": rh,
                "wind_speed": wind,
                "UV_B": uv_b,
            }
        ).set_index("timestamp")

        return df
