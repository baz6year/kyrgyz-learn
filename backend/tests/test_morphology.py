import pytest

from app.morphology import FORMS, fold, plural


@pytest.mark.parametrize("kind,word,expected", [
    ("plural", "китеп", "китептер"), ("plural", "көз", "көздөр"), ("plural", "суу", "суулар"),
    ("plural", "үй", "үйлөр"), ("plural", "эне", "энелер"), ("plural", "шаар", "шаарлар"),
    ("dative", "үй", "үйгө"), ("dative", "китеп", "китепке"), ("dative", "шаар", "шаарга"),
    ("dative", "тоо", "тоого"), ("dative", "көз", "көзгө"),
    ("locative", "үй", "үйдө"), ("locative", "китеп", "китепте"), ("locative", "шаар", "шаарда"),
    ("ablative", "үй", "үйдөн"), ("ablative", "китеп", "китептен"), ("ablative", "шаар", "шаардан"),
    ("genitive", "суу", "суунун"), ("genitive", "үй", "үйдүн"), ("genitive", "китеп", "китептин"),
    ("genitive", "көз", "көздүн"), ("genitive", "эне", "эненин"), ("genitive", "ата", "атанын"),
    ("accusative", "суу", "сууну"), ("accusative", "үй", "үйдү"), ("accusative", "китеп", "китепти"),
    ("accusative", "көз", "көздү"), ("accusative", "эне", "энени"), ("accusative", "ата", "атаны"),
    ("genitive", "кыз", "кыздын"), ("accusative", "айыл", "айылды"),
])
def test_forms(kind, word, expected):
    assert FORMS[kind][1](word) == expected


def test_empty_word_rejected():
    with pytest.raises(ValueError):
        plural("  ")


def test_fold_maps_special_letters():
    assert fold("Көздөр") == "коздор"