from typing import Annotated

import asyncpg
from fastapi import APIRouter, Depends, HTTPException, Query
from loguru import logger

from app.core.logging import safe_exception_text
from app.db.pool import get_pool
from app.schemas.demand_forecast import (
    DemandForecast,
    DemandForecastFilters,
    DemandHorizon,
)
from app.services.demand_forecast import (
    fetch_demand_forecast,
    fetch_demand_forecast_filters,
)

router = APIRouter()


@router.get("/demand-forecast-filters", response_model=DemandForecastFilters)
async def demand_forecast_filters(
    pool: Annotated[asyncpg.Pool, Depends(get_pool)],
) -> dict:
    try:
        return await fetch_demand_forecast_filters(pool)
    except Exception as exc:
        logger.error("Demand forecast filter query failed: {}", safe_exception_text(exc))
        raise HTTPException(status_code=503, detail="database unavailable") from None


@router.get("/demand-forecast", response_model=DemandForecast)
async def demand_forecast(
    pool: Annotated[asyncpg.Pool, Depends(get_pool)],
    facility_key: Annotated[int, Query()],
    sku_key: Annotated[int, Query()],
    horizon: Annotated[DemandHorizon, Query()],
) -> dict:
    try:
        return await fetch_demand_forecast(
            pool,
            facility_key=facility_key,
            sku_key=sku_key,
            horizon=horizon,
        )
    except Exception as exc:
        logger.error("Demand forecast query failed: {}", safe_exception_text(exc))
        raise HTTPException(status_code=503, detail="database unavailable") from None
