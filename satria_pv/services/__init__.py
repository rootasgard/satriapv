"""Shared core engines and orchestration services for SATRIA-PV."""

from satria_pv.services.api_fetcher import (
    INDONESIAN_REGIONS,
    WeatherAPIIngestor,
    resolve_region_name,
    sanitize_meteorological_df,
    search_indonesian_places,
)
from satria_pv.services.bmkg_locations import find_nearby_bmkg_locations
from satria_pv.services.ml_engine import FEATURE_COLS, MLEngine
from satria_pv.services.physics_engine import (
    PhysicsParams,
    compute_arrhenius_degradation_rate,
    compute_energy_yield_prediction,
    compute_faiman_module_temp,
    compute_power_decay_projection,
    compute_solar_zenith_angle,
    enrich_physics_features,
    fit_faiman_linear_diagnostics,
)
from satria_pv.services.policy_engine import PolicyEngine
from satria_pv.services.tabnet_regressor import LightweightTabNetRegressor
from satria_pv.services.xai_engine import FEATURE_DISPLAY_NAMES, XAIEngine

__all__ = [
    "FEATURE_COLS",
    "FEATURE_DISPLAY_NAMES",
    "INDONESIAN_REGIONS",
    "LightweightTabNetRegressor",
    "MLEngine",
    "PhysicsParams",
    "PolicyEngine",
    "WeatherAPIIngestor",
    "XAIEngine",
    "compute_arrhenius_degradation_rate",
    "compute_energy_yield_prediction",
    "compute_faiman_module_temp",
    "compute_power_decay_projection",
    "compute_solar_zenith_angle",
    "enrich_physics_features",
    "find_nearby_bmkg_locations",
    "fit_faiman_linear_diagnostics",
    "resolve_region_name",
    "sanitize_meteorological_df",
    "search_indonesian_places",
]
