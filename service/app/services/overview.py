import asyncpg

_SNAPSHOT_SQL = """
WITH ship AS (
  SELECT
    count(*) AS n,
    count(*) FILTER (WHERE status IN ('delayed', 'at_risk')) AS exposed,
    count(*) FILTER (WHERE status = 'delayed') AS delayed,
    count(*) FILTER (WHERE status = 'at_risk') AS at_risk,
    count(*) FILTER (WHERE status = 'on_track') AS on_track
  FROM hub.v_shipment_delay
),
sup AS (
  SELECT
    count(*) AS n,
    count(*) FILTER (WHERE risk_level = 'high') AS high_n,
    count(*) FILTER (WHERE risk_level = 'medium') AS medium_n,
    count(*) FILTER (WHERE risk_level = 'low') AS low_n,
    coalesce(sum(
      CASE risk_level
        WHEN 'high' THEN 100
        WHEN 'medium' THEN 50
        ELSE 0
      END
    ), 0) AS points
  FROM hub.v_supplier_risk
),
inv AS (
  SELECT
    count(*) AS n,
    count(*) FILTER (WHERE status = 'stockout_risk') AS exposed,
    count(*) FILTER (WHERE status <> 'stockout_risk') AS healthy
  FROM hub.v_inventory_forecast
)
SELECT
  ship.n AS open_shipments,
  ship.exposed AS exposed_shipments,
  ship.delayed AS delayed_shipments,
  ship.at_risk AS at_risk_shipments,
  ship.on_track AS on_track_shipments,
  sup.n AS suppliers,
  sup.high_n AS high_suppliers,
  sup.medium_n AS medium_suppliers,
  sup.low_n AS low_suppliers,
  sup.points AS supplier_points,
  inv.n AS inventory_rows,
  inv.exposed AS stockout_rows,
  inv.healthy AS healthy_rows
FROM ship
CROSS JOIN sup
CROSS JOIN inv
"""

_WINDOW_SQL = """
SELECT
  count(*) FILTER (
    WHERE s.ship_date >= CURRENT_DATE - $1::int + 1
      AND s.ship_date <= CURRENT_DATE
  ) AS active_current,
  count(*) FILTER (
    WHERE s.ship_date >= CURRENT_DATE - ($1::int * 2) + 1
      AND s.ship_date <= CURRENT_DATE - $1::int
  ) AS active_prior,
  count(*) FILTER (
    WHERE delay.status = 'delayed'
      AND s.ship_date >= CURRENT_DATE - $1::int + 1
      AND s.ship_date <= CURRENT_DATE
  ) AS delayed_current,
  count(*) FILTER (
    WHERE delay.status = 'delayed'
      AND s.ship_date >= CURRENT_DATE - ($1::int * 2) + 1
      AND s.ship_date <= CURRENT_DATE - $1::int
  ) AS delayed_prior
FROM hub.fact_shipment AS s
JOIN hub.v_shipment_delay AS delay ON delay.shipment_key = s.shipment_key
"""

_MAP_SQL = """
SELECT
  shipment_key,
  shipment_code,
  supplier_name,
  facility_name,
  delay_status,
  lat,
  lon
FROM hub.v_shipment_position
WHERE ship_date >= CURRENT_DATE - $1::int + 1
  AND ship_date <= CURRENT_DATE
ORDER BY shipment_code
"""

_TREND_DAILY_SQL = """
WITH days AS (
  SELECT generate_series(
    CURRENT_DATE - $1::int + 1,
    CURRENT_DATE,
    interval '1 day'
  )::date AS day
),
departures AS (
  SELECT
    s.ship_date AS day,
    count(*) AS n,
    count(*) FILTER (
      WHERE s.delay_days > 0 OR s.status = 'delayed'
    ) AS delayed
  FROM hub.fact_shipment AS s
  WHERE s.ship_date >= CURRENT_DATE - $1::int + 1
    AND s.ship_date <= CURRENT_DATE
  GROUP BY s.ship_date
)
SELECT
  trim(to_char(days.day, CASE WHEN $1::int = 7 THEN 'Dy' ELSE 'FMMon FMDD' END)) AS label,
  coalesce(round(100.0 * departures.delayed / nullif(departures.n, 0)), 0) AS score
FROM days
LEFT JOIN departures ON departures.day = days.day
ORDER BY days.day
"""

