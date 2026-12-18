from typing import Literal

from pydantic import BaseModel

DelayStatus = Literal["delayed", "at_risk", "on_track"]
InventoryStatus = Literal["stockout_risk", "watch", "healthy"]
InventoryRisk = Literal["Critical", "Medium", "Low"]


class DependencySummary(BaseModel):
    open_lines: int
    short_lines: int
    exposure_usd: float
    warehouses_affected: int


class DependencySupplier(BaseModel):
    supplier_key: int
    supplier_name: str
    stockout_risk: float
    watch: float
    healthy: float


class DependencyLine(BaseModel):
    supplier_key: int
    supplier_name: str
    po_key: int
    po_code: str
    shipment_key: int
    shipment_code: str
    sku_key: int
    sku_name: str
    qty: int
    facility_key: int
    facility_name: str
    lane_mode: str
    carrier: str
    shipment_status: str
    delay_status: DelayStatus
    coverage_days: float | None = None
    inventory_status: InventoryStatus | None = None
    delay_days: int
    weather_condition: str | None = None
    external_event: str
    line_value_usd: float
    inventory_risk: InventoryRisk
    gap_days: float | None = None


class DependencyResponse(BaseModel):
    summary: DependencySummary
    suppliers: list[DependencySupplier]
    lines: list[DependencyLine]
