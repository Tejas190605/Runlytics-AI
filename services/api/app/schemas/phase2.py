from datetime import datetime
from typing import Literal
from uuid import UUID

from pydantic import BaseModel, EmailStr, Field


class RegisterRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=12, max_length=128)
    display_name: str = Field(min_length=1, max_length=100)


class LoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=1, max_length=128)


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"


class ProfileUpdate(BaseModel):
    timezone: str = "UTC"
    units: Literal["metric", "imperial"] = "metric"
    weekly_distance_goal_m: int | None = Field(default=None, ge=0)


class ActivityCreate(BaseModel):
    title: str = Field(default="Run", max_length=200)
    started_at: datetime
    distance_m: float = Field(gt=0)
    duration_s: int = Field(gt=0)
    avg_heart_rate: int | None = Field(default=None, ge=20, le=260)
    external_id: str | None = None


class ActivityResponse(BaseModel):
    id: UUID
    title: str
    started_at: datetime
    distance_m: float
    duration_s: int
    avg_heart_rate: int | None

    model_config = {"from_attributes": True}


class GoalCreate(BaseModel):
    title: str = Field(min_length=1, max_length=160)
    target_value: float = Field(gt=0)
    unit: str
    due_at: datetime | None = None


class GoalUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=1, max_length=160)
    target_value: float | None = Field(default=None, gt=0)
    current_value: float | None = Field(default=None, ge=0)
    unit: str | None = Field(default=None, min_length=1, max_length=32)
    due_at: datetime | None = None


class GoalResponse(BaseModel):
    id: UUID
    title: str
    target_value: float
    current_value: float
    unit: str
    due_at: datetime | None

    model_config = {"from_attributes": True}


class DashboardResponse(BaseModel):
    readiness: int | None
    weekly_distance_m: float
    activity_count: int
    latest_activities: list[ActivityResponse]
    goals: list[GoalResponse]
