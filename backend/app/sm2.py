"""SM-2 spaced repetition scheduler (baseline algorithm)."""
from dataclasses import dataclass


@dataclass
class CardState:
    repetitions: int = 0
    interval_days: int = 0
    ease_factor: float = 2.5


def review(state: CardState, quality: int) -> CardState:
    """Return the new card state after a review.

    quality: 0..5 (0-2 = failed recall, 3-5 = successful recall).
    """
    if not 0 <= quality <= 5:
        raise ValueError("quality must be between 0 and 5")

    if quality < 3:
        repetitions, interval = 0, 1
    else:
        repetitions = state.repetitions + 1
        if repetitions == 1:
            interval = 1
        elif repetitions == 2:
            interval = 6
        else:
            interval = round(state.interval_days * state.ease_factor)

    ease = state.ease_factor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02))
    return CardState(repetitions, interval, max(1.3, ease))
