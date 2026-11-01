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


def compute_energy_yield_prediction(
    df: pd.DataFrame,
    prescriptive_recipe: dict,
    unmitigated_plr: float = 1.78,
) -> dict:
    """
    Estimasi Output Energi Listrik (Energy Yield Prediction) berbasis parameter iklim dan model termal:
    1. Temperatur Operasional Modul (Tm) - Model Faiman
    2. Efisiensi Terkoreksi Temperatur: eta_pv = eta_ref * [1 + gamma_T * (Tm - 25)]
    3. Total Energy Yield = sum( (G / 1000) * eta_pv * BOS * deg ) — sesuai durasi periode aktual data.
       TIDAK disetahunkan; nilai mencerminkan total kWh/m² selama periode yang dikirim.
    """
    g = np.maximum(0.0, df["GHI"].values)
    tm = df["Tm_Faiman"].values if "Tm_Faiman" in df.columns else df["Ta"].values

    # --- Deteksi durasi langkah waktu (jam) ---
    if isinstance(df.index, pd.DatetimeIndex) and len(df) > 1:
        dt_hours = max(1.0, float((df.index[1] - df.index[0]).total_seconds() / 3600.0))
    else:
        dt_hours = 24.0 if len(df) <= 400 else 1.0

    # --- Informasi periode aktual dari DatetimeIndex ---
    if isinstance(df.index, pd.DatetimeIndex) and len(df) > 0:
        period_start = df.index.min()
        period_end = df.index.max()
        period_days = max(1, (period_end - period_start).days + 1)
        total_span_months = (period_end.year - period_start.year) * 12 + (period_end.month - period_start.month) + 1
        period_months = max(1, total_span_months)
        months_in_data = list(range(1, period_months + 1))
    else:
        period_days = int(len(df) * dt_hours / 24)
        period_months = 12
        months_in_data = list(range(1, 13))

    # --- Parameter efisiensi SHJ terpreskripsi ---
    pce_adapted = float(prescriptive_recipe.get("target_pce_percent", 18.48)) / 100.0
    plr_adapted = float(prescriptive_recipe.get("estimated_plr_percent_per_year", 1.35)) / 100.0
    gamma_t_shj = -0.0026

    # --- Parameter efisiensi modul konvensional baseline ---
    pce_base = 0.176
    plr_base = max(float(unmitigated_plr) / 100.0, 0.0185)
    gamma_t_base = -0.0035

    # Faktor BOS ~88%
    bos_efficiency = 0.88

    eta_pv_adapted = np.maximum(0.02, pce_adapted * (1.0 + gamma_t_shj * (tm - 25.0)))
    eta_pv_base = np.maximum(0.02, pce_base * (1.0 + gamma_t_base * (tm - 25.0)))

    # Degradasi rata-rata tahun pertama (0.5 × PLR)
    deg_factor_adapted = max(0.5, 1.0 - plr_adapted * 0.5)
    deg_factor_base = max(0.5, 1.0 - plr_base * 0.5)

    # --- Total energi aktual selama periode (kWh/m²) — TANPA normalisasi tahunan ---
    ey_adapted_steps = (g / 1000.0) * eta_pv_adapted * bos_efficiency * deg_factor_adapted * dt_hours
    ey_base_steps = (g / 1000.0) * eta_pv_base * bos_efficiency * deg_factor_base * dt_hours

    total_adapted = float(np.sum(ey_adapted_steps))
    total_base = float(np.sum(ey_base_steps))
    saved_energy = max(0.0, total_adapted - total_base)

    # --- Konversi ke Specific Energy Yield (kWh/kWp) untuk periode yang sama ---
    total_kwp = float(np.round(total_adapted / (pce_adapted + 1e-9), 1))
    base_kwp = float(np.round(total_base / (pce_base + 1e-9), 1))
    saved_kwp = float(np.round(max(0.0, total_kwp - base_kwp), 1))

    # --- Rugi-rugi derating termal (%) ---
    e_ideal_adapted = np.sum((g / 1000.0) * pce_adapted * bos_efficiency * dt_hours)
    e_actual_thermal = np.sum((g / 1000.0) * eta_pv_adapted * bos_efficiency * dt_hours)
    thermal_loss_pct = (
        float(((e_ideal_adapted - e_actual_thermal) / (e_ideal_adapted + 1e-9)) * 100.0)
        if e_ideal_adapted > 0 else 6.8
    )

    # --- Performance Ratio (PR %) ---
    e_stc_unweighted = np.sum((g / 1000.0) * pce_adapted * dt_hours)
    pr_pct = (
        float((np.sum(ey_adapted_steps) / (e_stc_unweighted + 1e-9)) * 100.0)
        if e_stc_unweighted > 0 else 82.4
    )

    # --- Breakdown energi per bulan (sesuai seluruh rentang bulan aktual dalam data) ---
    if isinstance(df.index, pd.DatetimeIndex) and period_months > 0:
        df_temp = pd.DataFrame({"ey": ey_adapted_steps, "ey_base": ey_base_steps}, index=df.index)
        monthly_group = df_temp.groupby(df_temp.index.to_period("M"))["ey"].sum()
        monthly_yield = [
            float(np.round(val, 2))
            for val in monthly_group.values
        ]
        period_months = len(monthly_yield)
        months_in_data = [int(p.month) for p in monthly_group.index]
    else:
        # Fallback: distribusi profil tropik Indonesia, diturunkan ke total aktual
        season_weights = np.array([0.077, 0.073, 0.081, 0.084, 0.091, 0.089,
                                    0.090, 0.094, 0.092, 0.087, 0.078, 0.069])
        season_weights = season_weights / season_weights.sum()
        monthly_yield = [float(np.round(total_adapted * (w / 12 * period_months), 2)) for w in np.resize(season_weights, period_months)]

    return {
        # --- Nilai total selama periode (bukan per tahun) ---
        "annual_energy_yield_kwh_m2": float(np.round(total_adapted, 2)),   # alias kompatibel lama
        "total_energy_yield_kwh_m2": float(np.round(total_adapted, 2)),
        "baseline_unadapted_yield_kwh_m2": float(np.round(total_base, 2)),
        "saved_energy_via_prescription_kwh_m2": float(np.round(saved_energy, 2)),
        "annual_energy_yield_kwh_kwp": total_kwp,                           # alias kompatibel lama
        "total_energy_yield_kwh_kwp": total_kwp,
        "baseline_unadapted_yield_kwh_kwp": base_kwp,
        "saved_energy_via_prescription_kwh_kwp": saved_kwp,
        "performance_ratio_pr_percent": float(np.round(np.clip(pr_pct, 60.0, 95.0), 1)),
        "thermal_derating_loss_percent": float(np.round(np.clip(thermal_loss_pct, 0.5, 25.0), 1)),
        "reference_citation": "Kivambe et al. (2025) & Faiman Thermal Model",
        # --- Metadata periode aktual ---
        "period_days": period_days,
        "period_months": period_months,
        "months_in_data": months_in_data,           # [1, 2, ..., N] — nomor bulan dalam data
        # --- Breakdown bulanan (sesuai bulan aktual dalam data, bukan selalu 12) ---
        "monthly_yield_breakdown_kwh_m2": monthly_yield,
    }

