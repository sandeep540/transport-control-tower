from dataclasses import dataclass
from datetime import date
from typing import Protocol

Severity = str


@dataclass(frozen=True)
class ModelScore:
    probability: float
    severity: Severity
    impact: str
    predicted_date: date | None
    explanation: str
    detail: str
    factors: tuple[tuple[str, str], ...]
    entity: str


class DisruptionModel(Protocol):
    model_id: str
    display_name: str
    version: str
    library: str

    def predict(self, features: dict) -> ModelScore:
        """Score one feature row. Callers drop Low severity results."""


def score_probability(raw: float) -> tuple[float, str]:
    probability = round(min(0.95, max(0.0, raw)), 2)
    if probability >= 0.80:
        return probability, "Critical"
    if probability >= 0.50:
        return probability, "Medium"
    return probability, "Low"


def format_number(value: float) -> str:
    rounded = round(float(value), 1)
    if rounded == int(rounded):
        return str(int(rounded))
    return f"{rounded:.1f}"


def format_date(value: date | None) -> str:
    if value is None:
        return "unknown"
    return value.strftime("%b %d, %Y")


def as_date(value: object) -> date | None:
    if value is None:
        return None
    if isinstance(value, date):
        return value
    return None
