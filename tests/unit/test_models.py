import uuid
from datetime import datetime

import pytest
from pydantic import ValidationError

from server import StatusCheck, StatusCheckCreate


def test_status_check_fills_id_and_timestamp():
    s = StatusCheck(client_name="web")
    assert uuid.UUID(s.id)
    assert isinstance(s.timestamp, datetime)
    assert StatusCheck(client_name="web").id != s.id


def test_status_check_create_requires_client_name():
    with pytest.raises(ValidationError):
        StatusCheckCreate()
