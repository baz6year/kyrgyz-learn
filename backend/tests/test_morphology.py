import pytest

from app.morphology import plural


@pytest.mark.parametrize("word,expected", [
    ("китеп", "китептер"), ("мектеп", "мектептер"), ("үй", "үйлөр"),
    ("суу", "суулар"), ("тоо", "тоолор"), ("эне", "энелер"), ("ата", "аталар"),
    ("дос", "достор"), ("жол", "жолдор"), ("кол", "колдор"), ("тил", "тилдер"),
    ("көз", "көздөр"), ("күн", "күндөр"), ("нан", "нандар"), ("ат", "аттар"),
    ("шаар", "шаарлар"), ("айыл", "айылдар"), ("кыз", "кыздар"), ("ай", "айлар"),
])
def test_plural_rules(word, expected):
    assert plural(word) == expected


def test_empty_word_rejected():
    with pytest.raises(ValueError):
        plural("  ")
