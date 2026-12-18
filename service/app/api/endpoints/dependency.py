from typing import Annotated

import asyncpg
from fastapi import APIRouter, Depends, HTTPException
from loguru import logger

from app.core.logging import safe_exception_text
from app.db.pool import get_pool
from app.schemas.dependency import DependencyResponse
from app.services.dependency import fetch_dependency

router = APIRouter()


@router.get("/dependency-mapping", response_model=DependencyResponse)
async def dependency_mapping(
    pool: Annotated[asyncpg.Pool, Depends(get_pool)],
) -> dict:
    try:
        return await fetch_dependency(pool)
    except Exception as exc:
        logger.error("Dependency mapping query failed: {}", safe_exception_text(exc))
        raise HTTPException(status_code=503, detail="database unavailable") from None
