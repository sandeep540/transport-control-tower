from typing import Annotated

import asyncpg
from fastapi import APIRouter, Depends, HTTPException
from loguru import logger

from app.core.logging import safe_exception_text
from app.db.pool import get_pool
from app.schemas.supplier_risk import SupplierRiskResponse
from app.services.supplier_risk import fetch_supplier_risk

router = APIRouter()


@router.get("/supplier-risk", response_model=SupplierRiskResponse)
async def supplier_risk(
    pool: Annotated[asyncpg.Pool, Depends(get_pool)],
) -> dict:
    try:
        return await fetch_supplier_risk(pool)
    except Exception as exc:
        logger.error("Supplier risk query failed: {}", safe_exception_text(exc))
        raise HTTPException(status_code=503, detail="database unavailable") from None
