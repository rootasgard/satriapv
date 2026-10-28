"""
SATRIA-PV: Configuration & Global Constants
Site-Adaptive Tropical Resilient Intelligent Architecture for Photovoltaics
"""

import os
from pathlib import Path

# Base Paths
BACKEND_DIR = Path(__file__).resolve().parent
PROJECT_ROOT = BACKEND_DIR.parent
DATA_DIR = BACKEND_DIR / "data"
ARTIFACTS_DIR = BACKEND_DIR / "artifacts"
REPORTS_DIR = BACKEND_DIR / "reports"

DATA_DIR.mkdir(parents=True, exist_ok=True)
ARTIFACTS_DIR.mkdir(parents=True, exist_ok=True)
REPORTS_DIR.mkdir(parents=True, exist_ok=True)

# Indonesian Test Sites (Coordinates & Meteorological Regions)
INDONESIAN_SITES = {
    "Jakarta": {
        "latitude": -6.2088,
        "longitude": 106.8456,
        "province": "DKI Jakarta",
        "climate_type": "Coastal Tropical Lowland",
    },
    "Bandung": {
        "latitude": -6.9175,
        "longitude": 107.6191,
        "province": "Jawa Barat",
        "climate_type": "Highland Tropical Wet",
    },
    "Surabaya": {
        "latitude": -7.2575,
        "longitude": 112.7521,
        "province": "Jawa Timur",
        "climate_type": "Coastal High Irradiance",
    },
    "Pontianak": {
        "latitude": -0.0263,
        "longitude": 109.3425,
        "province": "Kalimantan Barat",
        "climate_type": "Equatorial Maximum UV",
    },
    "Kupang": {
        "latitude": -10.1772,
        "longitude": 123.6070,
        "province": "Nusa Tenggara Timur",
        "climate_type": "Semi-Arid High Solar",
    },
    "Medan": {
        "latitude": 3.5952,
        "longitude": 98.6722,
        "province": "Sumatera Utara",
        "climate_type": "Humid Tropical Basin",
    },
}

# Physical Constants (Faiman Thermal & Arrhenius Kinetics)
FAIMAN_U0 = 25.0              # Constant heat transfer coefficient (W/m^2.K)
FAIMAN_U1 = 6.8               # Wind convective cooling coefficient (W/m^3.s.K)
BOLTZMANN_EV = 8.617333262e-5 # Boltzmann constant in eV/K
ACTIVATION_ENERGY_EV = 0.45   # Si-H bond rupture activation energy in eV (UVID)
FREQ_FACTOR_A = 1.0e5         # Phonon frequency factor in s^-1

# Material Optimization Targets (Hilirisasi Pasir Silika Kepmen ESDM 296.K/2023)
TARGET_TCO_THICKNESS_NM = 70.0  # 30 nm ITO / 10 nm ZnO / 30 nm ITO
TARGET_BORON_DOPING = 2.0       # 2% Boron doping on p-type emitter
TARGET_STABILIZED_PCE = 18.5    # Target stabilized power conversion efficiency (%)
MAX_TARGET_PLR = 1.0            # Annual Power Loss Rate target (<= 1.0%/yr)
INDIUM_SAVING_PCT = 14.28       # Critical mineral indium saving (%)

# Feature Columns for Machine Learning
FEATURE_COLS = [
    "GHI", "UV_B", "Ta", "wind_speed", "RH",
    "Tm_Faiman", "Degradation_Rate_k", "Cumulative_UV_Dose", "Delta_Rs"
]
TARGET_COL = "Target_PLR"

