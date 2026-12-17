import asyncpg

_SUPPLIER_RISK_SQL = """
SELECT
    supplier_key,
    supplier_code,
    supplier_name,
    city,
    country,
    on_time_pct,
    delay_rate_pct,
    reliability_pct,
    delay_probability_pct,
    avg_lead_time_days,
    external_risk,
    risk_level,
    risk_label,
    risk_detail
FROM hub.v_supplier_risk
ORDER BY
    CASE risk_level
        WHEN 'high' THEN 0
        WHEN 'medium' THEN 1
        ELSE 2
    END,
    supplier_name
"""

_NUMERIC = (
    "on_time_pct",
    "delay_rate_pct",
    "reliability_pct",
    "delay_probability_pct",
    "avg_lead_time_days",
)


def _row(record: asyncpg.Record) -> dict:
    data = dict(record)
    for key in _NUMERIC:
        if data[key] is not None:
            data[key] = float(data[key])
    return data


async def fetch_supplier_risk(pool: asyncpg.Pool) -> dict:
    async with pool.acquire() as connection:
        records = await connection.fetch(_SUPPLIER_RISK_SQL)
    suppliers = [_row(record) for record in records]
    reliabilities = [
        row["reliability_pct"]
        for row in suppliers
        if row["reliability_pct"] is not None
    ]
    average = (
        round(sum(reliabilities) / len(reliabilities), 1) if reliabilities else None
    )
    return {
        "summary": {
            "suppliers_monitored": len(suppliers),
            "high_risk_suppliers": sum(
                1 for row in suppliers if row["risk_level"] == "high"
            ),
            "average_reliability_pct": average,
            "supplier_alerts": sum(
                1
                for row in suppliers
                if row["external_risk"] != "Normal" or row["risk_level"] != "low"
            ),
        },
        "suppliers": suppliers,
    }
