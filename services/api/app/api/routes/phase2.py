import csv
import io
from datetime import UTC, datetime, timedelta
from typing import Annotated
from uuid import UUID

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from pydantic import ValidationError
from sqlalchemy import func, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.core.security import hash_password, subject_from, token_for, verify_password
from app.db import get_db
from app.models import Activity, AthleteProfile, Consent, Goal, User
from app.schemas.phase2 import (
    ActivityCreate,
    ActivityResponse,
    DashboardResponse,
    GoalCreate,
    GoalResponse,
    GoalUpdate,
    LoginRequest,
    ProfileUpdate,
    RegisterRequest,
    TokenResponse,
)

router = APIRouter(tags=["athlete-data"])
bearer = HTTPBearer()
DatabaseSession = Annotated[Session, Depends(get_db)]


def current_user(
    credentials: Annotated[HTTPAuthorizationCredentials, Depends(bearer)],
    db: DatabaseSession,
) -> User:
    try:
        user_id = UUID(subject_from(credentials.credentials))
    except ValueError as exc:
        raise HTTPException(status_code=401, detail="Invalid authentication credentials") from exc
    user = db.get(User, user_id)
    if user is None:
        raise HTTPException(status_code=401, detail="Account not found")
    return user


AuthenticatedUser = Annotated[User, Depends(current_user)]


@router.post("/auth/register", response_model=TokenResponse, status_code=201)
def register(body: RegisterRequest, db: DatabaseSession) -> TokenResponse:
    user = User(
        email=str(body.email).lower(),
        password_hash=hash_password(body.password),
        display_name=body.display_name,
    )
    db.add(user)
    try:
        db.flush()
    except IntegrityError as exc:
        db.rollback()
        raise HTTPException(status_code=409, detail="Email is already registered") from exc
    db.add(AthleteProfile(user_id=user.id))
    db.add(Consent(user_id=user.id, kind="data_processing", granted=True))
    db.commit()
    return TokenResponse(access_token=token_for(str(user.id)))


