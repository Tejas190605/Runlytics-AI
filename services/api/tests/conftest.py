import os

import pytest

os.environ["DATABASE_URL"] = "sqlite:///./tests/runlytics-test.db"
os.environ["JWT_SECRET"] = "test-secret"

import app.models  # noqa: E402, F401
from app.db import Base, engine  # noqa: E402


@pytest.fixture(autouse=True)
def reset_database() -> None:
    Base.metadata.drop_all(engine)
    Base.metadata.create_all(engine)
    yield
    Base.metadata.drop_all(engine)