_TREND_WEEKLY_SQL = """
WITH weeks AS (
  SELECT generate_series(
    date_trunc('week', CURRENT_DATE - $1::int + 1)::date,
    date_trunc('week', CURRENT_DATE)::date,
    interval '1 week'
  )::date AS week_start
),
departures AS (
  SELECT
    date_trunc('week', s.ship_date)::date AS week_start,
    count(*) AS n,
    count(*) FILTER (
      WHERE s.delay_days > 0 OR s.status = 'delayed'
    ) AS delayed
  FROM hub.fact_shipment AS s
  WHERE s.ship_date >= CURRENT_DATE - $1::int + 1
    AND s.ship_date <= CURRENT_DATE
  GROUP BY 1
)
SELECT
  trim(to_char(weeks.week_start, 'FMMon FMDD')) AS label,
  coalesce(round(100.0 * departures.delayed / nullif(departures.n, 0)), 0) AS score
FROM weeks
LEFT JOIN departures ON departures.week_start = weeks.week_start
ORDER BY weeks.week_start
"""

_SUPPLIER_ALERT_SQL = """
SELECT
  supplier_name,
  external_risk,
  delay_probability_pct
FROM hub.v_supplier_risk
WHERE risk_level = 'high'
ORDER BY delay_probability_pct DESC NULLS LAST, supplier_name
LIMIT 1
"""

_INVENTORY_ALERT_SQL = """
SELECT
  sku_name,
  coverage_days,
  depletion_days
FROM hub.v_inventory_forecast
WHERE status = 'stockout_risk'
ORDER BY coverage_days ASC NULLS LAST, sku_name
LIMIT 1
"""

_SHIPMENT_ALERT_SQL = """
SELECT
  shipment_code,
  delay_days,
  logistics_event
FROM hub.v_shipment_delay
WHERE status = 'delayed'
ORDER BY delay_days DESC, delay_probability DESC, shipment_code
LIMIT 1
"""

_WEATHER_ACTIVITY_SQL = """
SELECT
  sup.supplier_name,
  CASE
    WHEN CURRENT_DATE - w.obs_date <= 0 THEN 'today'
    WHEN CURRENT_DATE - w.obs_date = 1 THEN '1 day ago'
    ELSE (CURRENT_DATE - w.obs_date)::text || ' days ago'
  END AS time_label
FROM hub.fact_weather AS w
JOIN hub.dim_supplier AS sup ON sup.supplier_key = w.location_key
WHERE w.location_type = 'supplier'
  AND w.severity >= 2
ORDER BY w.obs_date DESC, w.severity DESC, sup.supplier_name
LIMIT 1
"""

_LANE_ACTIVITY_SQL = """
SELECT
  logi.event_type,
  sup.supplier_name,
  fac.facility_name,
  CASE
    WHEN CURRENT_DATE - logi.obs_date <= 0 THEN 'today'
    WHEN CURRENT_DATE - logi.obs_date = 1 THEN '1 day ago'
    ELSE (CURRENT_DATE - logi.obs_date)::text || ' days ago'
  END AS time_label
FROM hub.fact_logistics AS logi
JOIN hub.dim_lane AS lane ON lane.lane_key = logi.lane_key
JOIN hub.dim_supplier AS sup ON sup.supplier_key = lane.origin_supplier_key
JOIN hub.dim_facility AS fac ON fac.facility_key = lane.dest_facility_key
WHERE logi.event_type <> 'clear'
ORDER BY logi.obs_date DESC, logi.severity DESC, logi.lane_key
LIMIT 1
"""

_INVENTORY_ACTIVITY_SQL = """
SELECT
  CASE
    WHEN max(as_of_date) IS NULL THEN NULL
    WHEN CURRENT_DATE - max(as_of_date) <= 0 THEN 'today'
    WHEN CURRENT_DATE - max(as_of_date) = 1 THEN '1 day ago'
    ELSE (CURRENT_DATE - max(as_of_date))::text || ' days ago'
  END AS time_label
FROM hub.fact_inventory
"""

_PERFORMANCE_SQL = """
SELECT
  date_trunc('month', coalesce(s.revised_eta, s.planned_eta))::date AS month_start,
  trim(to_char(date_trunc('month', coalesce(s.revised_eta, s.planned_eta)), 'Mon')) AS month,
  count(*) FILTER (WHERE s.delay_days = 0) AS on_time,
  count(*) FILTER (WHERE s.delay_days > 0) AS delayed,
  count(*) AS delivered
FROM hub.fact_shipment AS s
WHERE s.status = 'delivered'
GROUP BY 1, 2
ORDER BY 1
"""

_ON_TIME_SQL = """
SELECT
  round(
    100.0 * count(*) FILTER (WHERE delay_days = 0) / nullif(count(*), 0),
    1
  ) AS on_time_pct
FROM hub.fact_shipment
WHERE status = 'delivered'
"""

_EVENT_DETAIL = {
    "port_congestion": "route congestion",
    "customs": "a customs delay",
}

_LANE_EVENT = {
    "port_congestion": "Port congestion",
    "customs": "Customs delay",
}


def _number(value) -> float:
    return float(value)


def format_number(value: float | int) -> str:
    rounded = round(float(value), 1)
    if rounded == int(rounded):
        return str(int(rounded))
    return f"{rounded:.1f}"


