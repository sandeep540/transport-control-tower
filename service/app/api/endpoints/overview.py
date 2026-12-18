from typing import Annotated

import asyncpg
from fastapi import APIRouter, Depends, HTTPException, Query
from loguru import logger
from pydantic import AfterValidator

from app.core.logging import safe_exception_text
from app.db.pool import get_pool
from app.schemas.overview import OverviewResponse
from app.services.overview import fetch_overview

router = APIRouter()


def _allowed_days(value: int) -> int:
    if value not in (7, 30, 90):
        raise ValueError("days must be 7, 30, or 90")
    return value


OverviewDays = Annotated[int, AfterValidator(_allowed_days)]


@router.get("/overview", response_model=OverviewResponse)
async def overview(
    pool: Annotated[asyncpg.Pool, Depends(get_pool)],
    days: Annotated[OverviewDays, Query()] = 7,
) -> dict:
    try:
        return await fetch_overview(pool, days)
    except Exception as exc:
        logger.error("Overview query failed: {}", safe_exception_text(exc))
        raise HTTPException(status_code=503, detail="database unavailable") from None
