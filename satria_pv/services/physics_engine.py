"""
SATRIA-PV: Physics Engine Module
Perhitungan Model Termal Faiman (Persamaan 2.1-2.2), SZA Astronomis,
Kinetika Degradasi Fototermal Arrhenius (Persamaan 2.3),
Peluruhan Daya Eksponensial (Persamaan 2.4-2.5), dan Energy Yield.
"""

from dataclasses import asdict, dataclass
from typing import Any, Dict, Optional
import numpy as np
import pandas as pd

# Parameter Fisis Default Literatur untuk Modul PV Silikon
FAIMAN_U0: float = 25.0
FAIMAN_U1: float = 6.84

# Parameter Termodinamika & Kinetika Arrhenius
BOLTZMANN_EV: float = 8.617333262145e-5  # eV / K
ACTIVATION_ENERGY_EV: float = 0.45       # Energi aktivasi disosiasi ikatan Si-H (eV)
FREQ_FACTOR_A: float = 1.25e7            # Faktor frekuensi Arrhenius (%/tahun) terkalibrasi tropis
UV_EXPONENT_P: float = 1.0               # Eksponen daya dosis UV (p) pada SHJ
RH_EXPONENT_Q: float = 0.5               # Eksponen kelembapan relatif efektif (q)


@dataclass
class PhysicsParams:
    """Parameter model Faiman dan Arrhenius yang dapat dikonfigurasi."""

    faiman_u0: float = FAIMAN_U0
    faiman_u1: float = FAIMAN_U1
    activation_energy_ev: float = ACTIVATION_ENERGY_EV
    freq_factor_a: float = FREQ_FACTOR_A
    uv_exponent_p: float = UV_EXPONENT_P
    rh_exponent_q: float = RH_EXPONENT_Q
    calibration_source: str = "Simulasi Parameter Literatur"

    def to_dict(self) -> Dict[str, Any]:
        return asdict(self)


def compute_solar_zenith_angle(
    timestamps: pd.DatetimeIndex | np.ndarray,
    latitude: float = -2.5,
    longitude: float = 118.0,
) -> np.ndarray:
    """
    Hitung Solar Zenith Angle (SZA, derajat) secara astronomis menggunakan
    deklinasi surya, equation of time, dan sudut jam lokal.
    """
    if isinstance(timestamps, pd.DatetimeIndex):
        doy = timestamps.day_of_year.to_numpy(dtype=float)
        local_hour = (
            timestamps.hour.to_numpy(dtype=float)
            + timestamps.minute.to_numpy(dtype=float) / 60.0
        )
    else:
        dt = pd.to_datetime(timestamps)
        doy = dt.day_of_year.to_numpy(dtype=float)
        local_hour = dt.hour.to_numpy(dtype=float) + dt.minute.to_numpy(dtype=float) / 60.0

    # Jika data harian (jam selalu 00:00), evaluasi pada tengah hari lokal (12:00)
    if len(local_hour) > 0 and np.all(local_hour == 0.0):
        local_hour = np.full_like(local_hour, 12.0)

    gamma = 2.0 * np.pi * (doy - 1.0) / 365.0
    declination = (
        0.006918
        - 0.399912 * np.cos(gamma)
        + 0.070257 * np.sin(gamma)
        - 0.006758 * np.cos(2 * gamma)
        + 0.000907 * np.sin(2 * gamma)
        - 0.002697 * np.cos(3 * gamma)
        + 0.001480 * np.sin(3 * gamma)
    )
    eq_time_min = 229.18 * (
        0.000075
        + 0.001868 * np.cos(gamma)
        - 0.032077 * np.sin(gamma)
        - 0.014615 * np.cos(2 * gamma)
        - 0.040849 * np.sin(2 * gamma)
    )
    # Asumsi zona waktu WIB/WITA/WIT berdasar bujur Indonesia (kelipatan 15°)
    tz_meridian = round(longitude / 15.0) * 15.0
    solar_time_hour = local_hour + (4.0 * (longitude - tz_meridian) + eq_time_min) / 60.0
    hour_angle = np.radians(15.0 * (solar_time_hour - 12.0))

    lat_rad = np.radians(latitude)
    cos_sza = (
        np.sin(lat_rad) * np.sin(declination)
        + np.cos(lat_rad) * np.cos(declination) * np.cos(hour_angle)
    )
    cos_sza = np.clip(cos_sza, -1.0, 1.0)
    return np.degrees(np.arccos(cos_sza))