@router.post("/auth/login", response_model=TokenResponse)
def login(body: LoginRequest, db: DatabaseSession) -> TokenResponse:
    user = db.scalar(select(User).where(User.email == str(body.email).lower()))
    if user is None or not verify_password(body.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    return TokenResponse(access_token=token_for(str(user.id)))


@router.get("/me")
def me(user: AuthenticatedUser, db: DatabaseSession) -> dict[str, object]:
    profile = db.get(AthleteProfile, user.id)
    if profile is None:
        raise HTTPException(status_code=404, detail="Athlete profile not found")
    return {
        "id": str(user.id),
        "email": user.email,
        "display_name": user.display_name,
        "profile": {
            "timezone": profile.timezone,
            "units": profile.units,
            "weekly_distance_goal_m": profile.weekly_distance_goal_m,
        },
    }


@router.patch("/me/profile")
def update_profile(
    body: ProfileUpdate, user: AuthenticatedUser, db: DatabaseSession
) -> dict[str, str]:
    profile = db.get(AthleteProfile, user.id)
    if profile is None:
        raise HTTPException(status_code=404, detail="Athlete profile not found")
    profile.timezone = body.timezone
    profile.units = body.units
    profile.weekly_distance_goal_m = body.weekly_distance_goal_m
    db.commit()
    return {"status": "updated"}


@router.post("/activities", response_model=ActivityResponse, status_code=201)
def create_activity(body: ActivityCreate, user: AuthenticatedUser, db: DatabaseSession) -> Activity:
    activity = Activity(user_id=user.id, source="manual", **body.model_dump())
    db.add(activity)
    try:
        db.commit()
    except IntegrityError as exc:
        db.rollback()
        raise HTTPException(status_code=409, detail="Activity already imported") from exc
    db.refresh(activity)
    return activity


@router.get("/activities", response_model=list[ActivityResponse])
def list_activities(user: AuthenticatedUser, db: DatabaseSession) -> list[Activity]:
    return list(
        db.scalars(
            select(Activity).where(Activity.user_id == user.id).order_by(Activity.started_at.desc())
        )
    )


@router.post("/activities/import/csv")
async def import_csv(
    file: Annotated[UploadFile, File(...)], user: AuthenticatedUser, db: DatabaseSession
) -> dict[str, int]:
    if not file.filename or not file.filename.lower().endswith(".csv"):
        raise HTTPException(status_code=415, detail="Upload a CSV file")
    raw = await file.read()
    if len(raw) > 5_000_000:
        raise HTTPException(status_code=413, detail="CSV exceeds 5 MB")
    try:
        reader = csv.DictReader(io.StringIO(raw.decode("utf-8-sig")))
        if reader.fieldnames is None:
            raise ValueError
        rows = list(reader)
    except (UnicodeDecodeError, ValueError) as exc:
        raise HTTPException(
            status_code=422, detail="CSV must include a header and use UTF-8"
        ) from exc

    created = 0
    skipped = 0
    for row in rows:
        try:
            payload = ActivityCreate(
                title=row.get("title") or "Run",
                started_at=row["started_at"],
                distance_m=float(row["distance_m"]),
                duration_s=int(row["duration_s"]),
                avg_heart_rate=int(row["avg_heart_rate"]) if row.get("avg_heart_rate") else None,
                external_id=row.get("external_id")
                or f"csv:{row.get('started_at')}:{row.get('distance_m')}:{row.get('duration_s')}",
            )
            with db.begin_nested():
                db.add(Activity(user_id=user.id, source="csv", **payload.model_dump()))
                db.flush()
            created += 1
        except (IntegrityError, KeyError, ValidationError, ValueError):
            skipped += 1
    db.commit()
    return {"created": created, "skipped": skipped, "rows": len(rows)}


@router.post("/goals", response_model=GoalResponse, status_code=201)
def create_goal(body: GoalCreate, user: AuthenticatedUser, db: DatabaseSession) -> Goal:
    goal = Goal(user_id=user.id, **body.model_dump())
    db.add(goal)
    db.commit()
    db.refresh(goal)
    return goal


@router.get("/goals", response_model=list[GoalResponse])
def list_goals(user: AuthenticatedUser, db: DatabaseSession) -> list[Goal]:
    return list(
        db.scalars(select(Goal).where(Goal.user_id == user.id).order_by(Goal.created_at.desc()))
    )


@router.patch("/goals/{goal_id}", response_model=GoalResponse)
def update_goal(
    goal_id: UUID, body: GoalUpdate, user: AuthenticatedUser, db: DatabaseSession
) -> Goal:
    goal = db.scalar(select(Goal).where(Goal.id == goal_id, Goal.user_id == user.id))
    if goal is None:
        raise HTTPException(status_code=404, detail="Goal not found")
    for name, value in body.model_dump(exclude_unset=True).items():
        setattr(goal, name, value)
    db.commit()
    db.refresh(goal)
    return goal


@router.delete("/goals/{goal_id}", status_code=204)
def delete_goal(goal_id: UUID, user: AuthenticatedUser, db: DatabaseSession) -> None:
    goal = db.scalar(select(Goal).where(Goal.id == goal_id, Goal.user_id == user.id))
    if goal is None:
        raise HTTPException(status_code=404, detail="Goal not found")
    db.delete(goal)
    db.commit()


@router.get("/dashboard", response_model=DashboardResponse)
def dashboard(user: AuthenticatedUser, db: DatabaseSession) -> DashboardResponse:
    since = datetime.now(UTC) - timedelta(days=7)
    activities = list(
        db.scalars(
            select(Activity)
            .where(Activity.user_id == user.id)
            .order_by(Activity.started_at.desc())
            .limit(5)
        )
    )
    weekly_distance_m = float(
        db.scalar(
            select(func.coalesce(func.sum(Activity.distance_m), 0)).where(
                Activity.user_id == user.id, Activity.started_at >= since
            )
        )
        or 0
    )
    goals = list(db.scalars(select(Goal).where(Goal.user_id == user.id).limit(3)))
    return DashboardResponse(
        readiness=None,
        weekly_distance_m=weekly_distance_m,
        activity_count=len(activities),
        latest_activities=activities,
        goals=goals,
    )
