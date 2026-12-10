"""Unit & integration tests for SATRIA-PV shared services."""

from satria_pv.services.analysis_service import (
    execute_full_analysis,
    get_preset_sites,
    get_system_info,
)
from satria_pv.services.physics_engine import (
    compute_arrhenius_degradation_rate,
    compute_faiman_module_temp,
    enrich_physics_features,
)
from satria_pv.services.policy_engine import PolicyEngine
from satria_pv.services.api_fetcher import WeatherAPIIngestor


def test_system_info_and_presets():
    info = get_system_info()
    assert info["system"] == "SATRIA-PV"
    assert info["status"] == "online"

    sites = get_preset_sites()
    names = {site["name"] for site in sites}
    assert {"Kupang", "Tuban", "Bandung", "Jakarta", "Balikpapan"} <= names


def test_physics_calculations():
    tm = compute_faiman_module_temp([30.0], [1000.0], [2.0])
    assert 50.0 < float(tm[0]) < 65.0

    k = compute_arrhenius_degradation_rate(tm, [2.5])
    assert float(k[0]) > 0.0

    ingestor = WeatherAPIIngestor(offline_mode=True)
    df_raw, _ = ingestor.fetch_weather_data(-10.1772, 123.6070, "2024-01-01", "2024-01-15")
    df_eng = enrich_physics_features(df_raw)
    assert {"Tm_Faiman", "Degradation_Rate_k", "Cumulative_UV_Dose", "SZA", "Target_PLR"} <= set(df_eng.columns)


def test_policy_engine_regional_routing():
    engine = PolicyEngine()
    ntt = engine.generate_recommendation(-10.17, 123.6, "Kupang, NTT", 80.0, 52.0, 12)
    assert "Sulawesi / Nusa Tenggara" in ntt["silica_supply_source"]
    assert ntt["economic_value_added_multiplier"] == "25x"

    jawa = engine.generate_recommendation(-6.9, 112.0, "Tuban", 60.0, 48.0, 10)
    assert "Tuban" in jawa["silica_supply_source"]


def test_execute_full_analysis_offline():
    result = execute_full_analysis(
        latitude=-10.1772,
        longitude=123.6070,
        region_name="Kupang, NTT",
        start_date="2024-01-01",
        end_date="2024-01-31",
        offline_mode=True,
        n_trials=3,
    )
    assert result["location_info"]["region_name"] == "Kupang, NTT"
    assert "r2_score" in result["training_metrics"]
    assert result["prescriptive_material_recipe"]["tco_structure"] == "ITO/ZnO/ITO Trilayer"
    assert result["energy_yield_prediction"]["total_energy_yield_kwh_m2"] > 0
    assert len(result["xai_explanation"]["top_shap_features"]) == 3
    assert len(result["xai_explanation"]["lime_explanation"]) == 3
    assert len(result["chart_data"]) > 0
    first_point = result["chart_data"][0]
    assert {"Tm_Faiman", "Delta_T_Faiman", "Degradation_Rate_k", "Cumulative_UV_Dose", "wind_speed", "SZA"} <= set(first_point.keys())
