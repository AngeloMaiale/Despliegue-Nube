import asyncio
import time
import logging
from datetime import datetime, timezone

import httpx

from database import get_all_monitors, update_monitor

logger = logging.getLogger("cloudmetrics.tasks")

_http_client: httpx.AsyncClient | None = None


async def get_http_client() -> httpx.AsyncClient:
    global _http_client
    if _http_client is None or _http_client.is_closed:
        _http_client = httpx.AsyncClient(
            timeout=httpx.Timeout(15.0),
            follow_redirects=True,
            limits=httpx.Limits(max_connections=50, max_keepalive_connections=20),
        )
    return _http_client


async def ping_url(monitor: dict) -> dict:
    client = await get_http_client()
    monitor_id = monitor["id"]
    url = monitor["url"]
    now = datetime.now(timezone.utc).isoformat()

    try:
        start = time.monotonic()
        response = await client.get(url)
        elapsed_ms = round((time.monotonic() - start) * 1000, 2)

        new_status = "online" if response.status_code < 400 else "offline"

        update_monitor(
            monitor_id,
            status=new_status,
            latency_ms=elapsed_ms,
            last_checked=now,
        )

        logger.info(
            f"[{monitor['name']}] {new_status} - {elapsed_ms}ms (HTTP {response.status_code})"
        )

    except httpx.TimeoutException:
        logger.warning(f"[{monitor['name']}] TIMEOUT after 15s")
        update_monitor(
            monitor_id,
            status="offline",
            latency_ms=None,
            last_checked=now,
        )
    except httpx.RequestError as exc:
        logger.warning(f"[{monitor['name']}] ERROR: {exc}")
        update_monitor(
            monitor_id,
            status="offline",
            latency_ms=None,
            last_checked=now,
        )


async def monitoring_loop():
    logger.info("Background monitoring loop started.")
    while True:
        try:
            monitors = get_all_monitors()
            if monitors:
                tasks = [ping_url(m) for m in monitors]
                await asyncio.gather(*tasks, return_exceptions=True)
        except Exception as exc:
            logger.error(f"Error in monitoring loop: {exc}")

        await asyncio.sleep(5)


async def startup_event():
    asyncio.create_task(monitoring_loop())
    logger.info("Background monitoring task spawned.")


async def shutdown_event():
    global _http_client
    if _http_client and not _http_client.is_closed:
        await _http_client.aclose()
        logger.info("HTTP client closed.")
