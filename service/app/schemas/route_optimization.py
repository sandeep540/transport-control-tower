from typing import Literal

from pydantic import BaseModel

RouteRiskLevel = Literal["low", "medium", "high"]
DelayStatus = Literal["delayed", "at_risk"]


class RouteOption(BaseModel):
    shipment_key: int
    shipment_code: str
    supplier_key: int
    supplier_name: str
    supplier_city: str
    facility_key: int
    facility_name: str
    delay_status: DelayStatus
    option_rank: int
    option_name: str
    option_detail: str
    mode: str
    carrier: str
    transit_days: int
    extra_cost_usd: float
    risk_level: RouteRiskLevel


class RouteSupplierOption(BaseModel):
    supplier_key: int
    label: str


class RouteFacilityOption(BaseModel):
    facility_key: int
    facility_name: str


class RouteOptimizationFilters(BaseModel):
    suppliers: list[RouteSupplierOption]
    facilities: list[RouteFacilityOption]
