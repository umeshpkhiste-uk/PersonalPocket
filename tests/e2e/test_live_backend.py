# Hits a running backend. Skipped unless BACKEND_URL is set, e.g.
#   BACKEND_URL=http://localhost:8001 python3 -m pytest -c backend/pytest.ini tests/e2e
# Browser end-to-end checks for the app itself: frontend/tests/e2e/smoke.md.
import os

import httpx
import pytest

BACKEND_URL = os.environ.get("BACKEND_URL")
pytestmark = pytest.mark.skipif(not BACKEND_URL, reason="BACKEND_URL not set")


def test_live_root():
    r = httpx.get(f"{BACKEND_URL}/api/", timeout=10)
    assert r.status_code == 200
    assert r.json()["message"] == "Hello World"
