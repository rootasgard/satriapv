"""
SATRIA-PV: Machine Learning Ensemble Model Wrappers
"""

import numpy as np
import xgboost as xgb
import lightgbm as lgb
from sklearn.metrics import r2_score, mean_absolute_error, mean_squared_error
import joblib
from pathlib import Path


def evaluate_metrics(y_true: np.ndarray, y_pred: np.ndarray) -> dict:
    """Compute R^2, MAE, and RMSE metrics."""
    return {
        "r2": float(round(r2_score(y_true, y_pred), 4)),
        "mae": float(round(mean_absolute_error(y_true, y_pred), 4)),
        "rmse": float(round(np.sqrt(mean_squared_error(y_true, y_pred)), 4)),
    }


class EnsembleModel:
    """Weighted ensemble combining XGBoost and LightGBM."""

    def __init__(self, xgb_params: dict | None = None, lgb_params: dict | None = None):
        default_xgb = {
            "n_estimators": 350,
            "learning_rate": 0.05,
            "max_depth": 5,
            "subsample": 0.8,
            "colsample_bytree": 0.8,
            "random_state": 42,
            "verbosity": 0,
        }
        default_lgb = {
            "n_estimators": 350,
            "learning_rate": 0.05,
            "num_leaves": 31,
            "subsample": 0.8,
            "random_state": 42,
            "verbose": -1,
        }
        self.xgb_model = xgb.XGBRegressor(**(xgb_params or default_xgb))
        self.lgb_model = lgb.LGBMRegressor(**(lgb_params or default_lgb))
        self.weights = (0.5, 0.5)

    def fit(self, X: np.ndarray, y: np.ndarray):
        self.xgb_model.fit(X, y)
        self.lgb_model.fit(X, y)

    def predict(self, X: np.ndarray) -> np.ndarray:
        p_xgb = self.xgb_model.predict(X)
        p_lgb = self.lgb_model.predict(X)
        return self.weights[0] * p_xgb + self.weights[1] * p_lgb

    def save(self, output_dir: Path | str):
        path = Path(output_dir)
        path.mkdir(parents=True, exist_ok=True)
        joblib.dump(self.xgb_model, path / "best_xgboost.joblib")
        joblib.dump(self.lgb_model, path / "best_lightgbm.joblib")
        joblib.dump(self, path / "ensemble_model.joblib")

    @classmethod
    def load(cls, output_dir: Path | str):
        path = Path(output_dir)
        return joblib.load(path / "ensemble_model.joblib")

