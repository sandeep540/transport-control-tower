from typing import Literal

from pydantic import BaseModel

RiskLevel = Literal["high", "medium", "low"]
RiskLabel = Literal["Critical", "Medium", "Low"]


class SupplierRiskRow(BaseModel):
    supplier_key: int
    supplier_code: str
    supplier_name: str
    city: str
    country: str
    on_time_pct: float | None = None
    delay_rate_pct: float | None = None
    reliability_pct: float | None = None
    delay_probability_pct: float | None = None
    avg_lead_time_days: float | None = None
    external_risk: str
    risk_level: RiskLevel
    risk_label: RiskLabel
    risk_detail: str


class SupplierRiskSummary(BaseModel):
    suppliers_monitored: int
    high_risk_suppliers: int
    average_reliability_pct: float | None = None
    supplier_alerts: int


class SupplierRiskResponse(BaseModel):
    summary: SupplierRiskSummary
    suppliers: list[SupplierRiskRow]
