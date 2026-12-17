from typing import Annotated

import asyncpg
from fastapi import APIRouter, Depends, HTTPException
from loguru import logger

from app.core.logging import safe_exception_text
from app.db.pool import get_pool
from app.schemas.disruption import DisruptionResponse
from app.services.disruption import fetch_disruption_predictions

router = APIRouter()


@router.get("/disruption-predictions", response_model=DisruptionResponse)
async def disruption_predictions(
    pool: Annotated[asyncpg.Pool, Depends(get_pool)],
) -> dict:
    try:
        return await fetch_disruption_predictions(pool)
    except Exception as exc:
        logger.error(
            "Disruption prediction query failed: {}",
            safe_exception_text(exc),
        )
        raise HTTPException(status_code=503, detail="database unavailable") from None
