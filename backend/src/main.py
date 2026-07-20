import logging

from contextlib import asynccontextmanager

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from config import settings
from schemas import MonitorCreate, MonitorResponse, HealthResponse
from database import (
    create_monitor,
    get_all_monitors,
    get_monitor,
    delete_monitor,
)
from tasks import startup_event, shutdown_event

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s | %(levelname)-8s | %(name)s | %(message)s",
)
logger = logging.getLogger("cloudmetrics")


@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("Starting CloudMetrics Hub backend...")
    await startup_event()
    yield
    logger.info("Shutting down CloudMetrics Hub backend...")
    await shutdown_event()


app = FastAPI(
    title="CloudMetrics Hub",
    description="API de monitoreo de uptime y latencia de URLs",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/v1/health", response_model=HealthResponse)
async def healthcheck():
    monitors = get_all_monitors()
    return HealthResponse(
        status="ok",
        backend=settings.DB_BACKEND,
        storage="dynamodb" if settings.USE_DYNAMODB else "local",
        monitors_count=len(monitors),
    )


@app.get("/api/v1/monitors", response_model=list[MonitorResponse])
async def list_monitors():
    monitors = get_all_monitors()
    return monitors


@app.post("/api/v1/monitors", response_model=MonitorResponse, status_code=201)
async def add_monitor(data: MonitorCreate):
    monitor = create_monitor(
        name=data.name,
        url=data.url,
        interval_seconds=data.interval_seconds,
    )
    logger.info(f"Monitor created: {monitor['name']} ({monitor['url']})")
    return monitor


@app.delete("/api/v1/monitors/{monitor_id}", status_code=204)
async def remove_monitor(monitor_id: str):
    deleted = delete_monitor(monitor_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Monitor not found")
    logger.info(f"Monitor deleted: {monitor_id}")


if __name__ == "__main__":
    import uvicorn

    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