def compute_faiman_module_temp(
    ta: np.ndarray | pd.Series,
    ghi: np.ndarray | pd.Series,
    wind_speed: np.ndarray | pd.Series,
    u0: float = FAIMAN_U0,
    u1: float = FAIMAN_U1,
) -> np.ndarray:
    """
    Model Termal Faiman (Persamaan 2.1):
    Tm = Ta + GHI / (U0 + U1 * v)
    """
    v = np.maximum(np.asarray(wind_speed, dtype=float), 0.1)
    g = np.maximum(np.asarray(ghi, dtype=float), 0.0)
    t = np.asarray(ta, dtype=float)
    return t + (g / (u0 + u1 * v))


def fit_faiman_linear_diagnostics(
    ta: np.ndarray | pd.Series,
    ghi: np.ndarray | pd.Series,
    wind_speed: np.ndarray | pd.Series,
    tm: np.ndarray | pd.Series,
    u0: float = FAIMAN_U0,
    u1: float = FAIMAN_U1,
) -> Dict[str, float]:
    """
    Bentuk linier Model Faiman (Persamaan 2.2):
    Delta_T = Tm - Ta vs GHI / (U0 + U1 * v) pada kondisi siang hari (GHI > 50 W/m2).
    """
    g = np.asarray(ghi, dtype=float)
    v = np.maximum(np.asarray(wind_speed, dtype=float), 0.1)
    dt = np.asarray(tm, dtype=float) - np.asarray(ta, dtype=float)
    mask = g > 50.0
    if np.sum(mask) < 3:
        return {"linear_slope": 1.0, "linear_intercept": 0.0, "daytime_samples": int(np.sum(mask))}
    x = g[mask] / (u0 + u1 * v[mask])
    y = dt[mask]
    slope, intercept = np.polyfit(x, y, 1)
    return {
        "linear_slope": round(float(slope), 4),
        "linear_intercept": round(float(intercept), 4),
        "daytime_samples": int(np.sum(mask)),
    }


def compute_arrhenius_degradation_rate(
    tm_celsius: np.ndarray | pd.Series,
    uv_b: np.ndarray | pd.Series,
    rh: Optional[np.ndarray | pd.Series] = None,
    activation_energy_ev: float = ACTIVATION_ENERGY_EV,
    freq_factor_a: float = FREQ_FACTOR_A,
    uv_exponent_p: float = UV_EXPONENT_P,
    rh_exponent_q: float = RH_EXPONENT_Q,
) -> np.ndarray:
    """
    Kinetika Degradasi UVID & Fototermal Arrhenius (Persamaan 2.3):
    k = A * (D_UV)^p * (RH_eff)^q * exp(-Ea / (kB * Tm_Kelvin))
    """
    tm_k = np.asarray(tm_celsius, dtype=float) + 273.15
    uv = np.maximum(np.asarray(uv_b, dtype=float), 0.0)
    uv_term = np.power(uv, uv_exponent_p)

    if rh is None:
        rh_term = 1.0
    else:
        rh_eff = np.clip(np.asarray(rh, dtype=float) / 100.0, 0.01, 1.0)
        rh_term = np.power(rh_eff, rh_exponent_q)

    exponent = -activation_energy_ev / (BOLTZMANN_EV * tm_k)
    return freq_factor_a * uv_term * rh_term * np.exp(exponent)


def compute_power_decay_projection(
    unmitigated_plr_pct: float,
    prescribed_plr_pct: float,
    years: int = 25,
) -> Dict[str, Any]:
    """
    Persamaan 2.4 & 2.5: Peluruhan daya eksponensial orde pertama:
    P(t)/P0 = exp(-k * t) untuk rentang operasi 0 - 25 tahun.
    """
    k_unmit = max(0.001, float(unmitigated_plr_pct) / 100.0)
    k_presc = max(0.001, float(prescribed_plr_pct) / 100.0)
    year_axis = list(range(0, years + 1))
    unmit_ratio = [round(float(100.0 * np.exp(-k_unmit * t)), 2) for t in year_axis]
    presc_ratio = [round(float(100.0 * np.exp(-k_presc * t)), 2) for t in year_axis]
    return {
        "years": year_axis,
        "unmitigated_power_pct": unmit_ratio,
        "prescribed_power_pct": presc_ratio,
        "year_25_unmitigated_pct": unmit_ratio[-1],
        "year_25_prescribed_pct": presc_ratio[-1],
        "year_25_retention_gain_pct": round(presc_ratio[-1] - unmit_ratio[-1], 2),
    }


