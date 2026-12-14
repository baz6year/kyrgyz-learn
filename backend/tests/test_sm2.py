import pytest

from app.sm2 import CardState, review


def test_first_successful_review_gives_one_day():
    new = review(CardState(), 4)
    assert new.repetitions == 1 and new.interval_days == 1


def test_second_successful_review_gives_six_days():
    new = review(review(CardState(), 4), 4)
    assert new.interval_days == 6


def test_failed_review_resets_progress():
    state = CardState(repetitions=5, interval_days=30, ease_factor=2.5)
    new = review(state, 1)
    assert new.repetitions == 0 and new.interval_days == 1


def test_ease_factor_never_below_minimum():
    state = CardState(ease_factor=1.3)
    assert review(state, 0).ease_factor >= 1.3


def test_invalid_quality_rejected():
    with pytest.raises(ValueError):
        review(CardState(), 6)