def _window_delta(current: int, prior: int, days: int, *, increase_tone: str) -> tuple[str, str]:
    window = f"prior {days} days"
    if prior == 0:
        if current == 0:
            return f"No change vs {window}", "emerald"
        return f"No {window} to compare", "amber"
    change = round(100.0 * (current - prior) / prior, 1)
    if change == 0:
        return f"No change vs {window}", "emerald"
    arrow = "↑" if change > 0 else "↓"
    text = f"{arrow} {format_number(abs(change))}% vs {window}"
    if change > 0:
        return text, increase_tone
    return text, "rose" if increase_tone == "emerald" else "emerald"


def _risk_score(snapshot: asyncpg.Record) -> tuple[int, str, str]:
    open_n = int(snapshot["open_shipments"])
    supplier_n = int(snapshot["suppliers"])
    inventory_n = int(snapshot["inventory_rows"])
    shipment_part = (
        100.0 * int(snapshot["exposed_shipments"]) / open_n if open_n else 0.0
    )
    supplier_part = (
        float(snapshot["supplier_points"]) / supplier_n if supplier_n else 0.0
    )
    inventory_part = (
        100.0 * int(snapshot["stockout_rows"]) / inventory_n if inventory_n else 0.0
    )
    score = round(0.5 * shipment_part + 0.3 * supplier_part + 0.2 * inventory_part)
    score = max(0, min(100, score))
    if score <= 33:
        return score, "Low risk", "emerald"
    if score <= 66:
        return score, "Medium risk", "amber"
    return score, "High risk", "rose"


def _supplier_alert(row: asyncpg.Record | None) -> dict | None:
    if row is None:
        return None
    probability = row["delay_probability_pct"]
    percent = format_number(probability) if probability is not None else "0"
    external = row["external_risk"]
    if external == "Severe weather":
        detail = f"Severe weather detected; {percent}% delay probability"
    elif external == "Port congestion":
        detail = f"Port congestion; {percent}% delay probability"
    elif external == "Customs":
        detail = f"Customs delay; {percent}% delay probability"
    else:
        detail = f"{percent}% delay probability"
    return {
        "title": f"{row['supplier_name']} – High Risk",
        "detail": detail,
        "color": "red",
    }


def _inventory_alert(row: asyncpg.Record | None) -> dict | None:
    if row is None:
        return None
    days = row["depletion_days"]
    if days is None:
        days = row["coverage_days"]
    if days is None:
        detail = "Stock is below the safety level."
    else:
        label = format_number(days)
        unit = "day" if label == "1" else "days"
        detail = f"Stock may be depleted in {label} {unit}."
    return {
        "title": f"Inventory Risk – {row['sku_name']}",
        "detail": detail,
        "color": "amber",
    }


def _shipment_alert(row: asyncpg.Record | None) -> dict | None:
    if row is None:
        return None
    delay_days = int(row["delay_days"])
    event = _EVENT_DETAIL.get(row["logistics_event"] or "", "a schedule slip")
    if delay_days == 1:
        detail = f"Potential 1-day delay due to {event}."
    elif delay_days > 1:
        detail = f"Potential {delay_days}-day delay due to {event}."
    else:
        detail = f"Potential delay due to {event}."
    return {
        "title": f"Shipment – {row['shipment_code']}",
        "detail": detail,
        "color": "amber",
    }


def _performance(records: list[asyncpg.Record]) -> tuple[list[dict], str]:
    points = []
    for record in records:
        delivered = int(record["delivered"])
        if delivered == 0:
            continue
        points.append(
            {
                "month": record["month"],
                "on_time_pct": round(100.0 * int(record["on_time"]) / delivered, 1),
                "delayed_pct": round(100.0 * int(record["delayed"]) / delivered, 1),
            }
        )
    count = len(points)
    if count == 0:
        subtitle = "Orders delivered on time vs delayed · No delivered shipments"
    elif count == 1:
        subtitle = "Orders delivered on time vs delayed · Last 1 month"
    else:
        subtitle = f"Orders delivered on time vs delayed · Last {count} months"
    return points, subtitle


def _distribution(snapshot: asyncpg.Record) -> list[dict]:
    return [
        {
            "name": "Critical",
            "count": int(snapshot["high_suppliers"]) + int(snapshot["delayed_shipments"]),
            "color": "rose",
        },
        {
            "name": "Medium",
            "count": int(snapshot["medium_suppliers"]) + int(snapshot["at_risk_shipments"]),
            "color": "amber",
        },
        {
            "name": "Low",
            "count": int(snapshot["low_suppliers"]) + int(snapshot["on_track_shipments"]),
            "color": "emerald",
        },
    ]


