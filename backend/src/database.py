import os
import json
import uuid
from datetime import datetime, timezone
from typing import Optional

from config import settings

USE_DYNAMODB = settings.USE_DYNAMODB
DYNAMODB_TABLE = settings.DYNAMODB_TABLE

_dynamodb_resource = None
_table = None
_local_storage: dict[str, dict] = {}


def get_dynamodb_resource():
    global _dynamodb_resource, _table
    if _dynamodb_resource is None:
        import boto3

        kwargs = {"region_name": settings.AWS_REGION}
        if settings.AWS_ACCESS_KEY_ID:
            kwargs["aws_access_key_id"] = settings.AWS_ACCESS_KEY_ID
            kwargs["aws_secret_access_key"] = settings.AWS_SECRET_ACCESS_KEY
        if settings.DYNAMODB_ENDPOINT:
            kwargs["endpoint_url"] = settings.DYNAMODB_ENDPOINT

        _dynamodb_resource = boto3.resource("dynamodb", **kwargs)
        _table = _dynamodb_resource.Table(DYNAMODB_TABLE)
    return _table


def create_monitor(name: str, url: str, interval_seconds: int = 30) -> dict:
    monitor_id = str(uuid.uuid4())
    now = datetime.now(timezone.utc).isoformat()
    item = {
        "id": monitor_id,
        "name": name,
        "url": url,
        "interval_seconds": interval_seconds,
        "status": "pending",
        "latency_ms": None,
        "last_checked": None,
        "created_at": now,
    }

    if USE_DYNAMODB:
        table = get_dynamodb_resource()
        table.put_item(Item=item)
    else:
        _local_storage[monitor_id] = item

    return item


def get_all_monitors() -> list[dict]:
    if USE_DYNAMODB:
        table = get_dynamodb_resource()
        response = table.scan()
        return response.get("Items", [])
    else:
        return list(_local_storage.values())


def get_monitor(monitor_id: str) -> Optional[dict]:
    if USE_DYNAMODB:
        table = get_dynamodb_resource()
        response = table.get_item(Key={"id": monitor_id})
        return response.get("Item")
    else:
        return _local_storage.get(monitor_id)


def update_monitor(monitor_id: str, **kwargs) -> Optional[dict]:
    if USE_DYNAMODB:
        table = get_dynamodb_resource()
        update_expr_parts = []
        expr_attr_vals = {}
        expr_attr_names = {}
        for key, value in kwargs.items():
            safe_name = f"#attr_{key}"
            update_expr_parts.append(f"{safe_name} = :val_{key}")
            expr_attr_vals[f":val_{key}"] = value
            expr_attr_names[safe_name] = key

        table.update_item(
            Key={"id": monitor_id},
            UpdateExpression="SET " + ", ".join(update_expr_parts),
            ExpressionAttributeValues=expr_attr_vals,
            ExpressionAttributeNames=expr_attr_names,
            ReturnValues="ALL_NEW",
        )
        return get_monitor(monitor_id)
    else:
        if monitor_id in _local_storage:
            _local_storage[monitor_id].update(kwargs)
            return _local_storage[monitor_id]
        return None


def delete_monitor(monitor_id: str) -> bool:
    if USE_DYNAMODB:
        table = get_dynamodb_resource()
        existing = get_monitor(monitor_id)
        if existing is None:
            return False
        table.delete_item(Key={"id": monitor_id})
        return True
    else:
        if monitor_id in _local_storage:
            del _local_storage[monitor_id]
            return True
        return False
