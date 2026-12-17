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
    coverage_days,
    projected_stockout_date,
    status
FROM hub.v_inventory_forecast
"""


async def fetch_inventory_forecast(
    pool: asyncpg.Pool,
    *,
    status: str | None = None,
    facility_key: int | None = None,
) -> list[dict]:
    clauses: list[str] = []
    arguments: list[object] = []
    if status is not None:
        arguments.append(status)
        clauses.append(f"status = ${len(arguments)}")
    if facility_key is not None:
        arguments.append(facility_key)
        clauses.append(f"facility_key = ${len(arguments)}")
    where = f"WHERE {' AND '.join(clauses)}" if clauses else ""
    query = f"""
{_FORECAST_SQL}
{where}
ORDER BY facility_name, sku_name
"""
    async with pool.acquire() as connection:
        rows = await connection.fetch(query, *arguments)
    return [dict(row) for row in rows]
