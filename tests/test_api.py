"""Integration tests for FastAPI REST endpoints in unified satria_pv.api."""

from fastapi.testclient import TestClient

from satria_pv.api import app

client = TestClient(app)


def test_api_root_and_health():
    res = client.get("/api")
    assert res.status_code == 200
    body = res.json()
    assert body["system"] == "SATRIA-PV"
    assert body["status"] == "online"


def test_api_sites():
    res = client.get("/api/sites")
    assert res.status_code == 200
    sites = res.json()
    assert isinstance(sites, list)
    assert any(site["name"] == "Kupang" for site in sites)


def test_api_bmkg_coordinate_validation():
    res = client.get("/api/bmkg/locations", params={"latitude": 120.0, "longitude": 100.0})
    assert res.status_code == 422


def test_api_analyze_offline_with_custom_physics_params():
    res = client.post(
        "/api/analyze",
        json={
            "latitude": -6.8972,
            "longitude": 112.0649,
            "region_name": "Tuban, Jawa Timur",
            "start_date": "2024-02-01",
            "end_date": "2024-02-20",
            "offline_mode": True,
            "n_trials": 3,
            "physics_params": {
                "faiman_u0": 26.0,
                "faiman_u1": 7.0,
                "activation_energy_ev": 0.48,
                "uv_exponent_p": 1.1,
                "rh_exponent_q": 0.6,
                "calibration_source": "Kalibrasi Uji Parameter Kustom",
            },
        },
    )
    assert res.status_code == 200
    data = res.json()
    assert data["location_info"]["region_name"] == "Tuban, Jawa Timur"
    assert "Tuban" in data["dynamic_policy_recommendation"]["silica_supply_source"]
    assert data["energy_yield_prediction"]["annual_energy_yield_kwh_m2"] > 0
    assert len(data["training_metrics"]["model_comparison_table"]) == 5
    assert data["xai_explanation"]["lime_method"] == "LimeTabularExplainer"
    assert data["physics_provenance"]["physics_params"]["faiman_u0"] == 26.0
    assert len(data["tco_candidate_comparison"]["candidates"]) == 4


def test_api_data_validation():
    res = client.post(
        "/api/data",
        json={
            "latitude": -10.1772,
            "longitude": 123.607,
            "source": "bmkg",
            "temporal_resolution": "daily",
            "start_date": "2024-01-01",
            "end_date": "2024-01-05",
            "parameters": ["Ta"],
        },
    )
    assert res.status_code == 422
