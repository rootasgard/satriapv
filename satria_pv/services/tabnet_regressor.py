"""
SATRIA-PV: Lightweight TabNet Attentive Tabular Regressor
Implementasi arsitektur attentive sequential feature-selection berbasis sparsemax
(Arik & Pfister, 2021) yang ringan berbasis NumPy + Scikit-Learn, dengan dukungan
opsional pytorch_tabnet bila tersedia.
"""

from typing import Optional
import numpy as np
from sklearn.base import BaseEstimator, RegressorMixin
from sklearn.linear_model import Ridge
from sklearn.neural_network import MLPRegressor


def sparsemax(z: np.ndarray, axis: int = -1) -> np.ndarray:
    """Proyeksi Euclidean ke probability simplex (Martins & Astudillo, 2016)."""
    z = np.asarray(z, dtype=float)
    z_sorted = np.sort(z, axis=axis)[..., ::-1]
    k_range = np.arange(1, z.shape[axis] + 1, dtype=float)
    shape = [1] * z.ndim
    shape[axis] = -1
    k_range = k_range.reshape(shape)

    cumsum = np.cumsum(z_sorted, axis=axis)
    support = (1.0 + k_range * z_sorted) > cumsum
    k_z = np.sum(support, axis=axis, keepdims=True)
    k_z = np.maximum(k_z, 1)

    tau_sum = np.sum(np.where(support, z_sorted, 0.0), axis=axis, keepdims=True)
    tau = (tau_sum - 1.0) / k_z
    return np.maximum(0.0, z - tau)


class LightweightTabNetRegressor(BaseEstimator, RegressorMixin):
    """
    Regressor tabular berurutan dengan attention mask sparsemax per-step.
    Menggunakan mekanisme prior-scale relaxation (gamma) antar decision step
    sehingga tetap ringan untuk runtime Streamlit Cloud dan VPS tanpa PyTorch.
    """

    def __init__(
        self,
        n_steps: int = 3,
        gamma: float = 1.3,
        hidden_layer_sizes: tuple[int, ...] = (32, 16),
        max_iter: int = 500,
        random_state: int = 42,
    ):
        self.n_steps = n_steps
        self.gamma = gamma
        self.hidden_layer_sizes = hidden_layer_sizes
        self.max_iter = max_iter
        self.random_state = random_state
        self.step_models_: list[MLPRegressor] = []
        self.attention_weights_: list[np.ndarray] = []
        self.feature_importances_: Optional[np.ndarray] = None
        self.backend_name: str = "Lightweight TabNet (Sparsemax Attentive MLP)"

    def fit(self, X: np.ndarray, y: np.ndarray) -> "LightweightTabNetRegressor":
        X = np.asarray(X, dtype=float)
        y = np.asarray(y, dtype=float)
        n_samples, n_features = X.shape

        # Coba gunakan pytorch-tabnet resmi jika terpasang di environment pengguna
        try:
            from pytorch_tabnet.tab_model import TabNetRegressor  # type: ignore

            self._torch_model = TabNetRegressor(verbose=0, seed=self.random_state)
            self._torch_model.fit(
                X, y.reshape(-1, 1), max_epochs=50, patience=10, batch_size=min(256, max(16, n_samples // 4))
            )
            self.feature_importances_ = np.asarray(self._torch_model.feature_importances_, dtype=float)
            self.backend_name = "PyTorch TabNet (Official)"
            return self
        except Exception:
            self._torch_model = None

        self.step_models_ = []
        self.attention_weights_ = []
        prior = np.ones((n_samples, n_features), dtype=float)
        residual = y.copy()
        agg_importance = np.zeros(n_features, dtype=float)

        for step_idx in range(self.n_steps):
            # Attentive transformer linier terpandu korelasi residual + prior relaxation
            probe = Ridge(alpha=1.0, random_state=self.random_state)
            probe.fit(X * prior, residual)
            logits = np.abs(probe.coef_)[None, :] * prior
            mask = sparsemax(logits, axis=1)

            # Update prior agar fitur yang sudah dipakai mendapat relaksasi di langkah berikutnya
            prior = prior * np.maximum(0.05, self.gamma - mask)

            X_attended = X * mask
            step_net = MLPRegressor(
                hidden_layer_sizes=self.hidden_layer_sizes,
                activation="relu",
                solver="adam",
                alpha=0.01,
                max_iter=self.max_iter,
                tol=1e-3,
                n_iter_no_change=8,
                early_stopping=n_samples >= 40,
                random_state=self.random_state + step_idx,
            )
            step_net.fit(X_attended, residual)
            step_pred = step_net.predict(X_attended)
            residual = residual - step_pred

            self.step_models_.append(step_net)
            self.attention_weights_.append(np.abs(probe.coef_))
            agg_importance += np.mean(mask, axis=0)

        total_imp = float(np.sum(agg_importance)) + 1e-12
        self.feature_importances_ = agg_importance / total_imp
        return self

    def predict(self, X: np.ndarray) -> np.ndarray:
        X = np.asarray(X, dtype=float)
        if getattr(self, "_torch_model", None) is not None:
            return self._torch_model.predict(X).ravel()

        n_samples, n_features = X.shape
        prior = np.ones((n_samples, n_features), dtype=float)
        total_pred = np.zeros(n_samples, dtype=float)

        for step_net, w in zip(self.step_models_, self.attention_weights_):
            logits = np.abs(w)[None, :] * prior
            mask = sparsemax(logits, axis=1)
            prior = prior * np.maximum(0.05, self.gamma - mask)
            total_pred += step_net.predict(X * mask)

        return total_pred
