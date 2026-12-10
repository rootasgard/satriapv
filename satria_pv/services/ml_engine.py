"""
SATRIA-PV: Machine Learning & Prescriptive Material Engine
Chronological Split 70/30 Tanpa Data Leakage (56% Inner Train / 14% Inner Val / 30% Holdout),
Seleksi Fitur (Pearson & RFECV), Benchmark 5 Model (Arrhenius, XGBoost, LightGBM, TabNet, Ensemble),
dan Matriks Kandidat Desain TCO (Tabel 3.2 Proposal).
"""

from typing import Any, Dict, List, Optional, Tuple
import numpy as np
import pandas as pd
from sklearn.feature_selection import RFECV
from sklearn.linear_model import Ridge
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score
from sklearn.model_selection import TimeSeriesSplit
from sklearn.preprocessing import StandardScaler
import xgboost as xgb
import lightgbm as lgb
import optuna

from satria_pv.services.tabnet_regressor import LightweightTabNetRegressor

optuna.logging.set_verbosity(optuna.logging.WARNING)

FEATURE_COLS = [
    "GHI",
    "Ta",
    "RH",
    "wind_speed",
    "UV_B",
    "Tm_Faiman",
    "Degradation_Rate_k",
    "Cumulative_UV_Dose",
    "SZA",
]


