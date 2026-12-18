-- Linked synthetic hub data. Dates are relative to CURRENT_DATE.
-- Hero story: Supplier A, processors, WH-APAC, shipment SHP-7845.

BEGIN;

INSERT INTO hub.dim_date (date_key, week_start, month_start, month_label)
SELECT
  d::date,
  date_trunc('week', d)::date,
  date_trunc('month', d)::date,
  to_char(d, 'YYYY-MM')
FROM generate_series(CURRENT_DATE - 90, CURRENT_DATE + 30, interval '1 day') AS d;

INSERT INTO hub.dim_supplier (supplier_key, supplier_code, supplier_name, city, country, lat, lon)
VALUES
  (1, 'SUP-A', 'Supplier A', 'Shenzhen', 'China', 22.5431, 114.0579),
  (2, 'SUP-B', 'Supplier B', 'Singapore', 'Singapore', 1.3521, 103.8198),
  (3, 'SUP-C', 'Supplier C', 'Hamburg', 'Germany', 53.5511, 9.9937),
  (4, 'SUP-D', 'Supplier D', 'Busan', 'South Korea', 35.1796, 129.0756),
  (5, 'SUP-E', 'Supplier E', 'Taipei', 'Taiwan', 25.0330, 121.5654),
  (6, 'SUP-F', 'Supplier F', 'Ho Chi Minh City', 'Vietnam', 10.8231, 106.6297),
  (7, 'SUP-G', 'Supplier G', 'Mumbai', 'India', 19.0760, 72.8777),
  (8, 'SUP-H', 'Supplier H', 'Guadalajara', 'Mexico', 20.6597, -103.3496),
  (9, 'SUP-I', 'Supplier I', 'Warsaw', 'Poland', 52.2297, 21.0122),
  (10, 'SUP-J', 'Supplier J', 'Penang', 'Malaysia', 5.4141, 100.3288),
  (11, 'SUP-K', 'Supplier K', 'Osaka', 'Japan', 34.6937, 135.5023),
  (12, 'SUP-L', 'Supplier L', 'Chicago', 'United States', 41.8781, -87.6298);

INSERT INTO hub.dim_facility (facility_key, facility_code, facility_name, city, country, lat, lon)
VALUES
  (1, 'WH-APAC', 'WH-APAC', 'Singapore', 'Singapore', 1.3521, 103.8198),
  (2, 'WH-US', 'WH-US', 'Los Angeles', 'United States', 34.0522, -118.2437),
  (3, 'WH-EU', 'WH-EU', 'Rotterdam', 'Netherlands', 51.9244, 4.4777),
  (4, 'WH-IN', 'WH-IN', 'Mumbai', 'India', 19.0760, 72.8777);

INSERT INTO hub.dim_sku (sku_key, sku_code, sku_name, category)
VALUES
  (1, 'SKU-PROC', 'Processors', 'Compute'),
  (2, 'SKU-BATT', 'Batteries', 'Power'),
  (3, 'SKU-DISP', 'Display Panels', 'Display'),
  (4, 'SKU-MEM', 'Memory', 'Compute'),
  (5, 'SKU-SENS', 'Sensors', 'Components'),
  (6, 'SKU-CABL', 'Cables', 'Components'),
  (7, 'SKU-ENCL', 'Enclosures', 'Mechanical'),
  (8, 'SKU-PWR', 'Power Modules', 'Power'),
  (9, 'SKU-CAM', 'Cameras', 'Components'),
  (10, 'SKU-CTRL', 'Controllers', 'Compute');

