-- Dashboard status views. Rules are illustrative POC logic, not a trained model.

CREATE VIEW hub.v_supplier_risk AS
WITH perf AS (
  SELECT
    po.supplier_key,
    count(*) FILTER (WHERE s.status = 'delivered') AS delivered_cnt,
    count(*) FILTER (WHERE s.status = 'delivered' AND s.delay_days = 0) AS on_time_cnt,
    count(*) FILTER (WHERE s.status = 'delivered' AND s.delay_days > 0) AS delayed_cnt,
    avg(s.delay_days) FILTER (WHERE s.status = 'delivered') AS avg_delay_days
  FROM hub.fact_shipment AS s
  JOIN hub.fact_purchase_order AS po ON po.po_key = s.po_key
  GROUP BY po.supplier_key
),
open_value AS (
  SELECT
    supplier_key,
    sum(qty * unit_cost_usd) AS open_po_value
  FROM hub.fact_purchase_order
  WHERE status IN ('open', 'in_transit')
  GROUP BY supplier_key
),
weather AS (
  SELECT DISTINCT ON (location_key)
    location_key AS supplier_key,
    condition,
    severity
  FROM hub.fact_weather
  WHERE location_type = 'supplier'
  ORDER BY location_key, obs_date DESC
)
SELECT
  sup.supplier_key,
  sup.supplier_code,
  sup.supplier_name,
  sup.city,
  sup.country,
  round(100.0 * perf.on_time_cnt / nullif(perf.delivered_cnt, 0), 1) AS on_time_pct,
  round(perf.avg_delay_days, 1) AS avg_delay_days,
  round(100.0 * perf.delayed_cnt / nullif(perf.delivered_cnt, 0), 1) AS delay_rate_pct,
  weather.condition AS weather_condition,
  weather.severity AS weather_severity,
  coalesce(open_value.open_po_value, 0) AS open_po_value,
  CASE
    WHEN coalesce(perf.delayed_cnt::numeric / nullif(perf.delivered_cnt, 0), 0) > 0.15
      OR coalesce(weather.severity, 0) >= 4 THEN 'high'
    WHEN coalesce(perf.delayed_cnt::numeric / nullif(perf.delivered_cnt, 0), 0) > 0.08
      OR coalesce(weather.severity, 0) >= 2 THEN 'medium'
    ELSE 'low'
  END AS risk_level,
  CASE
    WHEN coalesce(weather.severity, 0) >= 4
      AND coalesce(perf.delayed_cnt::numeric / nullif(perf.delivered_cnt, 0), 0) > 0.15
      THEN 'Severe weather and elevated historical delay rate'
    WHEN coalesce(weather.severity, 0) >= 4 THEN 'Severe weather at supplier'
    WHEN coalesce(perf.delayed_cnt::numeric / nullif(perf.delivered_cnt, 0), 0) > 0.15
      THEN 'Elevated historical delay rate'
    WHEN coalesce(weather.severity, 0) >= 2 THEN 'Weather disruption at supplier'
    WHEN coalesce(perf.delayed_cnt::numeric / nullif(perf.delivered_cnt, 0), 0) > 0.08
      THEN 'Moderate historical delay rate'
    ELSE 'Performance and weather within normal range'
  END AS risk_reason
FROM hub.dim_supplier AS sup
LEFT JOIN perf ON perf.supplier_key = sup.supplier_key
LEFT JOIN open_value ON open_value.supplier_key = sup.supplier_key
LEFT JOIN weather ON weather.supplier_key = sup.supplier_key;

COMMENT ON VIEW hub.v_supplier_risk IS
  'Supplier Risk Intelligence. High when delay rate is above 15% or current weather severity is 4 or more.';

CREATE VIEW hub.v_shipment_delay AS
WITH latest_logistics AS (
  SELECT DISTINCT ON (lane_key)
    lane_key,
    event_type,
    severity,
    delay_days_estimate
  FROM hub.fact_logistics
  ORDER BY lane_key, obs_date DESC
),
latest_weather AS (
  SELECT DISTINCT ON (location_key)
    location_key AS supplier_key,
    condition,
    severity
  FROM hub.fact_weather
  WHERE location_type = 'supplier'
  ORDER BY location_key, obs_date DESC
)
SELECT
  s.shipment_key,
  s.shipment_code,
  po.po_key,
  po.po_code,
  sup.supplier_key,
  sup.supplier_name,
  fac.facility_key,
  fac.facility_name,
  sku.sku_key,
  sku.sku_name,
  po.qty,
  s.planned_eta,
  s.revised_eta,
  s.delay_days,
  logi.event_type AS logistics_event,
  logi.severity AS logistics_severity,
  w.condition AS weather_condition,
  w.severity AS weather_severity,
  round(least(
    0.95,
    0.15
      + 0.10 * coalesce(logi.severity, 0)
      + 0.10 * coalesce(w.severity, 0)
      + CASE WHEN s.delay_days > 0 THEN 0.30 ELSE 0 END
  ), 2) AS delay_probability,
  CASE
    WHEN s.status = 'delayed' OR s.delay_days > 0 THEN 'delayed'
    WHEN (
      0.15
      + 0.10 * coalesce(logi.severity, 0)
      + 0.10 * coalesce(w.severity, 0)
    ) >= 0.40 THEN 'at_risk'
    ELSE 'on_track'
  END AS status
