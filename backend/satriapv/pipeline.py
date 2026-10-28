"""
SATRIA-PV: Time-Aware Preprocessing Pipeline
Zero Look-Ahead Bias & Scaling Isolation
"""

import joblib
import pandas as pd
from sklearn.preprocessing import StandardScaler
from pathlib import Path


class DataPipeline:
    """Enforces zero look-ahead bias and isolated scaling transformation."""

    def __init__(self, scaler_type: str = "standard"):
        self.scaler = StandardScaler()
        self.is_fitted = False

    def chronological_split(
        self, df: pd.DataFrame, train_ratio: float = 0.7
    ) -> tuple[pd.DataFrame, pd.DataFrame]:
        """Strict chronological split on monotonic datetime index."""
        df_sorted = df.sort_index(ascending=True)
        split_idx = int(len(df_sorted) * train_ratio)
        train_df = df_sorted.iloc[:split_idx].copy()
        test_df = df_sorted.iloc[split_idx:].copy()
        return train_df, test_df

    def fit_transform_features(
        self,
        train_df: pd.DataFrame,
        test_df: pd.DataFrame,
        feature_cols: list[str],
        target_col: str,
    ):
        """Fit scaler ONLY on train_df; transform test_df."""
        X_train = self.scaler.fit_transform(train_df[feature_cols])
        X_test = self.scaler.transform(test_df[feature_cols])
        y_train = train_df[target_col].values
        y_test = test_df[target_col].values
        self.is_fitted = True
        return X_train, y_train, X_test, y_test

    def transform(self, df: pd.DataFrame, feature_cols: list[str] | None = None):
        """Transform new inference dataset using pre-fitted scaler."""
        if not self.is_fitted:
            raise ValueError("Pipeline scaler has not been fitted yet!")
        if feature_cols is not None:
            return self.scaler.transform(df[feature_cols])
        return self.scaler.transform(df)

    def save(self, filepath: Path | str):
        """Persist scaler state."""
        joblib.dump(self.scaler, filepath)

    def load(self, filepath: Path | str):
        """Load persisted scaler state."""
        self.scaler = joblib.load(filepath)
        self.is_fitted = True
