from typing import Annotated

import asyncpg
from fastapi import APIRouter, Depends, HTTPException, Query
from loguru import logger

from app.core.logging import safe_exception_text
from app.db.pool import get_pool
from app.schemas.inventory import InventoryForecast, InventoryStatus
from app.services.inventory import fetch_inventory_forecast

router = APIRouter()


@router.get("/inventory-forecast", response_model=list[InventoryForecast])
async def inventory_forecast(
    pool: Annotated[asyncpg.Pool, Depends(get_pool)],
    status: Annotated[InventoryStatus | None, Query()] = None,
    facility_key: Annotated[int | None, Query()] = None,
) -> list[dict]:
    try:
        return await fetch_inventory_forecast(
            pool,
            status=status,
            facility_key=facility_key,
        )
    except Exception as exc:
        logger.error("Inventory forecast query failed: {}", safe_exception_text(exc))
        raise HTTPException(status_code=503, detail="database unavailable") from None