def compute_arrhenius_curve_data(
    params: Optional[PhysicsParams] = None,
    mean_uvb: float = 1.5,
    mean_rh: float = 75.0,
    tm_min: float = 20.0,
    tm_max: float = 85.0,
    n_points: int = 80,
) -> Dict[str, Any]:
    """
    Menghasilkan kurva eksponensial teoretis Model Arrhenius k(Tm) (Persamaan 2.3)
    pada rentang temperatur modul 20°C - 85°C beserta transformasi Plot Arrhenius
    (1000 / Tm_K vs ln(k_normalized)) untuk verifikasi linearitas termodinamika.
    """
    cfg = params or PhysicsParams()
    tm_grid = np.linspace(tm_min, tm_max, n_points)
    tm_kelvin = tm_grid + 273.15
    inv_t_1000 = 1000.0 / tm_kelvin

    uv_mid = max(float(mean_uvb), 0.5)
    uv_low = max(0.25, uv_mid * 0.5)
    uv_high = max(1.0, uv_mid * 1.6)
    rh_val = float(np.clip(mean_rh, 10.0, 100.0))

    k_low = compute_arrhenius_degradation_rate(
        tm_grid, np.full_like(tm_grid, uv_low), np.full_like(tm_grid, rh_val),
        cfg.activation_energy_ev, cfg.freq_factor_a, cfg.uv_exponent_p, cfg.rh_exponent_q,
    )
    k_mid = compute_arrhenius_degradation_rate(
        tm_grid, np.full_like(tm_grid, uv_mid), np.full_like(tm_grid, rh_val),
        cfg.activation_energy_ev, cfg.freq_factor_a, cfg.uv_exponent_p, cfg.rh_exponent_q,
    )
    k_high = compute_arrhenius_degradation_rate(
        tm_grid, np.full_like(tm_grid, uv_high), np.full_like(tm_grid, rh_val),
        cfg.activation_energy_ev, cfg.freq_factor_a, cfg.uv_exponent_p, cfg.rh_exponent_q,
    )

    uv_term_mid = max(uv_mid, 1e-9) ** cfg.uv_exponent_p
    rh_term_mid = (np.clip(rh_val / 100.0, 0.01, 1.0)) ** cfg.rh_exponent_q
    k_thermal_only = np.maximum(k_mid / (uv_term_mid * rh_term_mid), 1e-30)

    return {
        "tm_c": [round(float(x), 2) for x in tm_grid],
        "inv_t_1000": [round(float(x), 4) for x in inv_t_1000],
        "uv_low": round(uv_low, 3),
        "uv_mid": round(uv_mid, 3),
        "uv_high": round(uv_high, 3),
        "rh_pct": round(rh_val, 1),
        "k_low": [float(f"{v:.6g}") for v in k_low],
        "k_mid": [float(f"{v:.6g}") for v in k_mid],
        "k_high": [float(f"{v:.6g}") for v in k_high],
        "ln_k_thermal": [round(float(np.log(v)), 4) for v in k_thermal_only],
    }


