"""Feature engineering shared by training and serving.

Single source of truth: training scripts and the API both call these
functions, so a model always sees features computed the same way.
"""
from __future__ import annotations

import numpy as np
import pandas as pd

CATEGORICAL = ["commodity", "market", "country", "category"]
NUMERIC = [
    "month", "price", "price_lag_1", "price_lag_2", "price_lag_3",
    "pct_change_1", "pct_change_3",
    "rolling_mean_3", "rolling_std_3", "rolling_mean_6", "rolling_std_6", "zscore_6",
    "inflation_rate", "exchange_rate", "avg_temp", "rainfall_mm",
]
ALL_FEATURES = CATEGORICAL + NUMERIC
SERIES_KEYS = ["commodity", "market"]


def add_series_features(df: pd.DataFrame) -> pd.DataFrame:
    """Add lag / rolling features.

    Expects columns: date, commodity, market, price (+ optional context columns).
    Rows are grouped by (commodity, market) and sorted by date.
    """
    df = df.sort_values(SERIES_KEYS + ["date"]).reset_index(drop=True)
    g = df.groupby(SERIES_KEYS, sort=False)["price"]
    df["month"] = pd.to_datetime(df["date"]).dt.month
    for k in (1, 2, 3):
        df[f"price_lag_{k}"] = g.shift(k)
    df["pct_change_1"] = df["price"] / df["price_lag_1"] - 1
    df["pct_change_3"] = df["price"] / df["price_lag_3"] - 1
    for w in (3, 6):
        roll = g.rolling(w, min_periods=2)
        df[f"rolling_mean_{w}"] = roll.mean().reset_index(level=[0, 1], drop=True)
        df[f"rolling_std_{w}"] = roll.std().reset_index(level=[0, 1], drop=True)
    df["zscore_6"] = (df["price"] - df["rolling_mean_6"]) / df["rolling_std_6"].replace(0, np.nan)
    for col in ("inflation_rate", "exchange_rate", "avg_temp", "rainfall_mm", "category", "country"):
        if col not in df:
            df[col] = np.nan
    return df


def add_targets(df: pd.DataFrame, threshold_pct: float = 2.0) -> pd.DataFrame:
    """Targets for training: next month's log return and trend class."""
    nxt = df.groupby(SERIES_KEYS, sort=False)["price"].shift(-1)
    df["target_log_return"] = np.log(nxt / df["price"])
    change = (nxt / df["price"] - 1) * 100
    df["target_trend"] = np.where(change > threshold_pct, "up",
                                  np.where(change < -threshold_pct, "down", "stable"))
    df.loc[nxt.isna(), "target_trend"] = None
    return df


def trend_label(pct_change: float, threshold_pct: float = 2.0) -> str:
    if pct_change > threshold_pct:
        return "up"
    if pct_change < -threshold_pct:
        return "down"
    return "stable"
