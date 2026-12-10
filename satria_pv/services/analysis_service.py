"""
SATRIA-PV: Shared Analysis & Telemetry Orchestration Service
Digunakan bersama oleh Streamlit Web UI, FastAPI REST API, dan CLI.
"""

from datetime import datetime, timezone
import time
from typing import Any, Dict, List, Literal, Optional
import uuid
import numpy as np
import pandas as pd
import requests

from satria_pv.services.api_fetcher import (
    INDONESIAN_REGIONS,
    WeatherAPIIngestor,
    resolve_region_name,
)
from satria_pv.services.bmkg_locations import find_nearby_bmkg_locations
from satria_pv.services.ml_engine import FEATURE_COLS, MLEngine
from satria_pv.services.physics_engine import (
    FREQ_FACTOR_A,
    PhysicsParams,
    compute_arrhenius_curve_data,
    compute_energy_yield_prediction,
    compute_power_decay_projection,
    enrich_physics_features,
    fit_faiman_linear_diagnostics,
)
from satria_pv.services.policy_engine import PolicyEngine
from satria_pv.services.xai_engine import XAIEngine


class ServiceValidationError(ValueError):
    """Error validasi parameter input pengguna."""


class UpstreamSourceError(RuntimeError):
    """Error saat mengambil data dari sumber eksternal (Open-Meteo, NASA POWER, BMKG)."""


_xai_engine = XAIEngine(FEATURE_COLS)
_policy_engine = PolicyEngine()
_weather_ingestor = WeatherAPIIngestor(offline_mode=False)


def get_system_info() -> Dict[str, Any]:
    """Metadata status sistem SATRIA-PV."""
    return {
        "system": "SATRIA-PV",
        "description": "AI-Driven Decision Support System for SHJ Solar Cells & Silica Downstreaming",
        "regulation": "Kepmen ESDM No. 296.K/MB.01/MEM/B/2023 & Prioritas Nasional RPJMN 2025-2029",
        "status": "online",
        "version": "2.1.0",
        "architecture": "Unified Full-Python (Streamlit + FastAPI + CLI)",
    }


def get_preset_sites() -> List[Dict[str, Any]]:
    """Mengembalikan daftar preset stasiun meteorologi dan sentra silika Indonesia."""
    return [
        {
            "name": name,
            "latitude": meta["latitude"],
            "longitude": meta["longitude"],
            "region_name": meta["region_name"],
            "silica_region": meta["silica_region"],
            "climate_profile": meta["climate_profile"],
            "bmkg_adm4": meta.get("bmkg_adm4"),
        }
        for name, meta in INDONESIAN_REGIONS.items()
    ]


def get_bmkg_locations(latitude: float, longitude: float) -> Dict[str, Any]:
    """Resolve nearby BMKG ADM4 villages and group them by kecamatan."""
    if not -90 <= latitude <= 90 or not -180 <= longitude <= 180:
        raise ServiceValidationError("Koordinat latitude/longitude tidak valid.")
    try:
        return find_nearby_bmkg_locations(latitude, longitude)
    except Exception as exc:
        raise UpstreamSourceError(f"Daftar lokasi BMKG tidak dapat dimuat: {exc}") from exc


def _compute_bmkg_calibration(
    df_engineered: pd.DataFrame, bmkg_rows: Optional[List[Dict[str, Any]]]
) -> tuple[Optional[float], Optional[str]]:
    """
    Hitung offset kalibrasi site-adaptation berbasis selisih temperatur BMKG lokal bila tersedia.
    """
    if not bmkg_rows:
        return None, None
    bmkg_ta = [float(r["Ta"]) for r in bmkg_rows if isinstance(r.get("Ta"), (int, float))]
    if not bmkg_ta:
        return None, None
    mean_bmkg_ta = float(np.mean(bmkg_ta))
    mean_model_ta = float(df_engineered["Ta"].mean())
    delta_ta = mean_bmkg_ta - mean_model_ta
    # Sensitivitas PLR terhadap deviasi temperatur lokal (~0.008 %/yr per °C)
    offset = float(np.clip(delta_ta * 0.008, -0.15, 0.15))
    note = f"Site-Adaptation BMKG In-Situ (ΔTa = {delta_ta:+.2f} °C, {len(bmkg_ta)} sampel)"
    return offset, note


