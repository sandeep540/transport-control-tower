from datetime import date
from typing import Literal

from pydantic import BaseModel

DemandHorizon = Literal["next_4_weeks", "all"]


class FacilityOption(BaseModel):
    facility_key: int
    facility_name: str


class SkuOption(BaseModel):
    sku_key: int
    sku_name: str


class DemandForecastFilters(BaseModel):
    facilities: list[FacilityOption]
    skus: list[SkuOption]


class DemandWeek(BaseModel):
    week_start: date
    qty: int


class DemandForecast(BaseModel):
    facility_key: int
    facility_name: str
    sku_key: int
    sku_name: str
    horizon: DemandHorizon
    forecast_demand_qty: int
    prior_actual_qty: int
    demand_change_pct: float | None = None
    stock_exceeded: bool
    history: list[DemandWeek]
    forecast: list[DemandWeek]
