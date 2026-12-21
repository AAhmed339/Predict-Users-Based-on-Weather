import pandas as pd
import pytest

from weather_demand.data import (
    FEATURES, LEAKAGE_COLUMNS, DataValidationError, chronological_split, load, prepare,
)


@pytest.fixture(scope="module")
def df():
    return load()


def test_full_dataset_loads_with_expected_shape(df):
    assert len(df) == 17379
    assert df["timestamp"].is_monotonic_increasing
    assert df[FEATURES].notna().all().all()


def test_weather_is_converted_to_physical_units(df):
    assert df["temp_c"].between(0, 41).all()
    assert df["humidity_pct"].between(1, 100).all()  # 0% sensor gaps are repaired
    assert df["wind_kmh"].between(0, 67).all()
    assert set(df["weather"].unique()) == {1, 2, 3}


def test_features_do_not_include_target_components():
    assert not set(FEATURES) & set(LEAKAGE_COLUMNS + ["users", "casual", "registered"])


def test_split_is_strictly_chronological(df):
    train, test = chronological_split(df)
    assert train["timestamp"].max() < test["timestamp"].min()
    assert len(train) + len(test) == len(df)


def test_split_rejects_cutoff_outside_range(df):
    with pytest.raises(ValueError):
        chronological_split(df, cutoff="2030-01-01")


def _raw_row(**overrides):
    row = dict(dteday="2011-01-01", season=1, yr=0, mnth=1, hr=0, holiday=0, weekday=6,
               workingday=0, weathersit=1, temp=0.24, atemp=0.29, hum=0.81, windspeed=0.0,
               casual=3, registered=13, cnt=16)
    row.update(overrides)
    return pd.DataFrame([row])


def test_validation_rejects_missing_column():
    with pytest.raises(DataValidationError, match="Missing columns"):
        prepare(_raw_row().drop(columns=["hum"]))


def test_validation_rejects_out_of_range_hour():
    with pytest.raises(DataValidationError, match="hr"):
        prepare(_raw_row(hr=24))


def test_validation_rejects_inconsistent_target():
    with pytest.raises(DataValidationError, match="casual"):
        prepare(_raw_row(cnt=99))


def test_load_reports_missing_file(tmp_path):
    with pytest.raises(FileNotFoundError):
        load(tmp_path / "nope.csv")