def execute_full_analysis(
    latitude: Optional[float] = -10.1772,
    longitude: Optional[float] = 123.6070,
    region_name: Optional[str] = None,
    site_name: Optional[str] = None,
    start_date: str = "2023-01-01",
    end_date: str = "2023-12-31",
    offline_mode: bool = False,
    source: Literal["open-meteo", "nasa-power", "bmkg"] = "open-meteo",
    n_trials: int = 5,
    physics_params: Optional[Dict[str, Any]] = None,
    bmkg_rows: Optional[List[Dict[str, Any]]] = None,
    bmkg_adm4: Optional[str] = None,
) -> Dict[str, Any]:
    """
    Eksekusi analisis terintegrasi end-to-end secara dinamis setiap kali dipanggil:
    1. Instansiasi MLEngine baru (tanpa cache model statis).
    2. Dukungan sumber Open-Meteo ERA5, NASA POWER, dan BMKG Data Terbuka.
    3. Kalibrasi Stage-2 in-situ BMKG + evaluasi holdout 30% bebas data leakage.
    """
    t_start = time.perf_counter()
    lat = latitude if latitude is not None else -10.1772
    lon = longitude if longitude is not None else 123.6070
    region_label = resolve_region_name(lat, lon, region_name or site_name)

    pp = physics_params or {}
    default_cal_src = (
        "Simulasi Parameter Literatur (Sintesis Iklim Offline)"
        if offline_mode
        else f"Simulasi Parameter Literatur (API {source.upper()})"
    )
    phys_cfg = PhysicsParams(
        faiman_u0=float(pp.get("faiman_u0", 25.0)),
        faiman_u1=float(pp.get("faiman_u1", 6.84)),
        activation_energy_ev=float(pp.get("activation_energy_ev", 0.45)),
        freq_factor_a=float(pp.get("freq_factor_a", FREQ_FACTOR_A)),
        uv_exponent_p=float(pp.get("uv_exponent_p", 1.0)),
        rh_exponent_q=float(pp.get("rh_exponent_q", 0.5)),
        calibration_source=str(pp.get("calibration_source", default_cal_src)),
    )

    ingestor = WeatherAPIIngestor(offline_mode=offline_mode)
    resolved_adm4 = bmkg_adm4
    if source == "bmkg" and not offline_mode:
        bmkg_res = ingestor.fetch_bmkg_series(lat, lon, adm4_code=bmkg_adm4)
        if bmkg_res is None:
            raise UpstreamSourceError(
                "BMKG Data Terbuka tidak mengembalikan data prakiraan yang cukup untuk koordinat/ADM4 ini."
            )
        df_raw, resolved_adm4 = bmkg_res
        spatial_summary = ingestor.summarize_weather_data(df_raw)
    elif source == "nasa-power" and not offline_mode:
        df_raw = ingestor.fetch_nasa_power_series(lat, lon, start_date, end_date)
        if df_raw is None:
            raise UpstreamSourceError(
                "NASA POWER tidak mengembalikan data untuk rentang dan koordinat ini."
            )
        spatial_summary = ingestor.summarize_weather_data(df_raw)
    else:
        try:
            df_raw, spatial_summary = ingestor.fetch_weather_data(
                lat, lon, start_date, end_date
            )
        except Exception as exc:
            raise UpstreamSourceError(f"Sumber cuaca tidak tersedia: {exc}") from exc

    df_engineered = enrich_physics_features(
        df_raw, latitude=lat, longitude=lon, params=phys_cfg
    )

    faiman_linear_diagnostics = fit_faiman_linear_diagnostics(
        df_engineered["Ta"],
        df_engineered["GHI"],
        df_engineered["wind_speed"],
        df_engineered["Tm_Faiman"],
        u0=phys_cfg.faiman_u0,
        u1=phys_cfg.faiman_u1,
    )

    day_mask = df_engineered["is_daytime"]
    daytime_df = df_engineered[day_mask] if bool(day_mask.any()) else df_engineered
    daytime_k_series = daytime_df.loc[daytime_df["UV_B"] > 0, "Degradation_Rate_k"]
    daytime_avg_k = (
        float(f"{float(daytime_k_series.mean()):.6g}")
        if not daytime_k_series.empty
        else float(f"{float(daytime_df['Degradation_Rate_k'].mean()):.6g}")
    )
    daytime_isolation_summary = {
        "total_rows": int(len(df_engineered)),
        "daytime_rows": int(day_mask.sum()),
        "nighttime_isolated_rows": int((~day_mask).sum()),
        "daytime_avg_ghi": round(float(daytime_df["GHI"].mean()), 1),
        "daytime_avg_uvb": round(float(daytime_df["UV_B"].mean()), 3),
        "daytime_avg_tm_c": round(float(daytime_df["Tm_Faiman"].mean()), 1),
        "daytime_avg_rh_pct": round(float(daytime_df["RH"].mean()), 1),
        "daytime_avg_k": daytime_avg_k,
    }
    arrhenius_curve = compute_arrhenius_curve_data(
        params=phys_cfg,
        mean_uvb=float(daytime_df["UV_B"].mean()),
        mean_rh=float(daytime_df["RH"].mean()),
    )

    spatial_summary["avg_module_temp"] = float(np.round(df_engineered["Tm_Faiman"].mean(), 1))
    spatial_summary["avg_module_temp_c"] = spatial_summary["avg_module_temp"]
    spatial_summary["avg_ambient_temp_c"] = float(np.round(df_engineered["Ta"].mean(), 1))
    spatial_summary["avg_uvb_radiation_wm2"] = spatial_summary["avg_uvb_radiation"]
    spatial_summary["avg_humidity_percent"] = spatial_summary["avg_humidity"]

    # Auto-fetch BMKG calibration reference when online and not already supplied
    effective_bmkg_rows = bmkg_rows
    if not effective_bmkg_rows and not offline_mode and source != "bmkg":
        try:
            bmkg_auto = ingestor.fetch_bmkg_series(lat, lon, adm4_code=bmkg_adm4)
            if bmkg_auto is not None:
                bmkg_df_auto, resolved_adm4 = bmkg_auto
                effective_bmkg_rows = [{"Ta": float(v)} for v in bmkg_df_auto["Ta"].values]
        except Exception:
            effective_bmkg_rows = None

    if source == "bmkg" and not offline_mode:
        bmkg_offset = 0.0
        bmkg_note = f"Sumber Primer BMKG ADM4 {resolved_adm4} (Prakiraan 3-Hari + Iradiansi Kasten-Czeplak)"
    else:
        bmkg_offset, bmkg_note = _compute_bmkg_calibration(df_engineered, effective_bmkg_rows)

    # Fresh MLEngine instance per execution so repeated runs are always dynamic and isolated
    ml_engine = MLEngine()
    trials = max(3, min(20, n_trials or 5))
    training_metrics, prescriptive_recipe = ml_engine.train_on_demand(
        df_engineered,
        n_trials=trials,
        bmkg_calibration_offset=bmkg_offset,
        bmkg_calibration_note=bmkg_note,
    )

    mean_unmitigated_plr = float(np.mean(df_engineered["Target_PLR"]))
    energy_yield = compute_energy_yield_prediction(
        df_engineered, prescriptive_recipe, unmitigated_plr=mean_unmitigated_plr
    )
    power_decay_projection = compute_power_decay_projection(
        unmitigated_plr_pct=mean_unmitigated_plr,
        prescribed_plr_pct=prescriptive_recipe["estimated_plr_percent_per_year"],
        years=25,
    )
    tco_candidate_comparison = MLEngine.generate_tco_candidates(prescriptive_recipe)

    xai_explanation = _xai_engine.explain(
        ml_engine.model,
        ml_engine.scaler,
        df_engineered,
        predict_fn=ml_engine.predict_ensemble,
    )

    policy_recommendation = _policy_engine.generate_recommendation(
        lat=lat,
        lon=lon,
        region_name=region_label,
        avg_uvb=spatial_summary["avg_uvb_radiation"],
        avg_tm=spatial_summary["avg_module_temp"],
        prescribed_zno_nm=prescriptive_recipe["zno_buffer_thickness_nm"],
        indium_saving_pct=prescriptive_recipe["indium_saving_percent"],
        target_pce_pct=prescriptive_recipe["target_pce_percent"],
        saved_energy_kwh_m2=energy_yield["saved_energy_via_prescription_kwh_m2"],
        year_25_retention_gain_pct=power_decay_projection["year_25_retention_gain_pct"],
    )

    if "Dengan proyeksi produksi" not in policy_recommendation.get("strategic_action", ""):
        period_days = energy_yield.get("period_days", 365)
        yield_val = energy_yield.get(
            "total_energy_yield_kwh_m2", energy_yield["annual_energy_yield_kwh_m2"]
        )
        policy_recommendation["strategic_action"] = (
            f"Dengan proyeksi produksi {yield_val} kWh/m² ({period_days} hari) dan proteksi UVID, "
            f"alokasi modul SHJ terpreskripsi di {region_label} mampu menghemat potensi kerugian energi termal "
            f"hingga {energy_yield['thermal_derating_loss_percent']}% dibanding modul konvensional. "
            + policy_recommendation["strategic_action"]
        )

    sample_stride = 12 if (source == "open-meteo" and len(df_engineered) > 240) else 1
    df_sampled = df_engineered.iloc[::sample_stride].copy()
    validation_start = max(10, int(len(df_engineered) * 0.70))
    validation_index = set(df_engineered.index[validation_start:])
    chart_data = [
        {
            "timestamp": ts.strftime("%Y-%m-%d %H:%M"),
            "GHI": round(float(row["GHI"]), 1),
            "DNI": round(float(row["DNI"]), 1) if "DNI" in df_sampled.columns else None,
            "DHI": round(float(row["DHI"]), 1) if "DHI" in df_sampled.columns else None,
            "Ta": round(float(row["Ta"]), 1),
            "wind_speed": round(float(row["wind_speed"]), 2),
            "Tm_Faiman": round(float(row["Tm_Faiman"]), 1),
            "Delta_T_Faiman": round(float(row["Tm_Faiman"] - row["Ta"]), 2),
            "UV_B": round(float(row["UV_B"]), 3),
            "RH": round(float(row["RH"]), 1),
            "RH_eff": round(float(row["RH_eff"]), 3),
            "Degradation_Rate_k": float(f"{float(row['Degradation_Rate_k']):.6g}"),
            "Cumulative_UV_Dose": round(float(row["Cumulative_UV_Dose"]), 4),
            "SZA": round(float(row["SZA"]), 1),
            "is_daytime": bool(row["is_daytime"]),
            "Actual_PLR": (
                round(float(row["Target_PLR"]), 6)
                if ts in validation_index
                else None
            ),
        }
        for ts, row in df_sampled.iterrows()
    ]

    validation_predictions = getattr(ml_engine, "validation_predicted", [])
    for chart_point, (_, row) in zip(
        [point for point in chart_data if point["Actual_PLR"] is not None],
        df_engineered.iloc[validation_start::sample_stride].iterrows(),
    ):
        prediction_index = df_engineered.index.get_loc(row.name) - validation_start
        if isinstance(prediction_index, slice):
            prediction_index = prediction_index.start
        if 0 <= prediction_index < len(validation_predictions):
            chart_point["Predicted_PLR"] = round(float(validation_predictions[prediction_index]), 6)
            chart_point["Residual_Error"] = round(
                float(chart_point["Actual_PLR"] - chart_point["Predicted_PLR"]), 6
            )

    duration_sec = round(time.perf_counter() - t_start, 2)
    run_id = uuid.uuid4().hex[:8]
    trained_at = datetime.now(timezone.utc).isoformat()
    training_metrics["run_id"] = run_id
    training_metrics["trained_at"] = trained_at
    training_metrics["training_duration_sec"] = duration_sec
    training_metrics["n_trials"] = trials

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
        "power_decay_projection": power_decay_projection,
        "tco_candidate_comparison": tco_candidate_comparison,
        "faiman_linear_diagnostics": faiman_linear_diagnostics,
        "arrhenius_curve": arrhenius_curve,
        "daytime_isolation_summary": daytime_isolation_summary,
        "physics_provenance": {
            "run_id": run_id,
            "trained_at": trained_at,
            "training_duration_sec": duration_sec,
            "source_mode": "Offline Synthetic Simulation" if offline_mode else source.upper(),
            "bmkg_adm4_used": resolved_adm4,
            "bmkg_calibration_status": training_metrics["bmkg_site_adaptation_status"],
            "physics_params": phys_cfg.to_dict(),
        },
        "xai_explanation": xai_explanation,
        "dynamic_policy_recommendation": policy_recommendation,
        "chart_data": chart_data,
    }


