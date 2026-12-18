from datetime import timedelta

import asyncpg

_WEEKS_SQL = """
SELECT
    facility_name,
    sku_name,
    week_start,
    actual_qty,
    forecast_qty
FROM hub.v_demand_week
WHERE facility_key = $1
  AND sku_key = $2
ORDER BY week_start
"""

_NAMES_SQL = """
SELECT fac.facility_name, sku.sku_name
FROM hub.dim_facility AS fac
CROSS JOIN hub.dim_sku AS sku
WHERE fac.facility_key = $1
  AND sku.sku_key = $2
"""

_STOCK_SQL = """
SELECT on_hand_qty + inbound_qty AS available_qty
FROM hub.fact_inventory
WHERE facility_key = $1
  AND sku_key = $2
ORDER BY as_of_date DESC
LIMIT 1
"""

_CURRENT_WEEK_SQL = "SELECT date_trunc('week', CURRENT_DATE)::date"

_FACILITIES_SQL = """
SELECT facility_key, facility_name
FROM hub.dim_facility
ORDER BY facility_name
"""

_SKUS_SQL = """
SELECT sku_key, sku_name
FROM hub.dim_sku
ORDER BY sku_name
"""


def _quantity(value: object) -> int:
    return int(value)


async def fetch_demand_forecast_filters(pool: asyncpg.Pool) -> dict:
    async with pool.acquire() as connection:
        facilities = await connection.fetch(_FACILITIES_SQL)
        skus = await connection.fetch(_SKUS_SQL)
    return {
        "facilities": [dict(row) for row in facilities],
        "skus": [dict(row) for row in skus],
    }


async def fetch_demand_forecast(
    pool: asyncpg.Pool,
    *,
    facility_key: int,
    sku_key: int,
    horizon: str,
) -> dict:
    async with pool.acquire() as connection:
        records = await connection.fetch(_WEEKS_SQL, facility_key, sku_key)
        names = await connection.fetchrow(_NAMES_SQL, facility_key, sku_key)
        stock = await connection.fetchrow(_STOCK_SQL, facility_key, sku_key)
        current_week = await connection.fetchval(_CURRENT_WEEK_SQL)

    facility_name = names["facility_name"] if names else ""
    sku_name = names["sku_name"] if names else ""
    history: list[dict] = []
    forecast_weeks: list[dict] = []
    for record in records:
        week = {"week_start": record["week_start"], "qty": 0}
        if record["actual_qty"] is not None:
            week["qty"] = _quantity(record["actual_qty"])
            history.append(week)
        else:
            week["qty"] = _quantity(record["forecast_qty"])
            forecast_weeks.append(week)

    if horizon == "next_4_weeks":
        window_end = current_week + timedelta(days=28)
        forecast = [
            week
            for week in forecast_weeks
            if current_week <= week["week_start"] < window_end
        ]
    else:
        forecast = forecast_weeks

    forecast_demand_qty = sum(week["qty"] for week in forecast)
    prior = history[-len(forecast) :] if forecast else []
    history = history[-4:]
    prior_actual_qty = sum(week["qty"] for week in prior)
    if prior and prior_actual_qty:
        demand_change_pct = round(
            (forecast_demand_qty - prior_actual_qty) / prior_actual_qty * 100,
            1,
        )
    else:
        demand_change_pct = None

    available_qty = _quantity(stock["available_qty"]) if stock else None
    stock_exceeded = available_qty is not None and forecast_demand_qty > available_qty

    return {
        "facility_key": facility_key,
        "facility_name": facility_name,
        "sku_key": sku_key,
        "sku_name": sku_name,
        "horizon": horizon,
        "forecast_demand_qty": forecast_demand_qty,
        "prior_actual_qty": prior_actual_qty,
        "demand_change_pct": demand_change_pct,
        "stock_exceeded": stock_exceeded,
        "history": history,
        "forecast": forecast,
    }
