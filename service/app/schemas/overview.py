from typing import Literal

from pydantic import BaseModel

DelayStatus = Literal["delayed", "at_risk", "on_track"]
Tone = Literal["emerald", "rose", "amber"]
MetricColor = Literal["emerald", "red", "amber"]
AlertColor = Literal["red", "amber"]
ActivityKind = Literal["risk", "lane", "forecast"]
DistributionName = Literal["Critical", "Medium", "Low"]
DistributionColor = Literal["rose", "amber", "emerald"]


class OverviewKpi(BaseModel):
    label: str
    value: float
    suffix: str | None = None
    delta: str
    tone: Tone
    metric_color: MetricColor | None = None


class OverviewShipment(BaseModel):
    shipment_key: int
    shipment_code: str
    supplier_name: str
    facility_name: str
    delay_status: DelayStatus
    lat: float
    lon: float


class OverviewAlert(BaseModel):
    title: str
    detail: str
    color: AlertColor


class OverviewTrendPoint(BaseModel):
    label: str
    score: float


class OverviewActivity(BaseModel):
    id: ActivityKind
    text: str
    time: str


class OverviewPerformancePoint(BaseModel):
    month: str
    on_time_pct: float
    delayed_pct: float


class OverviewDistribution(BaseModel):
    name: DistributionName
    count: int
    color: DistributionColor


class OverviewResponse(BaseModel):
    kpis: list[OverviewKpi]
    shipments: list[OverviewShipment]
    alerts: list[OverviewAlert]
    risk_trend: list[OverviewTrendPoint]
    activity: list[OverviewActivity]
    performance: list[OverviewPerformancePoint]
    on_time_pct: float | None = None
    performance_subtitle: str
    distribution: list[OverviewDistribution]
