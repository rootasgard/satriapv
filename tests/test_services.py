"""Unit & integration tests for SATRIA-PV shared services & thesis proposal deliverables."""

import numpy as np
import pandas as pd

from satria_pv.services.analysis_service import (
    execute_full_analysis,
    get_preset_sites,
    get_system_info,
)
from satria_pv.services.api_fetcher import WeatherAPIIngestor
from satria_pv.services.physics_engine import (
    PhysicsParams,
    compute_arrhenius_degradation_rate,
    compute_faiman_module_temp,
    compute_power_decay_projection,
    compute_solar_zenith_angle,
    enrich_physics_features,
    fit_faiman_linear_diagnostics,
)
from satria_pv.services.policy_engine import PolicyEngine
from satria_pv.services.tabnet_regressor import LightweightTabNetRegressor


def test_system_info_and_presets():
    info = get_system_info()
    assert info["system"] == "SATRIA-PV"
    assert info["status"] == "online"

    sites = get_preset_sites()
    names = {site["name"] for site in sites}
    assert {"Kupang", "Tuban", "Bandung", "Jakarta", "Balikpapan"} <= names


def test_physics_equations_and_astronomical_sza():
    tm = compute_faiman_module_temp([30.0], [1000.0], [2.0])
    assert 50.0 < float(tm[0]) < 65.0

    # Equation 2.3 with UV exponent p and RH exponent q
    k_high_rh = compute_arrhenius_degradation_rate(tm, [2.5], rh=[90.0], uv_exponent_p=1.2, rh_exponent_q=0.5)
    k_low_rh = compute_arrhenius_degradation_rate(tm, [2.5], rh=[30.0], uv_exponent_p=1.2, rh_exponent_q=0.5)
    assert float(k_high_rh[0]) > float(k_low_rh[0]) > 0.0

    stamps = pd.date_range("2024-06-21 00:00", periods=24, freq="1h")
    sza = compute_solar_zenith_angle(stamps, latitude=-6.9, longitude=107.6)
    assert sza[12] < 45.0  # midday low zenith angle
    assert sza[0] > 90.0   # midnight below horizon

    ingestor = WeatherAPIIngestor(offline_mode=True)
    df_raw, _ = ingestor.fetch_weather_data(-10.1772, 123.6070, "2024-01-01", "2024-01-15")
    assert {"GHI", "DNI", "DHI", "Ta", "RH", "wind_speed", "UV_B"} <= set(df_raw.columns)

    df_eng = enrich_physics_features(df_raw, latitude=-10.1772, longitude=123.6070, params=PhysicsParams())
    assert {"Tm_Faiman", "RH_eff", "Degradation_Rate_k", "Cumulative_UV_Dose", "SZA", "is_daytime", "Target_PLR"} <= set(df_eng.columns)
    assert bool(df_eng["is_daytime"].any())
    assert bool((~df_eng["is_daytime"]).any())

    diag = fit_faiman_linear_diagnostics(df_eng["Ta"], df_eng["GHI"], df_eng["wind_speed"], df_eng["Tm_Faiman"])
    assert abs(diag["linear_slope"] - 1.0) < 0.05

    decay = compute_power_decay_projection(unmitigated_plr_pct=1.8, prescribed_plr_pct=1.2, years=25)
    assert len(decay["years"]) == 26
    assert decay["year_25_prescribed_pct"] > decay["year_25_unmitigated_pct"]


def test_lightweight_tabnet_regressor():
    rng = np.random.default_rng(7)
    X = rng.normal(size=(80, 9))
    y = 1.4 + 0.3 * X[:, 0] - 0.15 * X[:, 2] + rng.normal(0, 0.02, size=80)
    model = LightweightTabNetRegressor(n_steps=3, max_iter=500, random_state=42)
    model.fit(X[:60], y[:60])
    preds = model.predict(X[60:])
    assert preds.shape == (20,)
    assert model.feature_importances_ is not None
    assert np.isclose(np.sum(model.feature_importances_), 1.0, atol=1e-4)


def test_policy_engine_and_sdgs():
    engine = PolicyEngine()
    ntt = engine.generate_recommendation(-10.17, 123.6, "Kupang, NTT", 80.0, 52.0, 12, 14.0, 18.48, 15.0, 8.5)
    assert "Sulawesi / Nusa Tenggara" in ntt["silica_supply_source"]
    assert ntt["economic_value_added_multiplier"] == "25x"
    assert len(ntt["sdg_alignment"]) == 4

    jawa = engine.generate_recommendation(-6.9, 112.0, "Tuban", 60.0, 48.0, 10)
    assert "Tuban" in jawa["silica_supply_source"]