def fetch_location_telemetry(
    latitude: float,
    longitude: float,
    source: Literal["open-meteo", "nasa-power", "bmkg"] = "open-meteo",
    temporal_resolution: Literal[
        "hourly", "three-hourly", "daily", "weekly", "monthly", "yearly"
    ] = "daily",
    start_date: str = "2024-01-01",
    end_date: str = "2024-12-31",
    parameters: Optional[List[str]] = None,
    bmkg_adm4: Optional[str] = None,
) -> Dict[str, Any]:
    """Fetch and aggregate selected source data at the requested coordinate."""
    params_list = parameters if parameters is not None else ["GHI", "Ta", "RH"]

    if source == "bmkg":
        if temporal_resolution != "three-hourly":
            raise ServiceValidationError(
                "BMKG menyediakan prakiraan per 3 jam untuk 3 hari ke depan."
            )
        if not bmkg_adm4:
            raise ServiceValidationError(
                "BMKG memerlukan kode desa/kelurahan (ADM4); koordinat saja belum cukup untuk memilih wilayah prakiraan."
            )
        if not params_list:
            raise ServiceValidationError("Pilih setidaknya satu parameter cuaca BMKG.")
        payload = _weather_ingestor.fetch_bmkg_weather(bmkg_adm4)
        if not payload:
            raise UpstreamSourceError(
                "Prakiraan BMKG tidak tersedia untuk kode ADM4 tersebut."
            )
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
                    rows.append({
                        "timestamp": item.get("local_datetime"),
                        **{
                            key: value
                            for key, value in values.items()
                            if key in params_list and value is not None
                        },
                    })
        return {
            "source": "BMKG Data Terbuka",
            "temporal_resolution": "3-jam (prakiraan 3 hari)",
            "rows": rows,
            "note": (
                "BMKG menyediakan prakiraan cuaca per 3 jam hingga 3 hari ke depan; "
                "bukan data historis atau radiasi surya."
            ),
        }

    if temporal_resolution == "three-hourly":
        raise ServiceValidationError("Resolusi 3-jam hanya tersedia pada BMKG.")

    start = start_date
    end = end_date
    if source == "nasa-power":
        temporal = (
            "hourly"
            if temporal_resolution == "hourly"
            else "monthly"
            if temporal_resolution in ("monthly", "yearly")
            else "daily"
        )
        nasa_start = start.replace("-", "")
        nasa_end = end.replace("-", "")
        if temporal_resolution in ("monthly", "yearly"):
            nasa_start, nasa_end = start[:4], end[:4]
        nasa_params = {
            "GHI": "ALLSKY_SFC_SW_DWN",
            "UV_B": "ALLSKY_SFC_UV_INDEX",
            "Ta": "T2M",
            "RH": "RH2M",
            "wind_speed": "WS10M",
        }
        selected = [key for key in params_list if key in nasa_params]
        if not selected:
            raise ServiceValidationError(
                "Pilih setidaknya satu parameter yang tersedia di NASA POWER."
            )
        try:
            response = requests.get(
                f"https://power.larc.nasa.gov/api/temporal/{temporal}/point",
                params={
                    "parameters": ",".join(nasa_params[key] for key in selected),
                    "community": "RE",
                    "longitude": longitude,
                    "latitude": latitude,
                    "start": nasa_start,
                    "end": nasa_end,
                    "format": "JSON",
                    "time-standard": "UTC",
                },
                timeout=25,
            )
            response.raise_for_status()
            source_data = response.json().get("properties", {}).get("parameter", {})
        except requests.HTTPError as exc:
            detail = "NASA POWER menolak permintaan."
            try:
                messages = (
                    exc.response.json().get("messages", [])
                    if exc.response is not None
                    else []
                )
                if messages:
                    detail = "; ".join(str(message) for message in messages)
            except (ValueError, AttributeError):
                pass
            raise UpstreamSourceError(f"NASA POWER: {detail}") from exc
        except Exception as exc:
            raise UpstreamSourceError(f"NASA POWER gagal mengambil data: {exc}") from exc

        stamps = sorted({stamp for series in source_data.values() for stamp in series})
        rows = []
        reverse = {value: key for key, value in nasa_params.items()}
        for stamp in stamps:
            if temporal == "monthly":
                requested_start = start[:7].replace("-", "")
                requested_end = end[:7].replace("-", "")
                if not (
                    len(stamp) == 6
                    and stamp.isdigit()
                    and "01" <= stamp[4:6] <= "12"
                    and requested_start <= stamp <= requested_end
                ):
                    continue
            elif temporal_resolution == "yearly" and len(stamp) == 6 and stamp[4:6] == "13":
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
                    row[key] = (
                        round(float(value) * (1000 / 24), 2)
                        if key == "GHI" and temporal != "hourly"
                        else float(value)
                    )
            if len(row) > 1:
                rows.append(row)

        if temporal_resolution == "weekly" and rows:
            frame = pd.DataFrame(rows)
            frame["timestamp"] = pd.to_datetime(frame["timestamp"])
            frame = (
                frame.set_index("timestamp")
                .resample("W")
                .mean(numeric_only=True)
                .dropna(how="all")
            )
            rows = [
                {
                    "timestamp": stamp.strftime("%Y-%m-%d"),
                    **{
                        key: round(float(value), 3)
                        for key, value in row.items()
                        if pd.notna(value)
                    },
                }
                for stamp, row in frame.iterrows()
            ]
        if temporal_resolution == "yearly" and temporal == "monthly" and rows:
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
                annual_rows.append({
                    key: value if key == "timestamp" else round(value / count, 3)
                    for key, value in row.items()
                })
            rows = annual_rows

        result: Dict[str, Any] = {
            "source": "NASA POWER",
            "temporal_resolution": temporal_resolution,
            "rows": rows,
        }
        if temporal_resolution == "monthly" and (
            not rows or rows[-1]["timestamp"] < end[:7]
        ):
            last_valid_month = rows[-1]["timestamp"] if rows else None
            result["note"] = (
                f"Data bulanan valid untuk parameter terpilih tersedia sampai {last_valid_month}; "
                "bulan sesudahnya belum memiliki nilai valid dari NASA POWER."
                if last_valid_month
                else "NASA POWER belum memiliki data bulanan valid untuk parameter dan rentang yang dipilih."
            )
        return result

    daily = temporal_resolution != "hourly"
    variables = {
        "GHI": "shortwave_radiation",
        "Ta": "temperature_2m",
        "RH": "relative_humidity_2m",
        "wind_speed": "wind_speed_10m",
        "UV_B": "uv_index",
    }
    selected = [key for key in params_list if key in variables]
    if not selected:
        raise ServiceValidationError(
            "Pilih setidaknya satu parameter yang tersedia di Open-Meteo."
        )
    endpoint = "https://archive-api.open-meteo.com/v1/archive"
    params: Dict[str, Any] = {
        "latitude": latitude,
        "longitude": longitude,
        "start_date": start,
        "end_date": end,
        "timezone": "Asia/Jakarta",
    }
    api_variables = {
        key: (
            {
                "GHI": "shortwave_radiation_sum",
                "Ta": "temperature_2m_mean",
                "RH": "relative_humidity_2m_mean",
                "wind_speed": "wind_speed_10m_mean",
                "UV_B": "uv_index_max",
            }[key]
            if daily
            else variables[key]
        )
        for key in selected
    }
    params["daily" if daily else "hourly"] = ",".join(api_variables.values())
    try:
        response = requests.get(endpoint, params=params, timeout=30)
        response.raise_for_status()
        series = response.json().get("daily" if daily else "hourly", {})
    except Exception as exc:
        raise UpstreamSourceError(f"Open-Meteo gagal mengambil data: {exc}") from exc

    time_values = series.get("time", [])
    rows = []
    reverse = {value: key for key, value in api_variables.items()}
    for index, stamp in enumerate(time_values):
        row = {"timestamp": stamp}
        for api_key, values in series.items():
            if api_key != "time" and api_key in reverse and values[index] is not None:
                key = reverse[api_key]
                value = values[index]
                row[key] = (
                    round(value * (1000 / 86.4), 2)
                    if daily and key == "GHI"
                    else value
                )
        rows.append(row)

    if temporal_resolution in ("weekly", "monthly", "yearly") and rows:
        frame = pd.DataFrame(rows)
        frame["timestamp"] = pd.to_datetime(frame["timestamp"])
        frame = frame.set_index("timestamp")
        rule = {"weekly": "W", "monthly": "MS", "yearly": "YS"}[temporal_resolution]
        frame = frame.resample(rule).mean(numeric_only=True).dropna(how="all")
        rows = [
            {
                "timestamp": stamp.strftime("%Y-%m-%d"),
                **{
                    key: round(float(value), 3)
                    for key, value in row.items()
                    if pd.notna(value)
                },
            }
            for stamp, row in frame.iterrows()
        ]
    return {
        "source": "Open-Meteo Archive",
        "temporal_resolution": temporal_resolution,
        "rows": rows,
    }