def enrich_physics_features(
    df: pd.DataFrame,
    latitude: float = -2.5,
    longitude: float = 118.0,
    params: Optional[PhysicsParams] = None,
) -> pd.DataFrame:
    """
    Menambahkan fitur berbasis fisika ke dalam DataFrame meteorologi:
    - Tm_Faiman: Temperatur modul operasional (°C) [Persamaan 2.1]
    - RH_eff: Kelembapan relatif efektif (0-1)
    - Degradation_Rate_k: Laju degradasi kinetik Arrhenius [Persamaan 2.3]
    - Cumulative_UV_Dose: Akumulasi dosis foton UV-B (MJ/m2)
    - Delta_Rs: Kenaikan resistansi seri (Ohm.cm2)
    - SZA: Sudut zenit surya astronomis (derajat)
    - is_daytime: Isolasi periode siang vs malam (GHI > 0 dan SZA < 90°)
    - Target_PLR: Laju degradasi daya unmitigated (%/tahun)
    """
    cfg = params or PhysicsParams()
    df_out = df.copy()

    # Sanitasi batas fisis dasar
    df_out["GHI"] = np.maximum(0.0, df_out["GHI"].astype(float))
    df_out["UV_B"] = np.maximum(0.0, df_out["UV_B"].astype(float))
    df_out["RH"] = np.clip(df_out["RH"].astype(float), 0.0, 100.0)
    df_out["wind_speed"] = np.maximum(0.1, df_out["wind_speed"].astype(float))
    df_out["RH_eff"] = df_out["RH"] / 100.0

    # 1. Temperatur Modul Faiman (Persamaan 2.1)
    df_out["Tm_Faiman"] = compute_faiman_module_temp(
        df_out["Ta"],
        df_out["GHI"],
        df_out["wind_speed"],
        u0=cfg.faiman_u0,
        u1=cfg.faiman_u1,
    )

    # 2. Laju kinetika degradasi Arrhenius lengkap (Persamaan 2.3)
    df_out["Degradation_Rate_k"] = compute_arrhenius_degradation_rate(
        df_out["Tm_Faiman"],
        df_out["UV_B"],
        rh=df_out["RH"],
        activation_energy_ev=cfg.activation_energy_ev,
        freq_factor_a=cfg.freq_factor_a,
        uv_exponent_p=cfg.uv_exponent_p,
        rh_exponent_q=cfg.rh_exponent_q,
    )

    # 3. Dosis UV terakumulasi (MJ/m2) & kenaikan resistansi seri ternormalisasi
    df_out["Cumulative_UV_Dose"] = (df_out["UV_B"] * 0.0036).cumsum()
    a_ref = max(cfg.freq_factor_a, 1e-12)
    df_out["Delta_Rs"] = (df_out["Degradation_Rate_k"] / a_ref).cumsum() * 2.625e-11

    # 4. Solar Zenith Angle (SZA) astronomis & isolasi malam hari
    if isinstance(df_out.index, pd.DatetimeIndex):
        df_out["SZA"] = compute_solar_zenith_angle(
            df_out.index, latitude=latitude, longitude=longitude
        )
    else:
        hours = df_out["hour"] if "hour" in df_out.columns else (np.arange(len(df_out)) % 24)
        zenith_rad = np.pi / 2.0 - np.maximum(0.0, np.sin(np.pi * (hours - 6) / 12.0)) * (np.pi / 2.0)
        df_out["SZA"] = np.degrees(zenith_rad)

    df_out["is_daytime"] = (df_out["GHI"] > 0.0) & (df_out["SZA"] < 90.0)

    # 5. Target Unmitigated Power Loss Rate (PLR % / tahun)
    k = df_out["Degradation_Rate_k"].values
    tm = df_out["Tm_Faiman"].values
    rh_eff = df_out["RH_eff"].values

    k_day = k[k > 0]
    k_ref = float(np.mean(k_day)) if len(k_day) > 0 else 1e-11
    k_norm = np.clip(k / (k_ref + 1e-15), 0.0, 4.0)

    thermal_stress = np.maximum(0.0, (tm - 25.0) / 35.0)
    humidity_stress = np.clip(rh_eff, 0.0, 1.0)
    combined_stress = 0.65 * k_norm + 0.25 * thermal_stress + 0.10 * humidity_stress

    base_plr = 1.25
    plr_scaled = base_plr + 0.60 * combined_stress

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
    Estimasi Output Energi Listrik (Energy Yield Prediction) berbasis parameter iklim dan model termal.
    """
    g = np.maximum(0.0, df["GHI"].values)
    tm = df["Tm_Faiman"].values if "Tm_Faiman" in df.columns else df["Ta"].values

    if isinstance(df.index, pd.DatetimeIndex) and len(df) > 1:
        dt_hours = max(1.0, float((df.index[1] - df.index[0]).total_seconds() / 3600.0))
    else:
        dt_hours = 24.0 if len(df) <= 400 else 1.0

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

    pce_adapted = float(prescriptive_recipe.get("target_pce_percent", 18.48)) / 100.0
    plr_adapted = float(prescriptive_recipe.get("estimated_plr_percent_per_year", 1.35)) / 100.0
    gamma_t_shj = -0.0026

    pce_base = 0.176
    plr_base = max(float(unmitigated_plr) / 100.0, 0.0185)
    gamma_t_base = -0.0035

    bos_efficiency = 0.88

    eta_pv_adapted = np.maximum(0.02, pce_adapted * (1.0 + gamma_t_shj * (tm - 25.0)))
    eta_pv_base = np.maximum(0.02, pce_base * (1.0 + gamma_t_base * (tm - 25.0)))

    deg_factor_adapted = max(0.5, 1.0 - plr_adapted * 0.5)
    deg_factor_base = max(0.5, 1.0 - plr_base * 0.5)

    ey_adapted_steps = (g / 1000.0) * eta_pv_adapted * bos_efficiency * deg_factor_adapted * dt_hours
    ey_base_steps = (g / 1000.0) * eta_pv_base * bos_efficiency * deg_factor_base * dt_hours

    total_adapted = float(np.sum(ey_adapted_steps))
    total_base = float(np.sum(ey_base_steps))
    saved_energy = max(0.0, total_adapted - total_base)

    total_kwp = float(np.round(total_adapted / (pce_adapted + 1e-9), 1))
    base_kwp = float(np.round(total_base / (pce_base + 1e-9), 1))
    saved_kwp = float(np.round(max(0.0, total_kwp - base_kwp), 1))

    e_ideal_adapted = np.sum((g / 1000.0) * pce_adapted * bos_efficiency * dt_hours)
    e_actual_thermal = np.sum((g / 1000.0) * eta_pv_adapted * bos_efficiency * dt_hours)
    thermal_loss_pct = (
        float(((e_ideal_adapted - e_actual_thermal) / (e_ideal_adapted + 1e-9)) * 100.0)
        if e_ideal_adapted > 0 else 6.8
    )

    e_stc_unweighted = np.sum((g / 1000.0) * pce_adapted * dt_hours)
    pr_pct = (
        float((np.sum(ey_adapted_steps) / (e_stc_unweighted + 1e-9)) * 100.0)
        if e_stc_unweighted > 0 else 82.4
    )

    if isinstance(df.index, pd.DatetimeIndex) and period_months > 0:
        df_temp = pd.DataFrame({"ey": ey_adapted_steps, "ey_base": ey_base_steps}, index=df.index)
        monthly_group = df_temp.groupby(df_temp.index.to_period("M"))["ey"].sum()
        monthly_yield = [float(np.round(val, 2)) for val in monthly_group.values]
        period_months = len(monthly_yield)
        months_in_data = [int(p.month) for p in monthly_group.index]
    else:
        season_weights = np.array([
            0.077, 0.073, 0.081, 0.084, 0.091, 0.089,
            0.090, 0.094, 0.092, 0.087, 0.078, 0.069,
        ])
        season_weights = season_weights / season_weights.sum()
        monthly_yield = [
            float(np.round(total_adapted * (w / 12 * period_months), 2))
            for w in np.resize(season_weights, period_months)
        ]

    return {
        "annual_energy_yield_kwh_m2": float(np.round(total_adapted, 2)),
        "total_energy_yield_kwh_m2": float(np.round(total_adapted, 2)),
        "baseline_unadapted_yield_kwh_m2": float(np.round(total_base, 2)),
        "saved_energy_via_prescription_kwh_m2": float(np.round(saved_energy, 2)),
        "annual_energy_yield_kwh_kwp": total_kwp,
        "total_energy_yield_kwh_kwp": total_kwp,
        "baseline_unadapted_yield_kwh_kwp": base_kwp,
        "saved_energy_via_prescription_kwh_kwp": saved_kwp,
        "performance_ratio_pr_percent": float(np.round(np.clip(pr_pct, 60.0, 95.0), 1)),
        "thermal_derating_loss_percent": float(np.round(np.clip(thermal_loss_pct, 0.5, 25.0), 1)),
        "reference_citation": "Kivambe et al. (2025) & Faiman Thermal Model",
        "period_days": period_days,
        "period_months": period_months,
        "months_in_data": months_in_data,
        "monthly_yield_breakdown_kwh_m2": monthly_yield,
    }