class MLEngine:
    """Manajer pelatihan Machine Learning on-demand anti-leakage dan preskripsi material SHJ."""

    def __init__(self):
        self.scaler = StandardScaler()
        self.model = None
        self.model_b = None
        self.model_tabnet = None
        self.model_arrhenius = None
        self.ensemble_weights: Dict[str, float] = {}
        self.validation_actual: List[float] = []
        self.validation_predicted: List[float] = []
        self.holdout_X_scaled: Optional[np.ndarray] = None
        self.train_X_scaled: Optional[np.ndarray] = None
        self.bias_offset: float = 0.0

    def chronological_split(
        self, df: pd.DataFrame, train_ratio: float = 0.70
    ) -> Tuple[pd.DataFrame, pd.DataFrame]:
        """Pembagian data runtun waktu kronologis 70/30 tanpa data leakage."""
        n = len(df)
        split_idx = max(10, int(n * train_ratio))
        return df.iloc[:split_idx].copy(), df.iloc[split_idx:].copy()

    def predict_ensemble(self, X_scaled: np.ndarray) -> np.ndarray:
        """Prediksi menggunakan Two-Stage Calibrated Ensemble pada fitur terskalakan."""
        preds_a = self.model.predict(X_scaled)
        preds_b = self.model_b.predict(X_scaled)
        preds_t = self.model_tabnet.predict(X_scaled)
        w_a = self.ensemble_weights.get("xgboost_wA", 0.4)
        w_b = self.ensemble_weights.get("lightgbm_wB", 0.35)
        w_t = self.ensemble_weights.get("tabnet_wC", 0.25)
        return (w_a * preds_a + w_b * preds_b + w_t * preds_t) + self.bias_offset

    @staticmethod
    def _compute_metrics(y_true: np.ndarray, y_pred: np.ndarray) -> Dict[str, Any]:
        r2 = None if len(y_true) < 2 or np.all(y_true == y_true[0]) else float(r2_score(y_true, y_pred))
        mae = float(mean_absolute_error(y_true, y_pred))
        rmse = float(np.sqrt(mean_squared_error(y_true, y_pred)))
        return {
            "r2_score": round(r2, 4) if r2 is not None else None,
            "mae": round(mae, 6),
            "rmse": round(rmse, 6),
        }

    def compute_feature_selection(self, train_val_df: pd.DataFrame) -> Dict[str, Any]:
        """
        Seleksi fitur menggunakan Korelasi Pearson dan RFECV (TimeSeriesSplit)
        secara eksklusif pada partisi training 70% agar bebas data leakage.
        """
        X_raw = train_val_df[FEATURE_COLS].values
        y = train_val_df["Target_PLR"].values

        pearson_list = []
        for idx, col in enumerate(FEATURE_COLS):
            col_vals = X_raw[:, idx]
            if np.std(col_vals) < 1e-12 or np.std(y) < 1e-12:
                corr = 0.0
            else:
                corr = float(np.corrcoef(col_vals, y)[0, 1])
            pearson_list.append({"feature": col, "pearson_r": round(corr, 4)})

        selected_features = list(FEATURE_COLS)
        rankings = {col: 1 for col in FEATURE_COLS}
        try:
            n_splits = 3 if len(train_val_df) >= 60 else 2
            tscv = TimeSeriesSplit(n_splits=n_splits)
            scaler_fs = StandardScaler()
            X_scaled = scaler_fs.fit_transform(X_raw)
            selector = RFECV(
                estimator=xgb.XGBRegressor(
                    n_estimators=30, max_depth=3, learning_rate=0.1, random_state=42, n_jobs=1
                ),
                step=1,
                cv=tscv,
                scoring="neg_mean_squared_error",
                min_features_to_select=3,
            )
            selector.fit(X_scaled, y)
            selected_features = [
                col for col, keep in zip(FEATURE_COLS, selector.support_) if keep
            ]
            rankings = {
                col: int(rank) for col, rank in zip(FEATURE_COLS, selector.ranking_)
            }
        except Exception:
            pass

        return {
            "method": "Pearson Correlation & RFECV (TimeSeriesSplit, 70% Train Only)",
            "pearson_correlations": sorted(
                pearson_list, key=lambda item: abs(item["pearson_r"]), reverse=True
            ),
            "rfecv_selected_features": selected_features,
            "rfecv_rankings": rankings,
        }

    def train_on_demand(
        self,
        df_engineered: pd.DataFrame,
        n_trials: int = 5,
        bmkg_calibration_offset: Optional[float] = None,
        bmkg_calibration_note: Optional[str] = None,
    ) -> Tuple[Dict[str, Any], Dict[str, Any]]:
        """
        Melakukan pelatihan model on-demand tanpa data leakage:
        - 70% train_val_df dipecah menjadi 56% inner_train + 14% inner_val untuk Optuna & stacking.
        - 30% holdout_df murni tidak tersentuh hingga evaluasi akhir Tabel 3.1.
        """
        train_val_df, holdout_df = self.chronological_split(df_engineered, train_ratio=0.70)
        inner_split = max(8, int(len(train_val_df) * 0.80))
        inner_train_df = train_val_df.iloc[:inner_split].copy()
        inner_val_df = train_val_df.iloc[inner_split:].copy()
        if inner_val_df.empty:
            inner_val_df = train_val_df.iloc[-max(2, len(train_val_df) // 5):].copy()

        inner_scaler = StandardScaler()
        X_in_tr = inner_scaler.fit_transform(inner_train_df[FEATURE_COLS].values)
        y_in_tr = inner_train_df["Target_PLR"].values
        X_in_val = inner_scaler.transform(inner_val_df[FEATURE_COLS].values)
        y_in_val = inner_val_df["Target_PLR"].values

        X_train = self.scaler.fit_transform(train_val_df[FEATURE_COLS].values)
        y_train = train_val_df["Target_PLR"].values
        X_holdout = self.scaler.transform(holdout_df[FEATURE_COLS].values)
        y_holdout = holdout_df["Target_PLR"].values

        self.train_X_scaled = X_train
        self.holdout_X_scaled = X_holdout

        feature_selection = self.compute_feature_selection(train_val_df)

        def objective_xgb(trial):
            params = {
                "n_estimators": trial.suggest_int("n_estimators", 40, 100),
                "max_depth": trial.suggest_int("max_depth", 3, 6),
                "learning_rate": trial.suggest_float("learning_rate", 0.03, 0.20, log=True),
                "subsample": trial.suggest_float("subsample", 0.7, 1.0),
                "random_state": 42,
                "n_jobs": 1,
            }
            clf = xgb.XGBRegressor(**params)
            clf.fit(X_in_tr, y_in_tr)
            preds = clf.predict(X_in_val)
            return mean_squared_error(y_in_val, preds)

        # Dynamic TPE sampler (seed=None) so repeated user training runs explore fresh trials
        study_xgb = optuna.create_study(
            direction="minimize",
            sampler=optuna.samplers.TPESampler(),
        )
        study_xgb.optimize(objective_xgb, n_trials=n_trials)
        best_xgb_params = dict(study_xgb.best_params)
        best_xgb_params["random_state"] = 42
        best_xgb_params["n_jobs"] = 1

        optuna_trials_history = [
            {
                "trial": t.number + 1,
                "n_estimators": t.params.get("n_estimators"),
                "max_depth": t.params.get("max_depth"),
                "learning_rate": round(float(t.params.get("learning_rate", 0.0)), 4),
                "subsample": round(float(t.params.get("subsample", 1.0)), 3),
                "val_mse": round(float(t.value), 6) if t.value is not None else None,
            }
            for t in study_xgb.trials
        ]

        inner_xgb = xgb.XGBRegressor(**best_xgb_params)
        inner_xgb.fit(
            X_in_tr,
            y_in_tr,
            eval_set=[(X_in_tr, y_in_tr), (X_in_val, y_in_val)],
            verbose=False,
        )
        in_preds_a = inner_xgb.predict(X_in_val)
        mse_in_a = mean_squared_error(y_in_val, in_preds_a)

        best_lgb_params = {
            "n_estimators": max(40, best_xgb_params.get("n_estimators", 60)),
            "num_leaves": 15,
            "learning_rate": float(best_xgb_params.get("learning_rate", 0.08)),
            "subsample": 0.85,
            "random_state": 42,
            "verbosity": -1,
            "n_jobs": 1,
        }
        inner_lgb = lgb.LGBMRegressor(**best_lgb_params)
        inner_lgb.fit(X_in_tr, y_in_tr)
        in_preds_b = inner_lgb.predict(X_in_val)
        mse_in_b = mean_squared_error(y_in_val, in_preds_b)

        inner_tabnet = LightweightTabNetRegressor(random_state=42)
        inner_tabnet.fit(X_in_tr, y_in_tr)
        in_preds_t = inner_tabnet.predict(X_in_val)
        mse_in_t = mean_squared_error(y_in_val, in_preds_t)

        inv_a = 1.0 / (mse_in_a + 1e-9)
        inv_b = 1.0 / (mse_in_b + 1e-9)
        inv_t = 1.0 / (mse_in_t + 1e-9)
        inv_sum = inv_a + inv_b + inv_t
        w_a = round(float(inv_a / inv_sum), 3)
        w_b = round(float(inv_b / inv_sum), 3)
        w_t = round(max(0.0, 1.0 - w_a - w_b), 3)
        self.ensemble_weights = {
            "xgboost_wA": w_a,
            "lightgbm_wB": w_b,
            "tabnet_wC": w_t,
            "nasa_submodel_wA": w_a,
            "openmeteo_submodel_wB": w_b,
        }

        in_ensemble = w_a * in_preds_a + w_b * in_preds_b + w_t * in_preds_t

        if bmkg_calibration_offset is not None:
            self.bias_offset = float(bmkg_calibration_offset)
            bmkg_status = bmkg_calibration_note or "Terkalibrasi Ground-Truth In-Situ BMKG"
        else:
            self.bias_offset = float(np.mean(y_in_val - in_ensemble)) * 0.15
            bmkg_status = "Kalibrasi Residual Sub-Validasi Internal (Tanpa Overlap BMKG)"

        self.model_arrhenius = Ridge(alpha=1.0, random_state=42)
        arr_cols = [5, 6, 2]
        self.model_arrhenius.fit(X_train[:, arr_cols], y_train)

        self.model = xgb.XGBRegressor(**best_xgb_params)
        self.model.fit(X_train, y_train, verbose=False)

        self.model_b = lgb.LGBMRegressor(**best_lgb_params)
        self.model_b.fit(X_train, y_train)

        self.model_tabnet = LightweightTabNetRegressor(random_state=42)
        self.model_tabnet.fit(X_train, y_train)

        preds_arr = self.model_arrhenius.predict(X_holdout[:, arr_cols])
        preds_xgb = self.model.predict(X_holdout)
        preds_lgb = self.model_b.predict(X_holdout)
        preds_tab = self.model_tabnet.predict(X_holdout)
        preds_ens = (w_a * preds_xgb + w_b * preds_lgb + w_t * preds_tab) + self.bias_offset

        self.validation_actual = y_holdout.tolist()
        self.validation_predicted = preds_ens.tolist()

        model_comparison_table = [
            {"model": "Arrhenius (Kalibrasi Fisika)", "split": "Holdout 30%", **self._compute_metrics(y_holdout, preds_arr)},
            {"model": "XGBoost (Optuna TPE)", "split": "Holdout 30%", **self._compute_metrics(y_holdout, preds_xgb)},
            {"model": "LightGBM (Leaf-wise)", "split": "Holdout 30%", **self._compute_metrics(y_holdout, preds_lgb)},
            {"model": self.model_tabnet.backend_name, "split": "Holdout 30%", **self._compute_metrics(y_holdout, preds_tab)},
            {"model": "Two-Stage Calibrated Ensemble", "split": "Holdout 30%", **self._compute_metrics(y_holdout, preds_ens)},
        ]

        ens_metrics = model_comparison_table[-1]

        evals = inner_xgb.evals_result()
        val_rmse_series = evals.get("validation_1", {}).get("rmse", []) or evals.get("validation_0", {}).get("rmse", [])
        if val_rmse_series:
            num_points = max(1, min(n_trials, len(val_rmse_series)))
            indices = np.unique(np.linspace(0, len(val_rmse_series) - 1, num=num_points, dtype=int))
            loss_history = [float(np.round(val_rmse_series[idx], 4)) for idx in indices]
        else:
            loss_history = [float(np.round(ens_metrics["rmse"], 4))]

        training_metrics = {
            "model_name": "Two-Stage Calibrated Ensemble (XGBoost + LightGBM + TabNet)",
            "model_architecture": "Two-Stage Calibrated Ensemble (XGBoost + LightGBM + TabNet)",
            "ensemble_weights": self.ensemble_weights,
            "bmkg_site_adaptation_status": bmkg_status,
            "best_xgb_params": {
                "n_estimators": best_xgb_params.get("n_estimators"),
                "max_depth": best_xgb_params.get("max_depth"),
                "learning_rate": round(float(best_xgb_params.get("learning_rate", 0.0)), 4),
                "subsample": round(float(best_xgb_params.get("subsample", 1.0)), 3),
            },
            "optuna_trials_history": optuna_trials_history,
            "split_protocol": {
                "inner_train_rows": len(inner_train_df),
                "inner_val_rows": len(inner_val_df),
                "holdout_test_rows": len(holdout_df),
                "leakage_free": True,
            },
            "r2_score": ens_metrics["r2_score"],
            "mae": ens_metrics["mae"],
            "rmse": ens_metrics["rmse"],
            "loss_history": loss_history,
            "model_comparison_table": model_comparison_table,
            "feature_selection": feature_selection,
        }

        mean_unmitigated_plr = float(np.mean(preds_ens))
        mean_uvb = float(df_engineered["UV_B"].mean())
        peak_tm = float(df_engineered["Tm_Faiman"].max())
        prescriptive_recipe = self._generate_prescription(mean_unmitigated_plr, mean_uvb, peak_tm)
        return training_metrics, prescriptive_recipe

    def _generate_prescription(
        self, unmitigated_plr: float, mean_uvb: float, peak_tm: float
    ) -> Dict[str, Any]:
        """
        Menghasilkan preskripsi fisik material sel surya SHJ yang site-adaptive
        secara kontinu sesuai stres iklim lokasi dan prediksi PLR ensemble.
        """
        stress_idx = float(
            np.clip(
                0.55 * ((unmitigated_plr - 1.10) / 0.70)
                + 0.25 * ((peak_tm - 42.0) / 22.0)
                + 0.20 * (mean_uvb / 0.45),
                0.0,
                1.0,
            )
        )
        zno_buffer_thickness = int(round(8 + stress_idx * 6))  # 8 - 14 nm
        total_tco_thickness = int(round(75 - stress_idx * 6))  # 69 - 75 nm
        boron_doping = round(1.6 + stress_idx * 0.6, 2)        # 1.60 - 2.20 %
        indium_saving = round((zno_buffer_thickness / total_tco_thickness) * 84.0, 1)
        target_pce = round(18.75 - stress_idx * 0.35, 2)       # 18.40 - 18.75 %
        estimated_plr = round(max(0.75, unmitigated_plr * (0.76 - 0.06 * stress_idx)), 2)

        return {
            "tco_structure": "ITO/ZnO/ITO Trilayer",
            "total_tco_thickness_nm": total_tco_thickness,
            "zno_buffer_thickness_nm": zno_buffer_thickness,
            "p_emitter_boron_doping_percent": boron_doping,
            "target_pce_percent": target_pce,
            "estimated_plr_percent_per_year": estimated_plr,
            "indium_saving_percent": indium_saving,
        }

    @staticmethod
    def generate_tco_candidates(prescribed_recipe: Dict[str, Any]) -> Dict[str, Any]:
        """
        Tabel 3.2 Proposal: Matriks perbandingan kandidat desain TCO beserta
        indikator terhitung dan batasan epistemik.
        """
        total_tco = prescribed_recipe.get("total_tco_thickness_nm", 70)
        zno = prescribed_recipe.get("zno_buffer_thickness_nm", 12)
        rem = max(20, total_tco - zno)
        top_ito = round(rem / 2, 1)
        bot_ito = round(rem - top_ito, 1)
        candidates = [
            {
                "candidate": "Baseline Single-Layer ITO (70 nm)",
                "stack_nm": "70 nm ITO / 0 nm ZnO",
                "indium_saving_pct": 0.0,
                "target_pce_pct": 17.60,
                "estimated_plr_pct_yr": 1.85,
                "trade_off": "Tanpa buffer UV; rentan kerusakan sputtering dan konsumsi Indium penuh.",
                "recommended": False,
            },
            {
                "candidate": "Trilayer Light-Stress (33.5 / 8 / 33.5 nm)",
                "stack_nm": "33.5 nm ITO / 8 nm ZnO / 33.5 nm ITO",
                "indium_saving_pct": 12.0,
                "target_pce_pct": 18.75,
                "estimated_plr_pct_yr": 0.98,
                "trade_off": "Transmisi optik tertinggi; proteksi UV memadai untuk daerah tropis sejuk.",
                "recommended": False,
            },
            {
                "candidate": "Trilayer Standard Kartal (31 / 10 / 31 nm)",
                "stack_nm": "31 nm ITO / 10 nm ZnO / 31 nm ITO",
                "indium_saving_pct": 13.5,
                "target_pce_pct": 18.62,
                "estimated_plr_pct_yr": 1.18,
                "trade_off": "Keseimbangan sheet resistance dan proteksi UV untuk dataran menengah.",
                "recommended": False,
            },
            {
                "candidate": f"Prescribed Site-Adaptive Trilayer ({top_ito:g} / {zno} / {bot_ito:g} nm)",
                "stack_nm": f"{top_ito:g} nm ITO / {zno} nm ZnO / {bot_ito:g} nm ITO",
                "indium_saving_pct": prescribed_recipe.get("indium_saving_percent", 14.0),
                "target_pce_pct": prescribed_recipe.get("target_pce_percent", 18.48),
                "estimated_plr_pct_yr": prescribed_recipe.get("estimated_plr_percent_per_year", 1.35),
                "trade_off": "Formulasi dinamis menyesuaikan stres UV-B, suhu modul Tm, dan prediksi PLR lokasi.",
                "recommended": True,
            },
        ]
        limitations = [
            {
                "finding": "Atribusi fitur SHAP/LIME pada variabel meteorologi",
                "action": "Gunakan untuk memprioritaskan mitigasi stres termal dan UV di lokasi PLTS.",
                "limitation": "Kepentingan prediktif statistik bukan bukti sebab-akibat kausal tanpa uji eksperimen laboratorium.",
            },
            {
                "finding": "Target PCE dan penghematan Indium struktur ITO/ZnO/ITO",
                "action": "Jadikan acuan awal rentang ketebalan fabrikasi magnetron sputtering dan simulasi OPAL-2.",
                "limitation": "Model ML tabular tidak menerima input parameter komposisi sputtering secara langsung; angka target mengacu pada kalibrasi literatur (Kartal et al., 2026).",
            },
            {
                "finding": "Mode simulasi fisis offline vs data reanalisis dan BMKG",
                "action": "Periksa label sumber data sebelum pelaporan hasil tesis.",
                "limitation": "Prediksi dari mode offline memakai sintesis iklim tropis terkalibrasi, bukan pengukuran sensor lapangan.",
            },
        ]
        return {"candidates": candidates, "epistemic_limitations": limitations}
