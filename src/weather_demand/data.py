"""Loading, validation and feature preparation for the UCI Bike Sharing hourly data."""

from __future__ import annotations

from pathlib import Path

import numpy as np
import pandas as pd

ROOT = Path(__file__).resolve().parents[2]
RAW_HOURLY = ROOT / "data" / "raw" / "hour.csv"

REQUIRED_COLUMNS = [
    "dteday", "season", "yr", "mnth", "hr", "holiday", "weekday", "workingday",
    "weathersit", "temp", "atemp", "hum", "windspeed", "casual", "registered", "cnt",
]

# The UCI file stores weather on a 0-1 scale. These constants come from the
# dataset's Readme and convert the values back to physical units.
TEMP_MAX_C = 41.0
ATEMP_MIN_C, ATEMP_MAX_C = -16.0, 50.0
WIND_MAX_KMH = 67.0

WEATHER_LABELS = {1: "Clear", 2: "Mist / cloudy", 3: "Rain / snow"}

# Columns that are parts of the target. They must never be used as features.
LEAKAGE_COLUMNS = ["casual", "registered", "cnt", "instant"]

CALENDAR_FEATURES = ["hour", "weekday", "workingday", "holiday", "year"]
WEATHER_FEATURES = ["weather", "temp_c", "humidity_pct", "wind_kmh"]
FEATURES = CALENDAR_FEATURES + WEATHER_FEATURES
TARGET = "users"


class DataValidationError(ValueError):
    """Raised when the raw file does not match the expected schema or ranges."""


def validate_raw(df: pd.DataFrame) -> None:
    missing = [c for c in REQUIRED_COLUMNS if c not in df.columns]
    if missing:
        raise DataValidationError(f"Missing columns: {missing}")
    if df[REQUIRED_COLUMNS].isna().any().any():
        raise DataValidationError("Raw data contains missing values")
    checks = {
        "hr": df["hr"].between(0, 23),
        "weathersit": df["weathersit"].between(1, 4),
        "temp": df["temp"].between(0, 1),
        "hum": df["hum"].between(0, 1),
        "windspeed": df["windspeed"].between(0, 1),
        "cnt": df["cnt"] >= 0,
    }
    bad = [name for name, ok in checks.items() if not ok.all()]
    if bad:
        raise DataValidationError(f"Out-of-range values in: {bad}")
    if not (df["casual"] + df["registered"] == df["cnt"]).all():
        raise DataValidationError("casual + registered does not equal cnt")


def prepare(df: pd.DataFrame) -> pd.DataFrame:
    """Validate the raw frame and return a clean, typed, model-ready frame."""
    validate_raw(df)
    out = pd.DataFrame(
        {
            "timestamp": pd.to_datetime(df["dteday"]) + pd.to_timedelta(df["hr"], unit="h"),
            "hour": df["hr"].astype(int),
            "weekday": df["weekday"].astype(int),
            "workingday": df["workingday"].astype(int),
            "holiday": df["holiday"].astype(int),
            "year": (2011 + df["yr"]).astype(int),
            "month": df["mnth"].astype(int),
            # Category 4 (heavy rain, ice, thunderstorm) has only 3 hours in two
            # years, too few to learn from, so it is grouped with category 3.
            "weather": df["weathersit"].clip(upper=3).astype(int),
            "temp_c": (df["temp"] * TEMP_MAX_C).round(1),
            "feels_like_c": (df["atemp"] * (ATEMP_MAX_C - ATEMP_MIN_C) + ATEMP_MIN_C).round(1),
            "humidity_pct": (df["hum"] * 100).round(0),
            "wind_kmh": (df["windspeed"] * WIND_MAX_KMH).round(1),
            "casual": df["casual"].astype(int),
            "registered": df["registered"].astype(int),
            TARGET: df["cnt"].astype(int),
        }
    )
    # Humidity of 0% is physically implausible: it appears on a single day with
    # a sensor gap. Treat it as missing and fill from the same day's readings.
    zero_hum = out["humidity_pct"] == 0
    if zero_hum.any():
        out.loc[zero_hum, "humidity_pct"] = np.nan
        day = out["timestamp"].dt.date
        out["humidity_pct"] = out.groupby(day)["humidity_pct"].transform(
            lambda s: s.interpolate(limit_direction="both")
        )
        out["humidity_pct"] = out["humidity_pct"].fillna(out["humidity_pct"].median())
    return out.sort_values("timestamp").reset_index(drop=True)


def load(path: Path | str = RAW_HOURLY) -> pd.DataFrame:
    path = Path(path)
    if not path.exists():
        raise FileNotFoundError(f"Dataset not found at {path}")
    return prepare(pd.read_csv(path))


def chronological_split(df: pd.DataFrame, cutoff: str = "2012-09-01"):
    """Split by time: everything before the cutoff trains, the rest tests.

    A random split would let the model see hours from the same days it is
    scored on, which overstates accuracy for a forecasting use case.
    """
    cut = pd.Timestamp(cutoff)
    train = df[df["timestamp"] < cut]
    test = df[df["timestamp"] >= cut]
    if train.empty or test.empty:
        raise ValueError(f"Cutoff {cutoff} leaves an empty train or test set")
    return train, test
