import uuid
from datetime import datetime, timezone
from typing import Optional
from pydantic import BaseModel, Field, HttpUrl


class MonitorCreate(BaseModel):
    name: str = Field(..., min_length=1, max_length=200)
    url: str = Field(..., min_length=1)
    interval_seconds: int = Field(default=30, ge=10, le=3600)


class MonitorResponse(BaseModel):
    id: str
    name: str
    url: str
    interval_seconds: int
    status: str = "pending"
    latency_ms: Optional[float] = None
    last_checked: Optional[str] = None
    created_at: str


class HealthResponse(BaseModel):
    status: str = "ok"
    backend: str
    storage: str
    monitors_count: int = 0