-- Lane keys 1-12 are the primary lane for supplier_key = lane_key.
INSERT INTO hub.dim_lane (
  lane_key, origin_supplier_key, dest_facility_key, mode, carrier, planned_transit_days, base_cost_usd
)
VALUES
  (1, 1, 1, 'ocean', 'Pacific Line', 14, 2400),
  (2, 2, 2, 'ocean', 'Harbor Freight', 18, 3100),
  (3, 3, 3, 'ocean', 'North Sea Cargo', 16, 2800),
  (4, 4, 1, 'ocean', 'Pacific Line', 12, 1900),
  (5, 5, 2, 'ocean', 'Harbor Freight', 20, 2600),
  (6, 6, 3, 'ocean', 'Mekong Shipping', 22, 2200),
  (7, 7, 4, 'ocean', 'Indian Ocean Line', 15, 1800),
  (8, 8, 4, 'ocean', 'Gulf Carrier', 17, 2100),
  (9, 9, 2, 'air', 'Aero Freight', 4, 5400),
  (10, 10, 1, 'ocean', 'Strait Shipping', 11, 1700),
  (11, 11, 3, 'ocean', 'Pacific Line', 19, 3000),
  (12, 12, 4, 'air', 'Aero Freight', 5, 4800),
  (13, 1, 1, 'air', 'Aero Freight', 3, 6200),
  (14, 2, 1, 'ocean', 'Harbor Freight', 16, 2500),
  (15, 4, 2, 'ocean', 'Pacific Line', 21, 2700),
  (16, 5, 2, 'air', 'Aero Freight', 4, 5100),
  (17, 7, 2, 'ocean', 'Indian Ocean Line', 24, 3300),
  (18, 9, 4, 'ocean', 'Baltic Freight', 20, 2900),
  (19, 3, 2, 'ocean', 'North Sea Cargo', 18, 3400),
  (20, 6, 4, 'air', 'Aero Freight', 5, 4700);

INSERT INTO hub.fact_purchase_order (
  po_key, po_code, supplier_key, sku_key, facility_key,
  order_date, promised_date, qty, unit_cost_usd, status
)
VALUES (
  1, 'PO-1048', 1, 1, 1,
  CURRENT_DATE - 12, CURRENT_DATE + 2, 1000, 45.00, 'in_transit'
);

INSERT INTO hub.fact_purchase_order (
  po_key, po_code, supplier_key, sku_key, facility_key,
  order_date, promised_date, qty, unit_cost_usd, status
)
SELECT
  g.i,
  'PO-' || lpad(g.i::text, 5, '0'),
  ((g.i - 2) % 12) + 1,
  ((g.i - 2) % 10) + 1,
  lane.dest_facility_key,
  CURRENT_DATE - a.age_days,
  CURRENT_DATE - a.age_days + lane.planned_transit_days,
  100 + (g.i % 50) * 10,
  (10 + ((g.i - 2) % 10) * 4.5)::numeric(10, 2),
  CASE
    WHEN a.age_days > 35 THEN 'received'
    WHEN a.age_days <= 7 THEN 'open'
    ELSE 'in_transit'
  END
FROM generate_series(2, 600) AS g(i)
CROSS JOIN LATERAL (
  SELECT (1 + ((g.i * 17) % 90))::int AS age_days
) AS a
JOIN hub.dim_lane AS lane
  ON lane.lane_key = ((g.i - 2) % 12) + 1;

INSERT INTO hub.fact_shipment (
  shipment_key, shipment_code, po_key, lane_key,
  ship_date, planned_eta, revised_eta, status, delay_days
)
VALUES (
  1, 'SHP-7845', 1, 1,
  CURRENT_DATE - 8, CURRENT_DATE + 2, CURRENT_DATE + 5, 'delayed', 3
);

INSERT INTO hub.fact_shipment (
  shipment_key, shipment_code, po_key, lane_key,
  ship_date, planned_eta, revised_eta, status, delay_days
)
SELECT
  po.po_key,
  'SHP-' || lpad(po.po_key::text, 5, '0'),
  po.po_key,
  po.supplier_key,
  po.order_date + 2,
  po.promised_date,
  po.promised_date + d.delay_days,
  CASE
    WHEN po.status = 'received' THEN 'delivered'
    WHEN d.delay_days > 0 THEN 'delayed'
    ELSE 'in_transit'
  END,
  d.delay_days
FROM hub.fact_purchase_order AS po
CROSS JOIN LATERAL (
  SELECT CASE
    WHEN po.supplier_key NOT IN (1, 3) AND po.po_key % 47 = 0 THEN 1
    ELSE 0
  END AS delay_days
) AS d
WHERE po.po_key > 1;

