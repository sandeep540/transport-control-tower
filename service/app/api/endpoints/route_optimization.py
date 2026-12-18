from typing import Annotated

import asyncpg
from fastapi import APIRouter, Depends, HTTPException, Query
from loguru import logger

from app.core.logging import safe_exception_text
from app.db.pool import get_pool
from app.schemas.route_optimization import RouteOptimizationFilters, RouteOption, RouteRiskLevel
from app.services.route_optimization import fetch_route_filters, fetch_route_options

router = APIRouter()


@router.get("/route-optimization-filters", response_model=RouteOptimizationFilters)
async def route_optimization_filters(
    pool: Annotated[asyncpg.Pool, Depends(get_pool)],
) -> dict:
    try:
        return await fetch_route_filters(pool)
    except Exception as exc:
        logger.error("Route optimization filter query failed: {}", safe_exception_text(exc))
        raise HTTPException(status_code=503, detail="database unavailable") from None


@router.get("/route-optimization", response_model=list[RouteOption])
async def route_optimization(
    pool: Annotated[asyncpg.Pool, Depends(get_pool)],
    supplier_key: Annotated[int | None, Query()] = None,
    facility_key: Annotated[int | None, Query()] = None,
    risk_level: Annotated[RouteRiskLevel | None, Query()] = None,
) -> list[dict]:
    try:
        return await fetch_route_options(
            pool,
            supplier_key=supplier_key,
            facility_key=facility_key,
            risk_level=risk_level,
        )
    except Exception as exc:
        logger.error("Route optimization query failed: {}", safe_exception_text(exc))
        raise HTTPException(status_code=503, detail="database unavailable") from None
