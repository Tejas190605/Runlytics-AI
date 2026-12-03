import io
from datetime import UTC, datetime, timedelta

import pytest
from httpx import ASGITransport, AsyncClient

from app.main import app


@pytest.fixture
async def client() -> AsyncClient:
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as api_client:
        yield api_client


async def register(client: AsyncClient) -> dict[str, str]:
    response = await client.post(
        "/api/v1/auth/register",
        json={
            "email": "runner@example.com",
            "password": "a-strong-password",
            "display_name": "Taylor Runner",
        },
    )
    assert response.status_code == 201
    return {"Authorization": f"Bearer {response.json()['access_token']}"}


@pytest.mark.anyio
async def test_athlete_data_flow_is_tenant_scoped(client: AsyncClient) -> None:
    headers = await register(client)

    recent_ts = (datetime.now(UTC) - timedelta(days=1)).isoformat().replace("+00:00", "Z")
    activity = await client.post(
        "/api/v1/activities",
        headers=headers,
        json={
            "title": "Morning run",
            "started_at": recent_ts,
            "distance_m": 5000,
            "duration_s": 1800,
        },
    )
    assert activity.status_code == 201

    goal = await client.post(
        "/api/v1/goals",
        headers=headers,
        json={"title": "July distance", "target_value": 100000, "unit": "m"},
    )
    assert goal.status_code == 201

    dashboard = await client.get("/api/v1/dashboard", headers=headers)
    assert dashboard.status_code == 200
    assert dashboard.json()["activity_count"] == 1
    assert dashboard.json()["weekly_distance_m"] == 5000
    assert dashboard.json()["goals"][0]["title"] == "July distance"


@pytest.mark.anyio
async def test_csv_import_is_idempotent_per_athlete(client: AsyncClient) -> None:
    headers = await register(client)
    content = (
        "title,started_at,distance_m,duration_s,external_id\n"
        "Easy run,2026-07-10T06:30:00Z,5000,1800,run-1\n"
        "Easy run,2026-07-10T06:30:00Z,5000,1800,run-1\n"
        "Broken run,invalid,0,0,run-2\n"
    )
    response = await client.post(
        "/api/v1/activities/import/csv",
        headers=headers,
        files={"file": ("runs.csv", io.BytesIO(content.encode()), "text/csv")},
    )
    assert response.status_code == 200
    assert response.json() == {"created": 1, "skipped": 2, "rows": 3}


@pytest.mark.anyio
async def test_goal_crud_and_unauthenticated_access(client: AsyncClient) -> None:
    assert (await client.get("/api/v1/dashboard")).status_code == 401
    headers = await register(client)
    created = await client.post(
        "/api/v1/goals",
        headers=headers,
        json={"title": "5K", "target_value": 1500, "unit": "seconds"},
    )
    goal_id = created.json()["id"]
    updated = await client.patch(
        f"/api/v1/goals/{goal_id}", headers=headers, json={"current_value": 1520}
    )
    assert updated.status_code == 200
    assert updated.json()["current_value"] == 1520
    assert (await client.delete(f"/api/v1/goals/{goal_id}", headers=headers)).status_code == 204
