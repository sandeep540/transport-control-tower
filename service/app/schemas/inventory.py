from datetime import date
from typing import Literal

from pydantic import BaseModel

InventoryStatus = Literal["healthy", "watch", "stockout_risk"]
RiskLevel = Literal["Critical", "Medium", "Low"]


class InventoryForecast(BaseModel):
    facility_key: int
    facility_name: str
    sku_key: int
    sku_name: str
    as_of_date: date
    on_hand_qty: int
    inbound_qty: int
    safety_stock_qty: int
    daily_demand_qty: float | None = None
    forecast_demand_qty: int | None = None
    coverage_days: float | None = None
    depletion_days: int | None = None
    projected_stockout_date: date | None = None
    status: InventoryStatus
    risk_level: RiskLevel


class FacilityOption(BaseModel):
    facility_key: int
    facility_name: str


class SkuOption(BaseModel):
    sku_key: int
    sku_name: str


class InventoryFilters(BaseModel):
    facilities: list[FacilityOption]
    skus: list[SkuOption]
