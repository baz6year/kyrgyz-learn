from fastapi.testclient import TestClient

from app.main import app


def test_words_and_forms():
    with TestClient(app) as client:
        words = client.get("/words").json()
        assert len(words) > 0 and {"kg", "ru", "en", "status"} <= set(words[0])
        forms = client.get(f"/words/{words[0]['id']}/forms").json()
        assert len(forms["forms"]) == 6
        assert client.get("/words/99999/forms").status_code == 404


def test_rules_have_examples():
    with TestClient(app) as client:
        data = client.get("/rules").json()
        assert len(data["forms"]) == 6 and data["harmony"]["tables"]
        assert all(f["examples"] and f["points"] for f in data["forms"])
