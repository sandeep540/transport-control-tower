import asyncpg

_DEPENDENCY_SQL = """
SELECT
    supplier_key,
    supplier_name,
    po_key,
    po_code,
    shipment_key,
    shipment_code,
    sku_key,
    sku_name,
    qty,
    facility_key,
    facility_name,
    lane_mode,
    carrier,
    shipment_status,
    delay_status,
    coverage_days,
    inventory_status,
    delay_days,
    weather_condition,
    external_event,
    line_value_usd,
    inventory_risk
FROM hub.v_dependency
ORDER BY
    CASE
        WHEN delay_status IN ('delayed', 'at_risk') AND coverage_days < 14 THEN 0
        WHEN delay_status IN ('delayed', 'at_risk') THEN 1
        ELSE 2
    END,
    supplier_name,
    facility_name,
    sku_name
"""

_NUMERIC = ("coverage_days", "line_value_usd")
_LATE = ("delayed", "at_risk")
_INVENTORY_BUCKETS = ("stockout_risk", "watch", "healthy")


def _row(record: asyncpg.Record) -> dict:
    data = dict(record)
    for key in _NUMERIC:
        if data[key] is not None:
            data[key] = float(data[key])
    if data["coverage_days"] is None:
        data["gap_days"] = None
    else:
        data["gap_days"] = round(data["coverage_days"] - data["delay_days"], 1)
    return data


def _is_short(row: dict) -> bool:
    coverage = row["coverage_days"]
    return row["delay_status"] in _LATE and coverage is not None and coverage < 14


async def fetch_dependency(pool: asyncpg.Pool) -> dict:
    async with pool.acquire() as connection:
        records = await connection.fetch(_DEPENDENCY_SQL)
    lines = [_row(record) for record in records]
    short = [row for row in lines if _is_short(row)]

    buckets: dict[int, dict] = {}
    for row in lines:
        if row["delay_status"] not in _LATE:
            continue
        bucket = buckets.get(row["supplier_key"])
        if bucket is None:
            bucket = {
                "supplier_key": row["supplier_key"],
                "supplier_name": row["supplier_name"],
                "stockout_risk": 0.0,
                "watch": 0.0,
                "healthy": 0.0,
            }
            buckets[row["supplier_key"]] = bucket
        status = row["inventory_status"]
        if status not in _INVENTORY_BUCKETS:
            status = "healthy"
        bucket[status] += row["line_value_usd"]

    suppliers = sorted(
        buckets.values(),
        key=lambda item: -(item["stockout_risk"] + item["watch"] + item["healthy"]),
    )
    for supplier in suppliers:
        for field in _INVENTORY_BUCKETS:
            supplier[field] = round(supplier[field], 2)

    return {
        "summary": {
            "open_lines": len(lines),
            "short_lines": len(short),
            "exposure_usd": round(sum(row["line_value_usd"] for row in short), 2),
            "warehouses_affected": len({row["facility_key"] for row in short}),
        },
        "suppliers": suppliers,
        "lines": lines,
    }
