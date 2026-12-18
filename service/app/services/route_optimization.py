import asyncpg

_OPTIONS_SQL = """
SELECT
    shipment_key,
    shipment_code,
    supplier_key,
    supplier_name,
    supplier_city,
    facility_key,
    facility_name,
    delay_status,
    option_rank,
    option_name,
    option_detail,
    mode,
    carrier,
    transit_days,
    extra_cost_usd,
    risk_level
FROM hub.v_route_option
"""

_SUPPLIERS_SQL = """
SELECT DISTINCT
    supplier_key,
    supplier_name || ' – ' || supplier_city AS label
FROM hub.v_route_option
ORDER BY label
"""

_FACILITIES_SQL = """
SELECT DISTINCT facility_key, facility_name
FROM hub.v_route_option
ORDER BY facility_name
"""


def _row(record: asyncpg.Record) -> dict:
    data = dict(record)
    if data["extra_cost_usd"] is not None:
        data["extra_cost_usd"] = float(data["extra_cost_usd"])
    return data


async def fetch_route_options(
    pool: asyncpg.Pool,
    *,
    supplier_key: int | None = None,
    facility_key: int | None = None,
    risk_level: str | None = None,
) -> list[dict]:
    clauses: list[str] = []
    arguments: list[object] = []
    if supplier_key is not None:
        arguments.append(supplier_key)
        clauses.append(f"supplier_key = ${len(arguments)}")
    if facility_key is not None:
        arguments.append(facility_key)
        clauses.append(f"facility_key = ${len(arguments)}")
    if risk_level is not None:
        arguments.append(risk_level)
        clauses.append(f"risk_level = ${len(arguments)}")
    where = f"WHERE {' AND '.join(clauses)}" if clauses else ""
    query = f"""
{_OPTIONS_SQL}
{where}
ORDER BY
    CASE risk_level
        WHEN 'high' THEN 0
        WHEN 'medium' THEN 1
        ELSE 2
    END,
    shipment_code,
    option_rank
"""
    async with pool.acquire() as connection:
        rows = await connection.fetch(query, *arguments)
    return [_row(row) for row in rows]


async def fetch_route_filters(pool: asyncpg.Pool) -> dict:
    async with pool.acquire() as connection:
        suppliers = await connection.fetch(_SUPPLIERS_SQL)
        facilities = await connection.fetch(_FACILITIES_SQL)
    return {
        "suppliers": [dict(row) for row in suppliers],
        "facilities": [dict(row) for row in facilities],
    }
