from decimal import Decimal

import asyncpg

import app.models  # noqa: F401  (registers placeholder models)
from app.models.registry import FUTURE_LIBRARIES, registry

_SHIPMENT_SQL = """
SELECT
    d.shipment_key,
    d.shipment_code,
    d.supplier_name,
    d.delay_days,
    d.planned_eta,
    d.revised_eta,
    d.logistics_severity,
    d.weather_condition,
    d.weather_severity,
    d.delay_days_estimate,
    d.planned_transit_days,
    r.delay_rate_pct
FROM hub.v_shipment_delay AS d
LEFT JOIN hub.v_supplier_risk AS r ON r.supplier_key = d.supplier_key
ORDER BY d.supplier_name, d.shipment_code
"""

_INVENTORY_SQL = """
SELECT
    facility_key,
    facility_name,
    sku_key,
    sku_name,
    on_hand_qty,
    inbound_qty,
    safety_stock_qty,
    coverage_days,
    projected_stockout_date,
    status
FROM hub.v_inventory_forecast
ORDER BY facility_name, sku_name
"""

_DEMAND_SQL = """
SELECT
    facility_key,
    facility_name,
    sku_key,
    sku_name,
    recent_actual_qty,
    next_week_start,
    forecast_qty,
    variance_pct,
    status
FROM hub.v_demand_forecast
ORDER BY sku_name, facility_name
"""

_SEVERITY_RANK = {"Critical": 0, "Medium": 1, "Low": 2}

_SOURCES = (
    ("supplier-delay", _SHIPMENT_SQL, lambda row: f"supplier-delay:{row['shipment_key']}"),
    (
        "inventory-shortage",
        _INVENTORY_SQL,
        lambda row: f"inventory-shortage:{row['facility_key']}:{row['sku_key']}",
    ),
    (
        "demand-surge",
        _DEMAND_SQL,
        lambda row: f"demand-surge:{row['facility_key']}:{row['sku_key']}",
    ),
)


def _features(record: asyncpg.Record) -> dict:
    data = dict(record)
    for key, value in data.items():
        if isinstance(value, Decimal):
            data[key] = float(value)
    return data


async def fetch_disruption_predictions(pool: asyncpg.Pool) -> dict:
    predictions: list[dict] = []
    async with pool.acquire() as connection:
        for model_id, query, key_for in _SOURCES:
            model = registry.get(model_id)
            records = await connection.fetch(query)
            for record in records:
                features = _features(record)
                score = model.predict(features)
                if score.severity == "Low":
                    continue
                predictions.append(
                    {
                        "prediction_key": key_for(features),
                        "model_id": model.model_id,
                        "prediction": model.display_name,
                        "entity": score.entity,
                        "probability_pct": round(score.probability * 100, 1),
                        "expected_impact": score.impact,
                        "predicted_date": score.predicted_date,
                        "model": f"{model.display_name} {model.version}",
                        "severity": score.severity,
                        "explanation": score.explanation,
                        "detail": score.detail,
                        "factors": [
                            {"label": label, "value": value}
                            for label, value in score.factors
                        ],
                    }
                )
    predictions.sort(
        key=lambda row: (
            _SEVERITY_RANK[row["severity"]],
            row["prediction"],
            row["entity"],
        )
    )
    return {
        "predictions": predictions,
        "model_catalog": registry.catalog(),
        "future_libraries": list(FUTURE_LIBRARIES),
    }
