"""
SATRIA-PV: FastAPI Server Entrypoint
Site-Adaptive Tropical Resilient Intelligent Architecture for Photovoltaics
"""

import argparse
import sys
from pathlib import Path
from typing import Optional, List, Dict, Any, Literal
import numpy as np
import uvicorn
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

# Menambahkan direktori app ke Python path
CURRENT_DIR = Path(__file__).resolve().parent
if str(CURRENT_DIR) not in sys.path:
    sys.path.insert(0, str(CURRENT_DIR))

from api_fetcher import (
    WeatherAPIIngestor,
    INDONESIAN_REGIONS,
    resolve_region_name,
)
from physics_engine import enrich_physics_features, compute_energy_yield_prediction
from ml_engine import MLEngine, FEATURE_COLS
from xai_engine import XAIEngine
from policy_engine import PolicyEngine
from bmkg_locations import find_nearby_bmkg_locations

# Inisialisasi FastAPI
app = FastAPI(
    title="SATRIA-PV API",
    description="Sistem Pendukung Keputusan Berbasis AI untuk Rekayasa Material Sel Surya SHJ dan Hilirisasi Silika Nasional",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Shared In-Memory Engine Instances
ml_engine = MLEngine()
xai_engine = XAIEngine(FEATURE_COLS)
policy_engine = PolicyEngine()
weather_ingestor = WeatherAPIIngestor(offline_mode=False)


# Skema Request
class AnalyzeRequest(BaseModel):
    latitude: Optional[float] = Field(default=-10.1772, description="Latitude lokasi")
    longitude: Optional[float] = Field(default=123.6070, description="Longitude lokasi")
    region_name: Optional[str] = Field(default=None, description="Nama wilayah (opsional)")
    site_name: Optional[str] = Field(default=None, description="Nama stasiun/titik (opsional)")
    start_date: Optional[str] = Field(default="2023-01-01", description="Tanggal awal analisis")
    end_date: Optional[str] = Field(default="2023-12-31", description="Tanggal akhir analisis")
    offline_mode: Optional[bool] = Field(default=False, description="Paksa mode simulasi fisis offline")
    source: Literal["open-meteo", "nasa-power"] = "open-meteo"
    n_trials: Optional[int] = Field(default=5, description="Jumlah trial optimasi Optuna")


class DataRequest(BaseModel):
    latitude: float
    longitude: float
    source: Literal["open-meteo", "nasa-power", "bmkg"] = "open-meteo"
    temporal_resolution: Literal["hourly", "three-hourly", "daily", "weekly", "monthly", "yearly"] = "daily"
    start_date: str
    end_date: str
    parameters: List[str] = Field(default_factory=lambda: ["GHI", "Ta", "RH"])
    bmkg_adm4: Optional[str] = None


@app.get("/")
@app.get("/api")
def root():
    return {
        "system": "SATRIA-PV",
        "description": "AI-Driven Decision Support System for SHJ Solar Cells & Silica Downstreaming",
        "regulation": "Kepmen ESDM No. 296.K/MB.01/MEM/B/2023 & Prioritas Nasional RPJMN 2025-2029",
        "status": "online",
        "version": "1.0.0",
    }


@app.get("/sites")
@app.get("/api/sites")
def get_sites():
    """Mengembalikan daftar preset stasiun meteorologi dan potensi surya Indonesia."""
    return [
        {
            "name": name,
            "latitude": meta["latitude"],
            "longitude": meta["longitude"],
            "region_name": meta["region_name"],
            "silica_region": meta["silica_region"],
            "climate_profile": meta["climate_profile"],
        }
        for name, meta in INDONESIAN_REGIONS.items()
    ]


@app.get("/api/bmkg/locations")
def get_nearby_bmkg_locations(latitude: float, longitude: float):
    """Resolve nearby BMKG ADM4 villages and group them by kecamatan."""
    if not -90 <= latitude <= 90 or not -180 <= longitude <= 180:
        raise HTTPException(status_code=422, detail="Koordinat latitude/longitude tidak valid.")
    try:
        return find_nearby_bmkg_locations(latitude, longitude)
    except Exception as exc:
        raise HTTPException(
            status_code=502,
            detail=f"Daftar lokasi BMKG tidak dapat dimuat: {exc}",
        ) from exc


@app.post("/api/analyze")
@app.post("/analyze")
def run_analysis(req: AnalyzeRequest):
    """
    Eksekusi analisis terintegrasi end-to-end:
    1. Intersepsi data iklim spasial-temporal
    2. Ekstraksi fitur fisika Faiman & Arrhenius
    3. Pelatihan on-demand XGBoost/LightGBM dengan Optuna
    4. Preskripsi rekayasa material SHJ site-adaptive
    5. Transparansi XAI (SHAP & LIME)
    6. Rekomendasi hilirisasi silika regional
    """
    lat = req.latitude if req.latitude is not None else -10.1772
    lon = req.longitude if req.longitude is not None else 123.6070
    region_label = resolve_region_name(lat, lon, req.region_name or req.site_name)

    # 1. Fetch data cuaca spasial-temporal
    ingestor = WeatherAPIIngestor(offline_mode=req.offline_mode)
    if req.source == "nasa-power" and not req.offline_mode:
        df_raw = ingestor.fetch_nasa_power_series(lat, lon, req.start_date, req.end_date)
        if df_raw is None:
            raise HTTPException(status_code=502, detail="NASA POWER tidak mengembalikan data untuk rentang dan koordinat ini.")
        spatial_summary = ingestor.summarize_weather_data(df_raw)
    else:
        try:
            df_raw, spatial_summary = ingestor.fetch_weather_data(
                lat, lon, req.start_date, req.end_date
            )
        except Exception as exc:
            raise HTTPException(status_code=502, detail=f"Sumber cuaca tidak tersedia: {exc}") from exc

    # 2. Enrich physics features
    df_engineered = enrich_physics_features(df_raw)

    # Sinkronisasi ringkasan modul spasial dengan perhitungan Tm_Faiman fisis aktual
    spatial_summary["avg_module_temp"] = float(np.round(df_engineered["Tm_Faiman"].mean(), 1))
    spatial_summary["avg_module_temp_c"] = spatial_summary["avg_module_temp"]
    spatial_summary["avg_ambient_temp_c"] = float(np.round(df_engineered["Ta"].mean(), 1))
    spatial_summary["avg_uvb_radiation_wm2"] = spatial_summary["avg_uvb_radiation"]
    spatial_summary["avg_humidity_percent"] = spatial_summary["avg_humidity"]

    # 3. On-demand ML training & Preskripsi Material
    trials = max(3, min(20, req.n_trials or 5))
    training_metrics, prescriptive_recipe = ml_engine.train_on_demand(
        df_engineered, n_trials=trials
    )

    # 4. Proyeksi Energi Listrik (Energy Yield Prediction) berbasis Faiman & koreksi termal SHJ
    mean_unmitigated_plr = float(np.mean(df_engineered["Target_PLR"]))
    energy_yield = compute_energy_yield_prediction(
        df_engineered, prescriptive_recipe, unmitigated_plr=mean_unmitigated_plr
    )

    # 5. Explainable AI (SHAP & LIME)
    xai_explanation = xai_engine.explain(
        ml_engine.model, ml_engine.scaler, df_engineered
    )

    # 6. Dynamic Policy Recommendation
    policy_recommendation = policy_engine.generate_recommendation(
        lat=lat,
        lon=lon,
        region_name=region_label,
        avg_uvb=spatial_summary["avg_uvb_radiation"],
        avg_tm=spatial_summary["avg_module_temp"],
        prescribed_zno_nm=prescriptive_recipe["zno_buffer_thickness_nm"],
    )

    # Sinkronisasi narasi kebijakan strategis dengan estimasi produksi kWh/m2
    if "Dengan proyeksi produksi" not in policy_recommendation.get("strategic_action", ""):
        period_days = energy_yield.get("period_days", 365)
        yield_val = energy_yield.get("total_energy_yield_kwh_m2", energy_yield["annual_energy_yield_kwh_m2"])
        policy_recommendation["strategic_action"] = (
            f"Dengan proyeksi produksi {yield_val} kWh/m² ({period_days} hari) dan proteksi UVID, "
            f"alokasi modul SHJ terpreskripsi di {region_label} mampu menghemat potensi kerugian energi termal "
            f"hingga {energy_yield['thermal_derating_loss_percent']}% dibanding modul konvensional. "
            + policy_recommendation["strategic_action"]
        )

    # Keep daily NASA POWER points intact; thin hourly Open-Meteo output for rendering.
    sample_stride = 12 if req.source == "open-meteo" else 1
    df_sampled = df_engineered.iloc[::sample_stride].copy()
    chart_data = [
        {
            "timestamp": ts.strftime("%Y-%m-%d %H:%M"),
            "GHI": round(float(row["GHI"]), 1),
            "Ta": round(float(row["Ta"]), 1),
            "Tm_Faiman": round(float(row["Tm_Faiman"]), 1),
            "UV_B": round(float(row["UV_B"]), 2),
            "RH": round(float(row["RH"]), 1),
            "Degradation_Rate_k": round(float(row["Degradation_Rate_k"]), 6),
            "Actual_PLR": (
                round(float(row["Target_PLR"]), 6)
                if ts in df_engineered.index[ int(len(df_engineered) * 0.70): ]
                else None
            ),
        }
        for ts, row in df_sampled.iterrows()
    ]
    validation_start = int(len(df_engineered) * 0.70)
    validation_predictions = getattr(ml_engine, "validation_predicted", [])
    for chart_point, (_, row) in zip(
        [point for point in chart_data if point["Actual_PLR"] is not None],
        df_engineered.iloc[validation_start::sample_stride].iterrows(),
    ):
        prediction_index = df_engineered.index.get_loc(row.name) - validation_start
        if 0 <= prediction_index < len(validation_predictions):
            chart_point["Predicted_PLR"] = round(float(validation_predictions[prediction_index]), 6)
            chart_point["Residual_Error"] = round(
                float(chart_point["Actual_PLR"] - chart_point["Predicted_PLR"]), 6
            )

    # Respons JSON terstruktur sesuai Section 2 plan.md
    return {
        "location_info": {
            "latitude": round(lat, 4),
            "longitude": round(lon, 4),
            "region_name": region_label,
        },
        "spatial_temporal_summary": spatial_summary,
        "training_metrics": training_metrics,
        "prescriptive_material_recipe": prescriptive_recipe,
        "energy_yield_prediction": energy_yield,
        "xai_explanation": xai_explanation,
        "dynamic_policy_recommendation": policy_recommendation,
        # Field pendukung visualisasi grafik spasial-temporal
        "chart_data": chart_data,
    }


@app.post("/api/data")
def get_location_data(req: DataRequest):
    """Fetch and aggregate selected source data at the requested coordinate."""
    import pandas as pd
    import requests

    if req.source == "bmkg":
        if req.temporal_resolution != "three-hourly":
            raise HTTPException(status_code=422, detail="BMKG menyediakan prakiraan per 3 jam untuk 3 hari ke depan.")
        if not req.bmkg_adm4:
            raise HTTPException(status_code=422, detail="BMKG memerlukan kode desa/kelurahan (ADM4); koordinat saja belum cukup untuk memilih wilayah prakiraan.")
        if not req.parameters:
            raise HTTPException(status_code=422, detail="Pilih setidaknya satu parameter cuaca BMKG.")
        payload = weather_ingestor.fetch_bmkg_weather(req.bmkg_adm4)
        if not payload:
            raise HTTPException(status_code=502, detail="Prakiraan BMKG tidak tersedia untuk kode ADM4 tersebut.")
        rows = []
        for group in payload.get("records", []):
            for period in group.get("cuaca", []):
                for item in (period if isinstance(period, list) else [period]):
                    values = {
                        "Ta": item.get("t"),
                        "RH": item.get("hu"),
                        "wind_speed": item.get("ws"),
                        "condition": item.get("weather_desc"),
                    }
                    rows.append({"timestamp": item.get("local_datetime"), **{key: value for key, value in values.items() if key in req.parameters and value is not None}})
        return {"source": "BMKG Data Terbuka", "temporal_resolution": "3-jam (prakiraan 3 hari)", "rows": rows, "note": "BMKG menyediakan prakiraan cuaca per 3 jam hingga 3 hari ke depan; bukan data historis atau radiasi surya."}

    if req.temporal_resolution == "three-hourly":
        raise HTTPException(status_code=422, detail="Resolusi 3-jam hanya tersedia pada BMKG.")

    start = req.start_date
    end = req.end_date
    if req.source == "nasa-power":
        temporal = "hourly" if req.temporal_resolution == "hourly" else "monthly" if req.temporal_resolution in ("monthly", "yearly") else "daily"
        nasa_start = start.replace("-", "")
        nasa_end = end.replace("-", "")
        if req.temporal_resolution == "monthly":
            # NASA's monthly endpoint accepts years (YYYY), then returns each month in those years.
            nasa_start, nasa_end = start[:4], end[:4]
        elif req.temporal_resolution == "yearly":
            nasa_start, nasa_end = start[:4], end[:4]
        nasa_params = {
            "GHI": "ALLSKY_SFC_SW_DWN", "UV_B": "ALLSKY_SFC_UV_INDEX",
            "Ta": "T2M", "RH": "RH2M", "wind_speed": "WS10M",
        }
        selected = [key for key in req.parameters if key in nasa_params]
        if not selected:
            raise HTTPException(status_code=422, detail="Pilih setidaknya satu parameter yang tersedia di NASA POWER.")
        try:
            response = requests.get(
                f"https://power.larc.nasa.gov/api/temporal/{temporal}/point",
                params={"parameters": ",".join(nasa_params[key] for key in selected), "community": "RE", "longitude": req.longitude, "latitude": req.latitude, "start": nasa_start, "end": nasa_end, "format": "JSON", "time-standard": "UTC"},
                timeout=25,
            )
            response.raise_for_status()
            source_data = response.json().get("properties", {}).get("parameter", {})
        except requests.HTTPError as exc:
            detail = "NASA POWER menolak permintaan."
            try:
                messages = exc.response.json().get("messages", []) if exc.response is not None else []
                if messages:
                    detail = "; ".join(str(message) for message in messages)
            except (ValueError, AttributeError):
                pass
            raise HTTPException(status_code=502, detail=f"NASA POWER: {detail}") from exc
        except Exception as exc:
            raise HTTPException(status_code=502, detail=f"NASA POWER gagal mengambil data: {exc}") from exc
        stamps = sorted({stamp for series in source_data.values() for stamp in series})
        rows = []
        reverse = {value: key for key, value in nasa_params.items()}
        for stamp in stamps:
            if temporal == "monthly":
                requested_start = start[:7].replace("-", "")
                requested_end = end[:7].replace("-", "")
                if not (len(stamp) == 6 and stamp.isdigit() and "01" <= stamp[4:6] <= "12" and requested_start <= stamp <= requested_end):
                    continue
            elif req.temporal_resolution == "yearly" and len(stamp) == 6 and stamp[4:6] == "13":
                continue
            if len(stamp) == 10 and stamp.isdigit():
                display_stamp = f"{stamp[:4]}-{stamp[4:6]}-{stamp[6:8]} {stamp[8:10]}:00"
            elif len(stamp) == 8 and stamp.isdigit():
                display_stamp = f"{stamp[:4]}-{stamp[4:6]}-{stamp[6:8]}"
            elif len(stamp) == 6 and stamp.isdigit():
                display_stamp = f"{stamp[:4]}-{stamp[4:6]}"
            else:
                display_stamp = stamp
            row: Dict[str, Any] = {"timestamp": display_stamp}
            for parameter, series in source_data.items():
                value = series.get(stamp)
                if value is not None and value != -999:
                    key = reverse[parameter]
                    row[key] = round(float(value) * (1000 / 24), 2) if key == "GHI" and temporal != "hourly" else float(value)
            if len(row) > 1:
                rows.append(row)
        if req.temporal_resolution == "weekly":
            frame = pd.DataFrame(rows)
            frame["timestamp"] = pd.to_datetime(frame["timestamp"])
            frame = frame.set_index("timestamp").resample("W").mean(numeric_only=True).dropna(how="all")
            rows = [{"timestamp": stamp.strftime("%Y-%m-%d"), **{key: round(float(value), 3) for key, value in row.items() if pd.notna(value)}} for stamp, row in frame.iterrows()]
        if req.temporal_resolution == "yearly" and temporal == "monthly":
            grouped: Dict[str, Dict[str, Any]] = {}
            for row in rows:
                year = str(row["timestamp"])[:4]
                grouped.setdefault(year, {"timestamp": year, "_counts": 0})
                grouped[year]["_counts"] += 1
                for key, value in row.items():
                    if key != "timestamp" and isinstance(value, (int, float)):
                        grouped[year][key] = grouped[year].get(key, 0) + value
            annual_rows = []
            for row in grouped.values():
                count = row.pop("_counts")
                annual_rows.append({key: value if key == "timestamp" else round(value / count, 3) for key, value in row.items()})
            rows = annual_rows
        result = {"source": "NASA POWER", "temporal_resolution": req.temporal_resolution, "rows": rows}
        if req.temporal_resolution == "monthly" and (not rows or rows[-1]["timestamp"] < end[:7]):
            last_valid_month = rows[-1]["timestamp"] if rows else None
            result["note"] = (
                f"Data bulanan valid untuk parameter terpilih tersedia sampai {last_valid_month}; "
                "bulan sesudahnya belum memiliki nilai valid dari NASA POWER."
                if last_valid_month
                else "NASA POWER belum memiliki data bulanan valid untuk parameter dan rentang yang dipilih."
            )
        return result

    daily = req.temporal_resolution != "hourly"
    variables = {
        "GHI": "shortwave_radiation", "Ta": "temperature_2m",
        "RH": "relative_humidity_2m", "wind_speed": "wind_speed_10m",
        "UV_B": "uv_index",
    }
    selected = [key for key in req.parameters if key in variables]
    if not selected:
        raise HTTPException(status_code=422, detail="Pilih setidaknya satu parameter yang tersedia di Open-Meteo.")
    endpoint = "https://archive-api.open-meteo.com/v1/archive"
    params: Dict[str, Any] = {"latitude": req.latitude, "longitude": req.longitude, "start_date": start, "end_date": end, "timezone": "Asia/Jakarta"}
    api_variables = {
        key: ({
            "GHI": "shortwave_radiation_sum",
            "Ta": "temperature_2m_mean",
            "RH": "relative_humidity_2m_mean",
            "wind_speed": "wind_speed_10m_mean",
            "UV_B": "uv_index_max",
        }[key] if daily else variables[key])
        for key in selected
    }
    params["daily" if daily else "hourly"] = ",".join(api_variables.values())
    try:
        response = requests.get(endpoint, params=params, timeout=30)
        response.raise_for_status()
        series = response.json().get("daily" if daily else "hourly", {})
    except Exception as exc:
        raise HTTPException(status_code=502, detail=f"Open-Meteo gagal mengambil data: {exc}") from exc
    time_values = series.get("time", [])
    rows = []
    reverse = {value: key for key, value in api_variables.items()}
    for index, stamp in enumerate(time_values):
        row = {"timestamp": stamp}
        for api_key, values in series.items():
            if api_key != "time" and api_key in reverse and values[index] is not None:
                key = reverse[api_key]
                value = values[index]
                row[key] = round(value * (1000 / 86.4), 2) if daily and key == "GHI" else value
        rows.append(row)
    if req.temporal_resolution in ("weekly", "monthly", "yearly"):
        frame = pd.DataFrame(rows)
        frame["timestamp"] = pd.to_datetime(frame["timestamp"])
        frame = frame.set_index("timestamp")
        rule = {"weekly": "W", "monthly": "MS", "yearly": "YS"}[req.temporal_resolution]
        frame = frame.resample(rule).mean(numeric_only=True).dropna(how="all")
        rows = [{"timestamp": stamp.strftime("%Y-%m-%d"), **{key: round(float(value), 3) for key, value in row.items() if pd.notna(value)}} for stamp, row in frame.iterrows()]
    return {"source": "Open-Meteo Archive", "temporal_resolution": req.temporal_resolution, "rows": rows}


def cli():
    parser = argparse.ArgumentParser(description="SATRIA-PV Unified Server & CLI")
    parser.add_argument("--server", action="store_true", help="Jalankan FastAPI Server")
    parser.add_argument("--port", type=int, default=8000, help="Port server (default: 8000)")
    parser.add_argument("--lat", type=float, default=-10.1772, help="Latitude")
    parser.add_argument("--lon", type=float, default=123.6070, help="Longitude")
    parser.add_argument("--region", type=str, default="Kupang, NTT", help="Nama wilayah")
    args = parser.parse_args()

    if args.server:
        print(f"[SATRIA-PV] Memulai FastAPI Server pada port {args.port}...")
        uvicorn.run("main:app", host="0.0.0.0", port=args.port, reload=False)
    else:
        req = AnalyzeRequest(latitude=args.lat, longitude=args.lon, region_name=args.region)
        res = run_analysis(req)
        print("\n=======================================================")
        print("          SATRIA-PV PRESCRIPTIVE RESULT                ")
        print("=======================================================")
        print(f"Lokasi:         {res['location_info']['region_name']}")
        print(f"Koordinat:      {res['location_info']['latitude']}, {res['location_info']['longitude']}")
        print(f"Avg UV-B:       {res['spatial_temporal_summary']['avg_uvb_radiation']} kJ/m²")
        print(f"Avg Tm:         {res['spatial_temporal_summary']['avg_module_temp']} °C")
        print(f"R² Model:       {res['training_metrics']['r2_score']}")
        print(f"TCO Stack:      {res['prescriptive_material_recipe']['tco_structure']}")
        print(f"Ketebalan TCO:  {res['prescriptive_material_recipe']['total_tco_thickness_nm']} nm")
        print(f"ZnO Buffer:     {res['prescriptive_material_recipe']['zno_buffer_thickness_nm']} nm")
        print(f"Boron Doping:   {res['prescriptive_material_recipe']['p_emitter_boron_doping_percent']}%")
        print(f"Indium Saving:  {res['prescriptive_material_recipe']['indium_saving_percent']}%")
        print(f"Target PCE:     {res['prescriptive_material_recipe']['target_pce_percent']}%")
        print(f"Annual Yield:   {res['energy_yield_prediction']['annual_energy_yield_kwh_m2']} kWh/m²")
        print(f"Baseline Yield: {res['energy_yield_prediction']['baseline_unadapted_yield_kwh_m2']} kWh/m²")
        print(f"Saved Energy:   +{res['energy_yield_prediction']['saved_energy_via_prescription_kwh_m2']} kWh/m²")
        print(f"PR Score:       {res['energy_yield_prediction']['performance_ratio_pr_percent']}%")
        print(f"Thermal Loss:   {res['energy_yield_prediction']['thermal_derating_loss_percent']}%")
        print(f"Sumber Silika:  {res['dynamic_policy_recommendation']['silica_supply_source']}")
        print(f"Nilai Tambah:   {res['dynamic_policy_recommendation']['economic_value_added_multiplier']}")
        print("=======================================================\n")


if __name__ == "__main__":
    if len(sys.argv) > 1:
        cli()
    else:
        # Default test run
        cli()
