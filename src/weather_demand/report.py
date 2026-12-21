"""Train the models and export metrics plus the JSON that powers the dashboard.

Run from the repository root:  python -m weather_demand.report
"""

from __future__ import annotations

import json
from pathlib import Path

import numpy as np
import pandas as pd

from .data import ROOT, TARGET, WEATHER_LABELS, chronological_split, load
from .model import train_and_evaluate

DOCS_DATA = ROOT / "docs" / "data"
REPORTS = ROOT / "reports"

# Simulator grid: the dashboard looks predictions up instead of running a model
# in the browser. Other inputs are held at typical 2012 values.
GRID_TEMPS = [0, 5, 10, 15, 20, 25, 30, 35]
GRID_HUMIDITY = [30, 45, 60, 75, 90]
# Bands with fewer hours than this are left out of the profile charts, so a
# handful of unusual hours cannot pass for a pattern.
MIN_HOURS_PER_BAND = 30


def _round(records):
    return json.loads(json.dumps(records, default=float))


def weather_profiles(df: pd.DataFrame) -> dict:
    temp_bins = pd.cut(df["temp_c"], bins=range(0, 45, 4), right=False)
    by_temp = df.groupby(temp_bins, observed=True)[TARGET].agg(["mean", "size"]).reset_index()
    hum_bins = pd.cut(df["humidity_pct"], bins=range(0, 110, 10), right=False)
    by_hum = df.groupby(hum_bins, observed=True)[TARGET].agg(["mean", "size"]).reset_index()
    by_weather = df.groupby("weather")[TARGET].agg(["mean", "size"]).reset_index()
    hourly = df.groupby(["workingday", "hour"])[TARGET].mean().unstack(0).round(1)
    by_weather_hour = df.groupby(["weather", "hour"])[TARGET].mean().unstack(0).round(1)
    return {
        "temperature": [
            {"from": int(r[temp_bins.name].left), "to": int(r[temp_bins.name].right),
             "avg": round(r["mean"], 1), "hours": int(r["size"])}
            for _, r in by_temp.iterrows() if r["size"] >= MIN_HOURS_PER_BAND
        ],
        "humidity": [
            {"from": int(r[hum_bins.name].left), "to": int(r[hum_bins.name].right),
             "avg": round(r["mean"], 1), "hours": int(r["size"])}
            for _, r in by_hum.iterrows() if r["size"] >= MIN_HOURS_PER_BAND
        ],
        "weather": [
            {"code": int(r["weather"]), "label": WEATHER_LABELS[int(r["weather"])],
             "avg": round(r["mean"], 1), "hours": int(r["size"])}
            for _, r in by_weather.iterrows()
        ],
        "hourly_workday": hourly[1].tolist(),
        "hourly_offday": hourly[0].tolist(),
        "hourly_by_weather": {str(k): by_weather_hour[k].tolist() for k in by_weather_hour.columns},
    }


def simulator_grid(model, df: pd.DataFrame) -> dict:
    wind = float(df["wind_kmh"].median())
    rows = []
    for workingday in (0, 1):
        for weather in (1, 2, 3):
            for t in GRID_TEMPS:
                for h in GRID_HUMIDITY:
                    for hour in range(24):
                        rows.append(
                            {"hour": hour, "weekday": 3 if workingday else 6, "workingday": workingday,
                             "holiday": 0, "year": 2012, "weather": weather, "temp_c": t,
                             "humidity_pct": h, "wind_kmh": wind}
                        )
    grid = pd.DataFrame(rows)
    pred = np.clip(model.predict(grid[model.feature_names_in_]), 0, None).round().astype(int)
    return {
        "temps": GRID_TEMPS, "humidity": GRID_HUMIDITY, "wind_kmh": round(wind, 1),
        "order": "workingday,weather,temp,humidity,hour",
        "values": pred.tolist(),
    }


def build(run_cv: bool = True) -> dict:
    df = load()
    train, test = chronological_split(df)
    result = train_and_evaluate(train, test, run_cv=run_cv)

    daily = (
        result.test_predictions.set_index("timestamp")
        .resample("D")[[TARGET, "predicted"]].sum().round(0).reset_index()
    )
    summary = {
        "dataset": {
            "hours": int(len(df)), "days": int(df["timestamp"].dt.normalize().nunique()),
            "total_rides": int(df[TARGET].sum()),
            "start": str(df["timestamp"].min().date()), "end": str(df["timestamp"].max().date()),
            "train_hours": int(len(train)), "test_hours": int(len(test)),
            "test_start": str(test["timestamp"].min().date()),
            "peak_hour_workday": int(np.argmax(df[df.workingday == 1].groupby("hour")[TARGET].mean())),
        },
        "scores": result.scores,
        "cv": result.cv,
        "importance": result.importance,
    }
    dashboard = {
        **summary,
        "profiles": weather_profiles(df),
        "test_daily": {
            "dates": daily["timestamp"].dt.strftime("%Y-%m-%d").tolist(),
            "actual": daily[TARGET].astype(int).tolist(),
            "predicted": daily["predicted"].astype(int).tolist(),
        },
        "simulator": simulator_grid(result.model, df),
    }
    DOCS_DATA.mkdir(parents=True, exist_ok=True)
    REPORTS.mkdir(parents=True, exist_ok=True)
    (DOCS_DATA / "dashboard.json").write_text(json.dumps(_round(dashboard), separators=(",", ":")))
    (REPORTS / "metrics.json").write_text(json.dumps(_round(summary), indent=2) + "\n")
    return summary


if __name__ == "__main__":
    print(json.dumps(build(), indent=2))
