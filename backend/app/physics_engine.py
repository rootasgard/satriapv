"""
SATRIA-PV: Physics Engine Module
Perhitungan Temperatur Operasional Modul Faiman dan Kinetika Degradasi Fototermal Arrhenius.
"""

import numpy as np
import pandas as pd

# Parameter Fisis Faiman untuk Modul PV Silikon (W/m2.K dan W.s/m3.K)
FAIMAN_U0: float = 25.0
FAIMAN_U1: float = 6.84

# Parameter Termodinamika & Kinetika Arrhenius
BOLTZMANN_EV: float = 8.617333262145e-5  # eV / K
ACTIVATION_ENERGY_EV: float = 0.45       # Energi aktivasi disosiasi ikatan Si-H (eV)
FREQ_FACTOR_A: float = 1.25e-3           # Faktor frekuensi Arrhenius pre-eksponensial


def compute_faiman_module_temp(
    ta: np.ndarray | pd.Series,
    ghi: np.ndarray | pd.Series,
    wind_speed: np.ndarray | pd.Series,
    u0: float = FAIMAN_U0,
    u1: float = FAIMAN_U1,
) -> np.ndarray:
    """
    Model Termal Faiman:
    Tm = Ta + GHI / (U0 + U1 * v)
    """
    v = np.maximum(np.asarray(wind_speed), 0.1)
    g = np.maximum(np.asarray(ghi), 0.0)
    t = np.asarray(ta)
    return t + (g / (u0 + u1 * v))


def compute_arrhenius_degradation_rate(
    tm_celsius: np.ndarray | pd.Series,
    uv_b: np.ndarray | pd.Series,
    activation_energy_ev: float = ACTIVATION_ENERGY_EV,
    freq_factor_a: float = FREQ_FACTOR_A,
) -> np.ndarray:
    """
    Kinetika Degradasi UVID & Fototermal Arrhenius:
    k = A * exp(-Ea / (kB * Tm_Kelvin)) * [UV_B]
    """
    tm_k = np.asarray(tm_celsius) + 273.15
    uv = np.maximum(np.asarray(uv_b), 0.0)
    exponent = -activation_energy_ev / (BOLTZMANN_EV * tm_k)
    return freq_factor_a * np.exp(exponent) * uv


def enrich_physics_features(df: pd.DataFrame) -> pd.DataFrame:
    """
    Menambahkan fitur berbasis fisika ke dalam DataFrame meteorologi:
    - Tm_Faiman: Temperatur modul operasional (°C)
    - Degradation_Rate_k: Laju degradasi kinetik Arrhenius
    - Cumulative_UV_Dose: Akumulasi dosis foton UV-B (MJ/m2)
    - Delta_Rs: Kenaikan resistansi seri (Ohm.cm2)
    - Solar_Zenith_Angle: Sudut zenit surya (derajat)
    - Target_PLR: Laju degradasi daya unmitigated (%/tahun)
    """
    df_out = df.copy()

    # 1. Temperatur Modul Faiman
    df_out["Tm_Faiman"] = compute_faiman_module_temp(
        df_out["Ta"], df_out["GHI"], df_out["wind_speed"]
    )

    # 2. Laju kinetika degradasi Arrhenius
    df_out["Degradation_Rate_k"] = compute_arrhenius_degradation_rate(
        df_out["Tm_Faiman"], df_out["UV_B"]
    )

    # 3. Dosis UV terakumulasi (MJ/m2)
    df_out["Cumulative_UV_Dose"] = (df_out["UV_B"] * 0.0036).cumsum()

    # 4. Kenaikan resistansi seri akibat ion bombardment & sputtering
    df_out["Delta_Rs"] = df_out["Degradation_Rate_k"].cumsum() * 2.1e-8

    # 5. Solar Zenith Angle (SZA) aproksimasi
    if "hour" not in df_out.columns:
        hours = df_out.index.hour if hasattr(df_out.index, "hour") else np.arange(len(df_out)) % 24
    else:
        hours = df_out["hour"]
    zenith_rad = np.pi / 2.0 - np.maximum(0.0, np.sin(np.pi * (hours - 6) / 12.0)) * (np.pi / 2.0)
    df_out["SZA"] = np.degrees(zenith_rad)

    # 6. Target Unmitigated Power Loss Rate (PLR % / tahun)
    # Ditentukan secara analitis oleh kombinasi stres fototermal Arrhenius k (Tm & UV_B),
    # elevasi termal di atas STC (25°C), serta degradasi kelembapan (RH).
    k = df_out["Degradation_Rate_k"].values
    tm = df_out["Tm_Faiman"].values
    rh = df_out["RH"].values

    k_day = k[k > 0]
    k_ref = float(np.mean(k_day)) if len(k_day) > 0 else 1e-11
    k_norm = np.clip(k / (k_ref + 1e-15), 0.0, 4.0)

    # Indeks stres fototermal & lingkungan terpadu
    thermal_stress = np.maximum(0.0, (tm - 25.0) / 35.0)
    humidity_stress = np.clip(rh / 100.0, 0.0, 1.0)
    combined_stress = 0.65 * k_norm + 0.25 * thermal_stress + 0.10 * humidity_stress

    # Base unmitigated PLR sel surya SHJ tropis (~1.25% - 2.20%/tahun)
    base_plr = 1.25
    plr_scaled = base_plr + 0.60 * combined_stress

    # Variasi stokastik kecil realistis (noise pengukuran empiris)
    rng = np.random.default_rng(42)
    noise = rng.normal(0, 0.015, len(df_out))

    df_out["Target_PLR"] = np.clip(plr_scaled + noise, 0.80, 2.60)

    return df_out

