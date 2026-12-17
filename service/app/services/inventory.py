import asyncpg

_FORECAST_SQL = """
SELECT
    facility_key,
    facility_name,
    sku_key,
    sku_name,
    as_of_date,
    on_hand_qty,
    inbound_qty,
    safety_stock_qty,
    daily_demand_qty,
    forecast_demand_qty,
    coverage_days,
    depletion_days,
    projected_stockout_date,
    status,
    risk_level
FROM hub.v_inventory_forecast
"""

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


async def fetch_inventory_forecast(
    pool: asyncpg.Pool,
    *,
    status: list[str] | None = None,
    facility_key: int | None = None,
    sku_key: int | None = None,
) -> list[dict]:
    clauses: list[str] = []
    arguments: list[object] = []
    if status:
        arguments.append(status)
        clauses.append(f"status = ANY(${len(arguments)}::text[])")
    if facility_key is not None:
        arguments.append(facility_key)
        clauses.append(f"facility_key = ${len(arguments)}")
    if sku_key is not None:
        arguments.append(sku_key)
        clauses.append(f"sku_key = ${len(arguments)}")
    where = f"WHERE {' AND '.join(clauses)}" if clauses else ""
    query = f"""
{_FORECAST_SQL}
{where}
ORDER BY facility_name, sku_name
"""
    async with pool.acquire() as connection:
        rows = await connection.fetch(query, *arguments)
    return [dict(row) for row in rows]


async def fetch_inventory_filters(pool: asyncpg.Pool) -> dict:
    async with pool.acquire() as connection:
        facilities = await connection.fetch(_FACILITIES_SQL)
        skus = await connection.fetch(_SKUS_SQL)
    return {
        "facilities": [dict(row) for row in facilities],
        "skus": [dict(row) for row in skus],
    }