-- Supplier A: one in four delivered shipments is late (delay rate above 15%).
WITH picked AS (
  SELECT
    s.shipment_key,
    row_number() OVER (ORDER BY s.shipment_key) AS rn,
    count(*) OVER () AS cnt
  FROM hub.fact_shipment AS s
  JOIN hub.fact_purchase_order AS po ON po.po_key = s.po_key
  WHERE po.supplier_key = 1
    AND s.status = 'delivered'
)
UPDATE hub.fact_shipment AS s
SET
  delay_days = 3,
  revised_eta = s.planned_eta + 3
FROM picked
WHERE s.shipment_key = picked.shipment_key
  AND picked.rn <= picked.cnt / 4;

-- Supplier C: one in ten delivered shipments is late (delay rate above 8%, at or below 15%).
WITH picked AS (
  SELECT
    s.shipment_key,
    row_number() OVER (ORDER BY s.shipment_key) AS rn,
    count(*) OVER () AS cnt
  FROM hub.fact_shipment AS s
  JOIN hub.fact_purchase_order AS po ON po.po_key = s.po_key
  WHERE po.supplier_key = 3
    AND s.status = 'delivered'
)
UPDATE hub.fact_shipment AS s
SET
  delay_days = 1,
  revised_eta = s.planned_eta + 1
FROM picked
WHERE s.shipment_key = picked.shipment_key
  AND picked.rn <= GREATEST(picked.cnt / 10, 1);

INSERT INTO hub.fact_inventory (
  facility_key, sku_key, as_of_date, on_hand_qty, inbound_qty, safety_stock_qty
)
SELECT
  f.facility_key,
  k.sku_key,
  CURRENT_DATE - d.day_offset,
  CASE
    WHEN f.facility_key = 1 AND k.sku_key = 1 THEN 80 + d.day_offset
    WHEN f.facility_key = 2 AND k.sku_key = 2 THEN 150 + d.day_offset * 2
    WHEN f.facility_key = 3 AND k.sku_key = 5 THEN 50 + d.day_offset
    ELSE 500 + f.facility_key * 40 + k.sku_key * 25 - d.day_offset
  END,
  CASE
    WHEN f.facility_key = 1 AND k.sku_key = 1 THEN 40
    WHEN f.facility_key = 2 AND k.sku_key = 2 THEN 0
    WHEN f.facility_key = 3 AND k.sku_key = 5 THEN 10
    ELSE 100 + k.sku_key * 10
  END,
  CASE
    WHEN f.facility_key = 1 AND k.sku_key = 1 THEN 200
    WHEN f.facility_key = 3 AND k.sku_key = 5 THEN 180
    ELSE 120
  END
FROM hub.dim_facility AS f
CROSS JOIN hub.dim_sku AS k
CROSS JOIN generate_series(0, 29) AS d(day_offset);

INSERT INTO hub.fact_demand (facility_key, sku_key, week_start, actual_qty, forecast_qty)
SELECT
  f.facility_key,
  k.sku_key,
  (date_trunc('week', CURRENT_DATE)::date - (11 - g.n) * 7),
  CASE
    WHEN g.n >= 11 THEN NULL
    WHEN f.facility_key = 1 AND k.sku_key = 1 THEN 140
    ELSE 100 + f.facility_key * 5 + k.sku_key * 3
  END,
  CASE
    WHEN f.facility_key = 1 AND k.sku_key = 1 AND g.n >= 11 THEN 200
    WHEN f.facility_key = 2 AND k.sku_key = 3 AND g.n >= 11 THEN 160
    WHEN f.facility_key = 1 AND k.sku_key = 1 THEN 140
    ELSE 100 + f.facility_key * 5 + k.sku_key * 3
  END
FROM hub.dim_facility AS f
CROSS JOIN hub.dim_sku AS k
CROSS JOIN generate_series(0, 15) AS g(n);