FROM hub.fact_shipment AS s
JOIN hub.fact_purchase_order AS po ON po.po_key = s.po_key
JOIN hub.dim_supplier AS sup ON sup.supplier_key = po.supplier_key
JOIN hub.dim_facility AS fac ON fac.facility_key = po.facility_key
JOIN hub.dim_sku AS sku ON sku.sku_key = po.sku_key
LEFT JOIN latest_logistics AS logi ON logi.lane_key = s.lane_key
LEFT JOIN latest_weather AS w ON w.supplier_key = po.supplier_key
WHERE s.status <> 'delivered';

COMMENT ON VIEW hub.v_shipment_delay IS
  'Shipment Delay Prediction for open shipments. Probability mixes known slip, lane disruption, and origin weather.';

CREATE VIEW hub.v_inventory_forecast AS
WITH latest AS (
  SELECT DISTINCT ON (facility_key, sku_key)
    facility_key,
    sku_key,
    as_of_date,
    on_hand_qty,
    inbound_qty,
    safety_stock_qty
  FROM hub.fact_inventory
  ORDER BY facility_key, sku_key, as_of_date DESC
),
trailing_demand AS (
  SELECT
    facility_key,
    sku_key,
    avg(actual_qty) / 7.0 AS daily_demand
  FROM hub.fact_demand
  WHERE actual_qty IS NOT NULL
    AND week_start >= date_trunc('week', CURRENT_DATE)::date - 28
    AND week_start < date_trunc('week', CURRENT_DATE)::date
  GROUP BY facility_key, sku_key
),
upcoming_demand AS (
  SELECT
    facility_key,
    sku_key,
    sum(forecast_qty) AS forecast_demand_qty
  FROM hub.fact_demand
  WHERE week_start >= date_trunc('week', CURRENT_DATE)::date
    AND week_start < date_trunc('week', CURRENT_DATE)::date + 28
  GROUP BY facility_key, sku_key
),
scored AS (
  SELECT
    fac.facility_key,
    fac.facility_name,
    sku.sku_key,
    sku.sku_name,
    latest.as_of_date,
    latest.on_hand_qty,
    latest.inbound_qty,
    latest.safety_stock_qty,
    round(trailing_demand.daily_demand, 1) AS daily_demand_qty,
    upcoming_demand.forecast_demand_qty,
    round(
      (latest.on_hand_qty + latest.inbound_qty) / nullif(trailing_demand.daily_demand, 0),
      1
    ) AS coverage_days,
    round(
      (latest.on_hand_qty + latest.inbound_qty) / nullif(trailing_demand.daily_demand, 0)
    )::integer AS depletion_days,
    (
      latest.as_of_date
      + ((latest.on_hand_qty + latest.inbound_qty) / nullif(trailing_demand.daily_demand, 0))::integer
    ) AS projected_stockout_date,
    CASE
      WHEN trailing_demand.daily_demand IS NULL OR trailing_demand.daily_demand = 0 THEN 'healthy'
      WHEN (latest.on_hand_qty + latest.inbound_qty) / trailing_demand.daily_demand < 7
        OR (latest.on_hand_qty + latest.inbound_qty) < latest.safety_stock_qty THEN 'stockout_risk'
      WHEN (latest.on_hand_qty + latest.inbound_qty) / trailing_demand.daily_demand < 14 THEN 'watch'
      ELSE 'healthy'
    END AS status
  FROM latest
  JOIN hub.dim_facility AS fac ON fac.facility_key = latest.facility_key
  JOIN hub.dim_sku AS sku ON sku.sku_key = latest.sku_key
  LEFT JOIN trailing_demand
    ON trailing_demand.facility_key = latest.facility_key
    AND trailing_demand.sku_key = latest.sku_key
  LEFT JOIN upcoming_demand
    ON upcoming_demand.facility_key = latest.facility_key
    AND upcoming_demand.sku_key = latest.sku_key
)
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
  CASE status
    WHEN 'stockout_risk' THEN 'Critical'
    WHEN 'watch' THEN 'Medium'
    ELSE 'Low'
  END AS risk_level
FROM scored;

COMMENT ON VIEW hub.v_inventory_forecast IS
  'Inventory Forecasting from the latest WMS snapshot, the last four weeks of actual demand, and the next four weeks of forecast demand.';