async def fetch_overview(pool: asyncpg.Pool, days: int) -> dict:
    trend_sql = _TREND_WEEKLY_SQL if days == 90 else _TREND_DAILY_SQL
    async with pool.acquire() as connection:
        snapshot = await connection.fetchrow(_SNAPSHOT_SQL)
        window = await connection.fetchrow(_WINDOW_SQL, days)
        map_rows = await connection.fetch(_MAP_SQL, days)
        trend_rows = await connection.fetch(trend_sql, days)
        supplier_alert = await connection.fetchrow(_SUPPLIER_ALERT_SQL)
        inventory_alert = await connection.fetchrow(_INVENTORY_ALERT_SQL)
        shipment_alert = await connection.fetchrow(_SHIPMENT_ALERT_SQL)
        weather = await connection.fetchrow(_WEATHER_ACTIVITY_SQL)
        lane = await connection.fetchrow(_LANE_ACTIVITY_SQL)
        inventory_activity = await connection.fetchrow(_INVENTORY_ACTIVITY_SQL)
        performance_rows = await connection.fetch(_PERFORMANCE_SQL)
        on_time = await connection.fetchrow(_ON_TIME_SQL)

    active_delta, active_tone = _window_delta(
        int(window["active_current"]),
        int(window["active_prior"]),
        days,
        increase_tone="emerald",
    )
    delayed_delta, delayed_tone = _window_delta(
        int(window["delayed_current"]),
        int(window["delayed_prior"]),
        days,
        increase_tone="rose",
    )
    suppliers = int(snapshot["suppliers"])
    critical = int(snapshot["high_suppliers"])
    inventory_n = int(snapshot["inventory_rows"])
    healthy = int(snapshot["healthy_rows"])
    inventory_health = round(100.0 * healthy / inventory_n, 1) if inventory_n else 0.0
    within_target = inventory_health >= 90
    score, score_label, score_tone = _risk_score(snapshot)
    score_color = "red" if score_tone == "rose" else score_tone

    alerts = [
        alert
        for alert in (
            _supplier_alert(supplier_alert),
            _inventory_alert(inventory_alert),
            _shipment_alert(shipment_alert),
        )
        if alert is not None
    ]
    activity = []
    if weather is not None:
        activity.append(
            {
                "id": "risk",
                "text": f"Risk detected for {weather['supplier_name']}",
                "time": weather["time_label"],
            }
        )
    if lane is not None:
        event = _LANE_EVENT.get(lane["event_type"], "Lane disruption")
        activity.append(
            {
                "id": "lane",
                "text": f"{event} on {lane['supplier_name']} to {lane['facility_name']}",
                "time": lane["time_label"],
            }
        )
    if inventory_activity is not None and inventory_activity["time_label"] is not None:
        activity.append(
            {
                "id": "forecast",
                "text": "Inventory forecast updated",
                "time": inventory_activity["time_label"],
            }
        )

    performance, performance_subtitle = _performance(list(performance_rows))
    on_time_pct = on_time["on_time_pct"] if on_time else None

    return {
        "kpis": [
            {
                "label": "Total Suppliers",
                "value": suppliers,
                "delta": "Monitored",
                "tone": "emerald",
            },
            {
                "label": "Active Shipments",
                "value": int(window["active_current"]),
                "delta": active_delta,
                "tone": active_tone,
            },
            {
                "label": "Delayed Shipments",
                "value": int(window["delayed_current"]),
                "delta": delayed_delta,
                "tone": delayed_tone,
                "metric_color": "red",
            },
            {
                "label": "Critical Risks",
                "value": critical,
                "delta": "Requires attention" if critical else "None open",
                "tone": "rose" if critical else "emerald",
                "metric_color": "red" if critical else "emerald",
            },
            {
                "label": "Inventory Health",
                "value": inventory_health,
                "suffix": "%",
                "delta": "Within target" if within_target else "Below target",
                "tone": "emerald" if within_target else "amber",
                "metric_color": "emerald" if within_target else "amber",
            },
            {
                "label": "Overall Risk Score",
                "value": score,
                "suffix": "/100",
                "delta": score_label,
                "tone": score_tone,
                "metric_color": score_color,
            },
        ],
        "shipments": [
            {
                "shipment_key": row["shipment_key"],
                "shipment_code": row["shipment_code"],
                "supplier_name": row["supplier_name"],
                "facility_name": row["facility_name"],
                "delay_status": row["delay_status"],
                "lat": _number(row["lat"]),
                "lon": _number(row["lon"]),
            }
            for row in map_rows
        ],
        "alerts": alerts,
        "risk_trend": [
            {"label": row["label"], "score": _number(row["score"])} for row in trend_rows
        ],
        "activity": activity,
        "performance": performance,
        "on_time_pct": None if on_time_pct is None else _number(on_time_pct),
        "performance_subtitle": performance_subtitle,
        "distribution": _distribution(snapshot),
    }