INSERT INTO hub.fact_weather (location_type, location_key, obs_date, condition, severity)
SELECT
  'supplier',
  s.supplier_key,
  CURRENT_DATE - d.day_offset,
  CASE
    WHEN s.supplier_key = 1 AND d.day_offset <= 2 THEN 'storm'
    WHEN s.supplier_key = 6 AND d.day_offset = 0 THEN 'rain'
    WHEN d.day_offset > 0 AND d.day_offset % 17 = 0 THEN 'rain'
    ELSE 'clear'
  END,
  CASE
    WHEN s.supplier_key = 1 AND d.day_offset <= 2 THEN 5
    WHEN s.supplier_key = 6 AND d.day_offset = 0 THEN 2
    WHEN d.day_offset > 0 AND d.day_offset % 17 = 0 THEN 1
    ELSE 0
  END
FROM hub.dim_supplier AS s
CROSS JOIN generate_series(0, 29) AS d(day_offset);

INSERT INTO hub.fact_weather (location_type, location_key, obs_date, condition, severity)
SELECT
  'facility',
  f.facility_key,
  CURRENT_DATE - d.day_offset,
  'clear',
  0
FROM hub.dim_facility AS f
CROSS JOIN generate_series(0, 29) AS d(day_offset);

INSERT INTO hub.fact_logistics (
  lane_key, obs_date, event_type, severity, delay_days_estimate
)
SELECT
  lane.lane_key,
  CURRENT_DATE - d.day_offset,
  CASE
    WHEN lane.lane_key = 1 AND d.day_offset <= 4 THEN 'port_congestion'
    WHEN lane.lane_key = 6 AND d.day_offset <= 2 THEN 'customs'
    ELSE 'clear'
  END,
  CASE
    WHEN lane.lane_key = 1 AND d.day_offset <= 4 THEN 4
    WHEN lane.lane_key = 6 AND d.day_offset <= 2 THEN 3
    ELSE 0
  END,
  CASE
    WHEN lane.lane_key = 1 AND d.day_offset <= 4 THEN 3
    WHEN lane.lane_key = 6 AND d.day_offset <= 2 THEN 2
    ELSE 0
  END
FROM hub.dim_lane AS lane
CROSS JOIN generate_series(0, 29) AS d(day_offset);

-- Options for shipments the delay view will mark delayed or at risk:
-- Supplier A and Supplier F, plus any other shipment that already slipped.
INSERT INTO hub.fact_route_option (
  shipment_key, option_rank, mode, carrier, transit_days, extra_cost_usd, risk_level
)
SELECT
  s.shipment_key,
  1,
  lane.mode,
  lane.carrier,
  GREATEST(lane.planned_transit_days - 4, 2),
  0,
  CASE WHEN s.delay_days > 0 THEN 'high' ELSE 'medium' END
FROM hub.fact_shipment AS s
JOIN hub.fact_purchase_order AS po ON po.po_key = s.po_key
JOIN hub.dim_lane AS lane ON lane.lane_key = s.lane_key
WHERE s.status <> 'delivered'
  AND (po.supplier_key IN (1, 6) OR s.delay_days > 0);

INSERT INTO hub.fact_route_option (
  shipment_key, option_rank, mode, carrier, transit_days, extra_cost_usd, risk_level
)
SELECT
  s.shipment_key,
  2,
  'air',
  'Aero Freight',
  3,
  1800,
  CASE
    WHEN s.shipment_key % 5 IN (0, 1, 2) THEN 'high'
    WHEN s.shipment_key % 5 = 3 THEN 'medium'
    ELSE 'low'
  END
FROM hub.fact_shipment AS s
JOIN hub.fact_purchase_order AS po ON po.po_key = s.po_key
WHERE s.status <> 'delivered'
  AND (po.supplier_key IN (1, 6) OR s.delay_days > 0);

INSERT INTO hub.fact_route_option (
  shipment_key, option_rank, mode, carrier, transit_days, extra_cost_usd, risk_level
)
SELECT s.shipment_key, 3, 'ocean', 'Alt Carrier', 12, 400, 'medium'
FROM hub.fact_shipment AS s
JOIN hub.fact_purchase_order AS po ON po.po_key = s.po_key
WHERE s.status <> 'delivered'
  AND (po.supplier_key IN (1, 6) OR s.delay_days > 0);

COMMIT;