CREATE VIEW hub.v_demand_forecast AS
WITH recent AS (
  SELECT
    facility_key,
    sku_key,
    avg(actual_qty) AS recent_actual_qty
  FROM hub.fact_demand
  WHERE actual_qty IS NOT NULL
    AND week_start >= date_trunc('week', CURRENT_DATE)::date - 28
    AND week_start < date_trunc('week', CURRENT_DATE)::date
  GROUP BY facility_key, sku_key
),
upcoming AS (
  SELECT DISTINCT ON (facility_key, sku_key)
    facility_key,
    sku_key,
    week_start,
    forecast_qty
  FROM hub.fact_demand
  WHERE week_start >= date_trunc('week', CURRENT_DATE)::date
  ORDER BY facility_key, sku_key, week_start
)
SELECT
  fac.facility_key,
  fac.facility_name,
  sku.sku_key,
  sku.sku_name,
  round(recent.recent_actual_qty, 1) AS recent_actual_qty,
  upcoming.week_start AS next_week_start,
  upcoming.forecast_qty,
  round(
    100.0 * (upcoming.forecast_qty - recent.recent_actual_qty) / nullif(recent.recent_actual_qty, 0),
    1
  ) AS variance_pct,
  CASE
    WHEN upcoming.forecast_qty > recent.recent_actual_qty * 1.15 THEN 'surge'
    ELSE 'stable'
  END AS status
FROM upcoming
JOIN recent
  ON recent.facility_key = upcoming.facility_key
  AND recent.sku_key = upcoming.sku_key
JOIN hub.dim_facility AS fac ON fac.facility_key = upcoming.facility_key
JOIN hub.dim_sku AS sku ON sku.sku_key = upcoming.sku_key;

COMMENT ON VIEW hub.v_demand_forecast IS
  'Demand Forecasting. Surge when the next forecast exceeds recent actuals by more than 15%.';

CREATE VIEW hub.v_dependency AS
SELECT
  sup.supplier_key,
  sup.supplier_name,
  po.po_key,
  po.po_code,
  s.shipment_key,
  s.shipment_code,
  sku.sku_key,
  sku.sku_name,
  po.qty,
  fac.facility_key,
  fac.facility_name,
  lane.mode AS lane_mode,
  lane.carrier,
  s.status AS shipment_status,
  delay.status AS delay_status,
  inv.coverage_days,
  inv.status AS inventory_status
FROM hub.fact_purchase_order AS po
JOIN hub.fact_shipment AS s ON s.po_key = po.po_key
JOIN hub.dim_supplier AS sup ON sup.supplier_key = po.supplier_key
JOIN hub.dim_facility AS fac ON fac.facility_key = po.facility_key
JOIN hub.dim_sku AS sku ON sku.sku_key = po.sku_key
JOIN hub.dim_lane AS lane ON lane.lane_key = s.lane_key
JOIN hub.v_shipment_delay AS delay ON delay.shipment_key = s.shipment_key
LEFT JOIN hub.v_inventory_forecast AS inv
  ON inv.facility_key = po.facility_key
  AND inv.sku_key = po.sku_key
WHERE po.status IN ('open', 'in_transit');

COMMENT ON VIEW hub.v_dependency IS
  'Dependency Mapping for open purchase orders: supplier, shipment, destination, SKU, and inventory coverage.';

CREATE VIEW hub.v_route_option AS
SELECT
  s.shipment_key,
  s.shipment_code,
  sup.supplier_name,
  fac.facility_name,
  delay.status AS delay_status,
  opt.option_rank,
  opt.mode,
  opt.carrier,
  opt.transit_days,
  opt.extra_cost_usd,
  opt.risk_level
FROM hub.fact_route_option AS opt
JOIN hub.fact_shipment AS s ON s.shipment_key = opt.shipment_key
JOIN hub.fact_purchase_order AS po ON po.po_key = s.po_key
JOIN hub.dim_supplier AS sup ON sup.supplier_key = po.supplier_key
JOIN hub.dim_facility AS fac ON fac.facility_key = po.facility_key
JOIN hub.v_shipment_delay AS delay ON delay.shipment_key = s.shipment_key
WHERE delay.status IN ('delayed', 'at_risk');

COMMENT ON VIEW hub.v_route_option IS
  'Route Optimization options for shipments that are delayed or at risk.';

CREATE VIEW hub.v_executive AS
SELECT
  (SELECT count(*) FROM hub.v_supplier_risk WHERE risk_level = 'high') AS high_risk_suppliers,
  (SELECT count(*) FROM hub.v_shipment_delay WHERE status IN ('delayed', 'at_risk')) AS at_risk_shipments,
  (SELECT count(*) FROM hub.v_inventory_forecast WHERE status = 'stockout_risk') AS stockout_risk_skus,
  (SELECT count(*) FROM hub.v_demand_forecast WHERE status = 'surge') AS demand_surges,
  (
    SELECT coalesce(sum(po.qty * po.unit_cost_usd), 0)
    FROM hub.fact_purchase_order AS po
    JOIN hub.fact_shipment AS s ON s.po_key = po.po_key
    JOIN hub.v_shipment_delay AS delay ON delay.shipment_key = s.shipment_key
    WHERE delay.status IN ('delayed', 'at_risk')
  ) AS open_value_at_risk;

COMMENT ON VIEW hub.v_executive IS
  'Executive dashboard KPIs across supplier risk, shipment delay, inventory, and demand.';
