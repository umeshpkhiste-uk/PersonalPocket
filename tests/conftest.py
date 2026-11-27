# Backend (FastAPI stub) tests. The mobile/web app's tests live in frontend/tests (npm test).
# Run: python3 -m pytest -c backend/pytest.ini tests   (or: npm run test:backend)
import os
import sys
from pathlib import Path

import pytest

os.environ.setdefault("MONGO_URL", "mongodb://localhost:27017")
os.environ.setdefault("DB_NAME", "personalpocket_test")
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "backend"))

import server  # noqa: E402  (needs the env vars above at import time)


@pytest.fixture
def fake_db(monkeypatch):
    """Swap the real Mongo database for an in-memory one."""
    from mongomock_motor import AsyncMongoMockClient

    db = AsyncMongoMockClient()["personalpocket_test"]
    monkeypatch.setattr(server, "db", db)
    return db
