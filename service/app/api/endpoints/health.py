from typing import Annotated

import asyncpg
from fastapi import APIRouter, Depends, HTTPException
from loguru import logger

from app.core.logging import safe_exception_text
from app.db.pool import get_pool
from app.schemas.health import HealthResponse

router = APIRouter()


@router.get("/healthz", response_model=HealthResponse)
async def healthz(pool: Annotated[asyncpg.Pool, Depends(get_pool)]) -> HealthResponse:
    try:
        async with pool.acquire() as connection:
            await connection.fetchval("SELECT 1")
    except Exception as exc:
        logger.error("Health check database query failed: {}", safe_exception_text(exc))
        raise HTTPException(status_code=503, detail="database unavailable") from None
    return HealthResponse(status="ok")
