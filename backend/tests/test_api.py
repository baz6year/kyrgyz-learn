from fastapi.testclient import TestClient

from app.main import app


def test_review_flow_and_exercise():
    with TestClient(app) as client:
        first = client.get("/cards/next").json()
        assert first["is_new"] is True

        r = client.post(f"/cards/{first['id']}/review", json={"quality": 5})
        assert r.status_code == 200 and r.json()["interval_days"] == 1

        second = client.get("/cards/next").json()
        assert second["id"] != first["id"]
        assert client.get("/stats").json()["started"] == 1

        assert client.post("/cards/999/review", json={"quality": 3}).status_code == 404
        assert client.post(f"/cards/{first['id']}/review", json={"quality": 9}).status_code == 422

        ex = client.get("/exercises/form?kind=dative").json()
        assert ex["kind"] == "dative" and "word" in ex
        ok = client.post("/exercises/form/check",
                         json={"kind": "plural", "word": "китеп", "answer": "китептер"}).json()
        assert ok["correct"] is True and ok["suffix"] == "тер"
        near = client.post("/exercises/form/check",
                           json={"kind": "plural", "word": "көз", "answer": "коздор"}).json()
        assert near["correct"] is False and near["almost"] is True
        assert client.get("/exercises/form?kind=nope").status_code == 422
