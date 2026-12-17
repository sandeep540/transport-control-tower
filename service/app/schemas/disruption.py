from datetime import date
from typing import Literal

from pydantic import BaseModel

Severity = Literal["Critical", "Medium", "Low"]
ModelStatus = Literal["active"]


class PredictionFactor(BaseModel):
    label: str
    value: str


class ActivePrediction(BaseModel):
    prediction_key: str
    model_id: str
    prediction: str
    entity: str
    probability_pct: float
    expected_impact: str
    predicted_date: date | None = None
    model: str
    severity: Severity
    explanation: str
    detail: str
    factors: list[PredictionFactor]


class ModelCatalogEntry(BaseModel):
    model_id: str
    display_name: str
    version: str
    library: str
    status: ModelStatus


class DisruptionResponse(BaseModel):
    predictions: list[ActivePrediction]
    model_catalog: list[ModelCatalogEntry]
    future_libraries: list[str]
