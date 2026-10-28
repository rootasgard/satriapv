"""
SATRIA-PV: Physics-Informed Feature Engineering Engine
Faiman Thermal Model & Arrhenius UVID Degradation Kinetics
"""

import numpy as np
import pandas as pd
from config import (
    FAIMAN_U0,
    FAIMAN_U1,
    BOLTZMANN_EV,
    ACTIVATION_ENERGY_EV,
    FREQ_FACTOR_A,
)


def compute_faiman_module_temp(
    ta: np.ndarray | pd.Series,
    ghi: np.ndarray | pd.Series,
    wind_speed: np.ndarray | pd.Series,
    u0: float = FAIMAN_U0,
    u1: float = FAIMAN_U1,
) -> np.ndarray | pd.Series:
    """Faiman operational thermal model: Tm = Ta + GHI / (u0 + u1 * v)."""
    return ta + (ghi / (u0 + u1 * np.maximum(wind_speed, 0.1)))


def compute_arrhenius_degradation_rate(
    tm_celsius: np.ndarray | pd.Series,
    uv_b: np.ndarray | pd.Series,
    activation_energy_ev: float = ACTIVATION_ENERGY_EV,
    freq_factor_a: float = FREQ_FACTOR_A,
) -> np.ndarray | pd.Series:
    """Arrhenius UVID kinetics: k = A * exp(-Ea / (kB * Tm_K)) * [UV-B]."""
    tm_kelvin = tm_celsius + 273.15
    exponent = -activation_energy_ev / (BOLTZMANN_EV * tm_kelvin)
    return freq_factor_a * np.exp(exponent) * np.maximum(uv_b, 0.0)


def build_physics_features(df: pd.DataFrame) -> pd.DataFrame:
    """Enrich raw meteorological dataframe with physics-informed variables."""
    df_out = df.copy()

    # 1. Faiman Module Operating Temperature
    df_out["Tm_Faiman"] = compute_faiman_module_temp(
        df_out["Ta"], df_out["GHI"], df_out["wind_speed"]
    )

    # 2. Arrhenius Photothermal Degradation Rate k
    df_out["Degradation_Rate_k"] = compute_arrhenius_degradation_rate(
        df_out["Tm_Faiman"], df_out["UV_B"]
    )

    # 3. Cumulative UV-B Dose (MJ/m^2)
    df_out["Cumulative_UV_Dose"] = (df_out["UV_B"] * 0.0036).cumsum()

    # 4. Series Resistance Jump (Delta Rs in Ohm.cm^2)
    df_out["Delta_Rs"] = df_out["Degradation_Rate_k"].cumsum() * 1.8e-8

    # 5. Theoretical Open-Circuit Voltage Drop (Delta Voc in V)
    beta_voc = 0.0023
    df_out["Est_Voc_Drop"] = -(beta_voc * (df_out["Tm_Faiman"] - 25.0) + 0.12 * df_out["Delta_Rs"])

    # 6. Target Annual Power Loss Rate (%/yr)
    base_plr = 1.82
    rolling_stress = df_out["Degradation_Rate_k"].rolling(720, min_periods=1).mean()
    normalized = rolling_stress / (rolling_stress.mean() + 1e-9)
    df_out["Target_PLR"] = np.clip(
        base_plr * normalized + np.random.normal(0, 0.02, len(df_out)), 0.65, 2.75
    )

    return df_out