def test_execute_full_analysis_thesis_alignment_and_dynamic_runs():
    res1 = execute_full_analysis(
        latitude=-10.1772,
        longitude=123.6070,
        region_name="Kupang, NTT",
        start_date="2024-01-01",
        end_date="2024-01-31",
        offline_mode=True,
        n_trials=3,
    )
    res2 = execute_full_analysis(
        latitude=-10.1772,
        longitude=123.6070,
        region_name="Kupang, NTT",
        start_date="2024-01-01",
        end_date="2024-01-31",
        offline_mode=True,
        n_trials=4,
    )
    # Dynamic run verification
    assert res1["training_metrics"]["run_id"] != res2["training_metrics"]["run_id"]
    assert len(res2["training_metrics"]["optuna_trials_history"]) == 4

    # Anti-leakage split & Table 3.1 benchmark (5 models)
    tm = res1["training_metrics"]
    assert tm["split_protocol"]["leakage_free"] is True
    assert len(tm["model_comparison_table"]) == 5
    assert len(tm["feature_selection"]["rfecv_selected_features"]) >= 3

    # Real LIME & full SHAP
    xai = res1["xai_explanation"]
    assert xai["lime_method"] == "LimeTabularExplainer"
    assert len(xai["global_shap_features"]) == 9
    assert len(xai["local_shap_sample"]["features"]) == 9

    # Table 3.2 TCO candidates & 25-year decay
    assert len(res1["tco_candidate_comparison"]["candidates"]) == 4
    assert len(res1["tco_candidate_comparison"]["epistemic_limitations"]) >= 3
    assert res1["power_decay_projection"]["year_25_prescribed_pct"] > res1["power_decay_projection"]["year_25_unmitigated_pct"]
    assert len(res1["dynamic_policy_recommendation"]["sdg_alignment"]) == 4

    # Arrhenius non-zero daytime kinetics & exponential curve verification
    daytime_k_vals = [row["Degradation_Rate_k"] for row in res1["chart_data"] if row.get("UV_B", 0) > 0]
    assert daytime_k_vals and all(k > 0.0 for k in daytime_k_vals)
    assert res1["daytime_isolation_summary"]["daytime_avg_k"] > 0.0
    curve = res1["arrhenius_curve"]
    assert len(curve["tm_c"]) >= 50
    assert curve["k_mid"][-1] > curve["k_mid"][0] * 10.0
    assert curve["ln_k_thermal"][-1] > curve["ln_k_thermal"][0]


def test_bmkg_series_kasten_czeplak_derivation(monkeypatch):
    ingestor = WeatherAPIIngestor(offline_mode=False)
    sample_records = [
        {
            "cuaca": [
                [
                    {"local_datetime": "2026-12-10 06:00:00", "t": 26.0, "hu": 85.0, "ws": 2.5, "tcc": 20},
                    {"local_datetime": "2026-12-10 09:00:00", "t": 29.0, "hu": 75.0, "ws": 3.2, "tcc": 30},
                    {"local_datetime": "2026-12-10 12:00:00", "t": 32.0, "hu": 62.0, "ws": 4.0, "tcc": 25},
                    {"local_datetime": "2026-12-10 15:00:00", "t": 31.0, "hu": 68.0, "ws": 3.5, "tcc": 40},
                    {"local_datetime": "2026-12-10 18:00:00", "t": 27.5, "hu": 80.0, "ws": 2.0, "tcc": 60},
                ]
            ]
        }
    ]
    monkeypatch.setattr(
        ingestor,
        "fetch_bmkg_weather",
        lambda adm4: {"source": "BMKG", "lokasi": {}, "records": sample_records},
    )
    res = ingestor.fetch_bmkg_series(-10.1772, 123.6070, adm4_code="53.71.01.1001")
    assert res is not None
    df_bmkg, adm4 = res
    assert adm4 == "53.71.01.1001"
    assert len(df_bmkg) == 13  # 06:00 to 18:00 hourly interpolated
    assert df_bmkg["GHI"].max() > 400.0
    assert {"GHI", "DNI", "DHI", "Ta", "RH", "wind_speed", "UV_B"} <= set(df_bmkg.columns)
