import numpy as np
import pandas as pd
import pytest
from sklearn.linear_model import LinearRegression

from weather_demand.data import ROOT, chronological_split, load
from weather_demand.model import HourlyProfileBaseline, metrics, train_and_evaluate


@pytest.fixture(scope="module")
def result():
    train, test = chronological_split(load())
    return train_and_evaluate(train, test, run_cv=False)


def test_weather_model_beats_baseline_and_calendar_only(result):
    s = result.scores
    full = s["gradient_boosting_weather_calendar"]
    assert full["mae"] < s["hourly_profile_baseline"]["mae"]
    assert full["mae"] < s["gradient_boosting_calendar_only"]["mae"]
    assert full["r2"] > 0.8


def test_predictions_are_non_negative(result):
    assert (result.test_predictions["predicted"] >= 0).all()


def test_temperature_is_the_top_weather_driver(result):
    weather = [d["feature"] for d in result.importance
               if d["feature"] in {"temp_c", "humidity_pct", "wind_kmh", "weather"}]
    assert weather[0] == "temp_c"


def test_model_responds_to_rain(result):
    base = dict(hour=17, weekday=3, workingday=1, holiday=0, year=2012,
                temp_c=24.0, humidity_pct=55.0, wind_kmh=12.0)
    clear = pd.DataFrame([{**base, "weather": 1}])[result.model.feature_names_in_]
    rain = pd.DataFrame([{**base, "weather": 3}])[result.model.feature_names_in_]
    assert result.model.predict(rain)[0] < result.model.predict(clear)[0]


def test_baseline_falls_back_for_unseen_keys():
    X = pd.DataFrame({"hour": [1, 2], "workingday": [1, 1]})
    b = HourlyProfileBaseline().fit(X, pd.Series([10.0, 20.0]))
    out = b.predict(pd.DataFrame({"hour": [1, 5], "workingday": [1, 0]}))
    assert out.tolist() == [10.0, 15.0]


def test_metrics_clip_negative_predictions():
    m = metrics(np.array([0, 10]), np.array([-5, 10]))
    assert m["mae"] == 0.0


def test_original_lesson_result_is_reproducible():
    """The first notebook example (5 rows) must still predict ~377 users."""
    lesson = pd.read_csv(ROOT / "data" / "lesson" / "lesson_weather_users.csv")
    X, y = lesson[["temperature", "humidity", "hour"]], lesson["users"]
    model = LinearRegression().fit(X, y)
    pred = model.predict(pd.DataFrame([[28, 55, 18]], columns=X.columns))[0]
    assert pred == pytest.approx(377.11, abs=0.01)
