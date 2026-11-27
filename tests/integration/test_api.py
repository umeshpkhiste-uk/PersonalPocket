from fastapi.testclient import TestClient

from server import app

client = TestClient(app)


def test_root_says_hello():
    r = client.get("/api/")
    assert r.status_code == 200
    assert r.json() == {"message": "Hello World"}


def test_status_checks_are_saved_and_listed(fake_db):
    created = client.post("/api/status", json={"client_name": "android"})
    assert created.status_code == 200
    body = created.json()
    assert body["client_name"] == "android"

    listed = client.get("/api/status").json()
    assert [s["id"] for s in listed] == [body["id"]]


def test_status_check_rejects_missing_client_name(fake_db):
    assert client.post("/api/status", json={}).status_code == 422
