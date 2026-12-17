from datetime import date
from typing import Literal

from pydantic import BaseModel

InventoryStatus = Literal["healthy", "watch", "stockout_risk"]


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
    coverage_days: float | None = None
    projected_stockout_date: date | None = None
    status: InventoryStatus
