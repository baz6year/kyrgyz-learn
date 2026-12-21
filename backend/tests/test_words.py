import json
from pathlib import Path

WORDS = Path(__file__).parent.parent / "app" / "data" / "words.json"


def load_words():
    return json.loads(WORDS.read_text(encoding="utf-8"))


def test_words_file_is_valid_json():
    assert isinstance(load_words(), list)


def test_every_word_has_required_fields():
    for w in load_words():
        assert w.get("kg", "").strip(), f"missing kg in {w}"
        assert w.get("ru", "").strip(), f"missing ru in {w}"
        assert w.get("en", "").strip(), f"missing en in {w}"


def test_no_duplicate_words():
    kg = [w["kg"].strip().lower() for w in load_words()]
    assert len(kg) == len(set(kg)), "duplicate Kyrgyz words in words.json"


def test_every_word_has_all_forms():
    from app.morphology import FORMS

    for w in load_words():
        for label, func in FORMS.values():
            assert func(w["kg"]), f"{label} failed for {w['kg']}"