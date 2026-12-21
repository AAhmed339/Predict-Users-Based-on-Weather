"""Model definitions, evaluation and the training pipeline."""

from __future__ import annotations

from dataclasses import dataclass

import numpy as np
import pandas as pd
from sklearn.compose import ColumnTransformer, TransformedTargetRegressor
from sklearn.ensemble import HistGradientBoostingRegressor
from sklearn.inspection import permutation_importance
from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score
from sklearn.model_selection import TimeSeriesSplit
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler

from .data import CALENDAR_FEATURES, FEATURES, TARGET

RANDOM_STATE = 42


class HourlyProfileBaseline:
    """Average users for each hour x working-day pair seen in training.

    This is the "no weather" reference a planner could build with a pivot table.
    """

    def fit(self, X: pd.DataFrame, y: pd.Series):
        frame = X[["hour", "workingday"]].assign(y=y.values)
        self.table_ = frame.groupby(["hour", "workingday"])["y"].mean()
        self.fallback_ = float(y.mean())
        return self

    def predict(self, X: pd.DataFrame) -> np.ndarray:
        keys = pd.MultiIndex.from_frame(X[["hour", "workingday"]])
        return self.table_.reindex(keys).fillna(self.fallback_).to_numpy()


def linear_model() -> Pipeline:
    pre = ColumnTransformer(
        [
            ("cat", OneHotEncoder(handle_unknown="ignore"), ["hour", "weekday", "weather", "year"]),
            ("num", StandardScaler(), ["temp_c", "humidity_pct", "wind_kmh", "workingday", "holiday"]),
        ]
    )
    return Pipeline([("pre", pre), ("reg", LinearRegression())])


def boosting_model(features: list[str] = FEATURES) -> TransformedTargetRegressor:
    categorical = [f in ("weather", "weekday") for f in features]
    gbm = HistGradientBoostingRegressor(
        max_iter=400,
        learning_rate=0.06,
        max_leaf_nodes=48,
        min_samples_leaf=20,
        l2_regularization=1.0,
        categorical_features=categorical,
        random_state=RANDOM_STATE,
    )
    # Counts are right-skewed; fitting on log1p keeps quiet night hours from
    # being swamped by rush-hour errors.
    return TransformedTargetRegressor(regressor=gbm, func=np.log1p, inverse_func=np.expm1)


def metrics(y_true, y_pred) -> dict[str, float]:
    y_pred = np.clip(y_pred, 0, None)
    return {
        "mae": round(float(mean_absolute_error(y_true, y_pred)), 2),
        "rmse": round(float(np.sqrt(mean_squared_error(y_true, y_pred))), 2),
        "r2": round(float(r2_score(y_true, y_pred)), 4),
    }


@dataclass
class TrainingResult:
    scores: dict[str, dict[str, float]]
    cv: dict[str, float]
    importance: list[dict]
    model: TransformedTargetRegressor
    test_predictions: pd.DataFrame


def time_series_cv(train: pd.DataFrame, n_splits: int = 5) -> dict[str, float]:
    """Expanding-window CV on the training period only."""
    maes, r2s = [], []
    for tr_idx, va_idx in TimeSeriesSplit(n_splits=n_splits).split(train):
        tr, va = train.iloc[tr_idx], train.iloc[va_idx]
        m = boosting_model().fit(tr[FEATURES], tr[TARGET])
        s = metrics(va[TARGET], m.predict(va[FEATURES]))
        maes.append(s["mae"])
        r2s.append(s["r2"])
    return {
        "folds": n_splits,
        "mae_mean": round(float(np.mean(maes)), 2),
        "mae_std": round(float(np.std(maes)), 2),
        "r2_mean": round(float(np.mean(r2s)), 4),
        "r2_std": round(float(np.std(r2s)), 4),
    }


def train_and_evaluate(train: pd.DataFrame, test: pd.DataFrame, run_cv: bool = True) -> TrainingResult:
    X_tr, y_tr = train[FEATURES], train[TARGET]
    X_te, y_te = test[FEATURES], test[TARGET]

    baseline = HourlyProfileBaseline().fit(X_tr, y_tr)
    linear = linear_model().fit(X_tr, y_tr)
    calendar_only = boosting_model(CALENDAR_FEATURES).fit(train[CALENDAR_FEATURES], y_tr)
    full = boosting_model().fit(X_tr, y_tr)

    full_pred = np.clip(full.predict(X_te), 0, None)
    scores = {
        "hourly_profile_baseline": metrics(y_te, baseline.predict(X_te)),
        "linear_regression": metrics(y_te, linear.predict(X_te)),
        "gradient_boosting_calendar_only": metrics(y_te, calendar_only.predict(test[CALENDAR_FEATURES])),
        "gradient_boosting_weather_calendar": metrics(y_te, full_pred),
    }

    perm = permutation_importance(
        full, X_te, y_te, scoring="neg_mean_absolute_error", n_repeats=5, random_state=RANDOM_STATE
    )
    importance = sorted(
        (
            {"feature": f, "mae_increase": round(float(m), 2), "std": round(float(s), 2)}
            for f, m, s in zip(FEATURES, perm.importances_mean, perm.importances_std)
        ),
        key=lambda d: -d["mae_increase"],
    )

    preds = test[["timestamp", TARGET]].assign(predicted=full_pred.round(1))
    cv = time_series_cv(train) if run_cv else {}
    return TrainingResult(scores, cv, importance, full, preds)
