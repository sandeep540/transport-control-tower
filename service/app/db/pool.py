from collections.abc import AsyncIterator

import asyncpg
from fastapi import HTTPException, Request
from loguru import logger

from app.core.config import Settings
from app.core.logging import safe_exception_text


async def create_pool(settings: Settings) -> asyncpg.Pool:
    logger.info(
        "Opening database pool host={} port={} db={}",
        settings.postgres_host,
        settings.postgres_port,
        settings.postgres_db,
    )
    try:
        pool = await asyncpg.create_pool(
            settings.asyncpg_dsn,
            min_size=1,
            max_size=10,
            timeout=10,
        )
    except Exception as exc:
        logger.error("Database pool creation failed: {}", safe_exception_text(exc))
        raise RuntimeError("Database pool creation failed") from None
    logger.info(
        "Database pool ready host={} port={} db={}",
        settings.postgres_host,
        settings.postgres_port,
        settings.postgres_db,
    )
    return pool


async def close_pool(pool: asyncpg.Pool | None) -> None:
    if pool is not None:
        await pool.close()


async def get_pool(request: Request) -> AsyncIterator[asyncpg.Pool]:
    pool: asyncpg.Pool | None = getattr(request.app.state, "pool", None)
    if pool is None:
        raise HTTPException(status_code=503, detail="database unavailable")
    yield pool
