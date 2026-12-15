-- Supply Chain Central Data Hub (POC star schema).
-- Reloaded on every database container start.

DROP SCHEMA IF EXISTS hub CASCADE;
CREATE SCHEMA hub;

COMMENT ON SCHEMA hub IS
  'POC analytical hub. One fact table per source system, read by dashboard views.';

CREATE TABLE hub.dim_date (
  date_key date PRIMARY KEY,
  week_start date NOT NULL,
  month_start date NOT NULL,
  month_label text NOT NULL
);

COMMENT ON TABLE hub.dim_date IS
  'Calendar dimension for week and month grouping. Generated around the load date.';

CREATE TABLE hub.dim_supplier (
  supplier_key smallint PRIMARY KEY,
  supplier_code text NOT NULL UNIQUE,
  supplier_name text NOT NULL,
  city text NOT NULL,
  country text NOT NULL,
  lat numeric(9, 4) NOT NULL,
  lon numeric(9, 4) NOT NULL
);

COMMENT ON TABLE hub.dim_supplier IS 'MDA/Supplier master.';

CREATE TABLE hub.dim_facility (
  facility_key smallint PRIMARY KEY,
  facility_code text NOT NULL UNIQUE,
  facility_name text NOT NULL,
  city text NOT NULL,
  country text NOT NULL,
  lat numeric(9, 4) NOT NULL,
  lon numeric(9, 4) NOT NULL
);

COMMENT ON TABLE hub.dim_facility IS 'WMS warehouse / destination facility.';

CREATE TABLE hub.dim_sku (
  sku_key smallint PRIMARY KEY,
  sku_code text NOT NULL UNIQUE,
  sku_name text NOT NULL,
  category text NOT NULL
);

COMMENT ON TABLE hub.dim_sku IS 'ERP product master.';

CREATE TABLE hub.dim_lane (
  lane_key smallint PRIMARY KEY,
  origin_supplier_key smallint NOT NULL REFERENCES hub.dim_supplier (supplier_key),
  dest_facility_key smallint NOT NULL REFERENCES hub.dim_facility (facility_key),
  mode text NOT NULL,
  carrier text NOT NULL,
  planned_transit_days smallint NOT NULL,
  base_cost_usd numeric(10, 2) NOT NULL,
  UNIQUE (origin_supplier_key, dest_facility_key, mode)
);

COMMENT ON TABLE hub.dim_lane IS
  'TMS lane from a supplier to a facility. Lane keys 1-12 are the primary lane for that supplier.';

CREATE TABLE hub.fact_purchase_order (
  po_key integer PRIMARY KEY,
  po_code text NOT NULL UNIQUE,
  supplier_key smallint NOT NULL REFERENCES hub.dim_supplier (supplier_key),
  sku_key smallint NOT NULL REFERENCES hub.dim_sku (sku_key),
  facility_key smallint NOT NULL REFERENCES hub.dim_facility (facility_key),
  order_date date NOT NULL,
  promised_date date NOT NULL,
  qty integer NOT NULL CHECK (qty > 0),
  unit_cost_usd numeric(10, 2) NOT NULL CHECK (unit_cost_usd >= 0),
  status text NOT NULL CHECK (status IN ('open', 'in_transit', 'received'))
);

COMMENT ON TABLE hub.fact_purchase_order IS
  'ERP purchase order lines. Grain: one line.';

CREATE TABLE hub.fact_shipment (
  shipment_key integer PRIMARY KEY,
  shipment_code text NOT NULL UNIQUE,
  po_key integer NOT NULL UNIQUE REFERENCES hub.fact_purchase_order (po_key),
  lane_key smallint NOT NULL REFERENCES hub.dim_lane (lane_key),
  ship_date date NOT NULL,
  planned_eta date NOT NULL,
  revised_eta date,
  status text NOT NULL CHECK (status IN ('in_transit', 'delayed', 'delivered')),
  delay_days integer NOT NULL DEFAULT 0 CHECK (delay_days >= 0)
);

COMMENT ON TABLE hub.fact_shipment IS
  'TMS shipments. Grain: one shipment for one purchase order line.';

CREATE TABLE hub.fact_inventory (
  facility_key smallint NOT NULL REFERENCES hub.dim_facility (facility_key),
  sku_key smallint NOT NULL REFERENCES hub.dim_sku (sku_key),
  as_of_date date NOT NULL,
  on_hand_qty integer NOT NULL CHECK (on_hand_qty >= 0),
  inbound_qty integer NOT NULL CHECK (inbound_qty >= 0),
  safety_stock_qty integer NOT NULL CHECK (safety_stock_qty >= 0),
  PRIMARY KEY (facility_key, sku_key, as_of_date)
);

COMMENT ON TABLE hub.fact_inventory IS
  'WMS inventory snapshots. Grain: facility x SKU x day.';

CREATE TABLE hub.fact_demand (
  facility_key smallint NOT NULL REFERENCES hub.dim_facility (facility_key),
  sku_key smallint NOT NULL REFERENCES hub.dim_sku (sku_key),
  week_start date NOT NULL,
  actual_qty integer CHECK (actual_qty IS NULL OR actual_qty >= 0),
  forecast_qty integer NOT NULL CHECK (forecast_qty >= 0),
  PRIMARY KEY (facility_key, sku_key, week_start)
);

COMMENT ON TABLE hub.fact_demand IS
  'ERP planning demand. Grain: facility x SKU x week. actual_qty is null for the current and future weeks.';

CREATE TABLE hub.fact_weather (
  location_type text NOT NULL CHECK (location_type IN ('supplier', 'facility')),
  location_key smallint NOT NULL,
  obs_date date NOT NULL,
  condition text NOT NULL,
  severity smallint NOT NULL CHECK (severity BETWEEN 0 AND 5),
  PRIMARY KEY (location_type, location_key, obs_date)
);

COMMENT ON TABLE hub.fact_weather IS
  'Weather API observations. location_key is dim_supplier or dim_facility, chosen by location_type.';

CREATE TABLE hub.fact_logistics (
  lane_key smallint NOT NULL REFERENCES hub.dim_lane (lane_key),
  obs_date date NOT NULL,
  event_type text NOT NULL CHECK (event_type IN ('clear', 'port_congestion', 'customs')),
  severity smallint NOT NULL CHECK (severity BETWEEN 0 AND 5),
  delay_days_estimate smallint NOT NULL CHECK (delay_days_estimate >= 0),
  PRIMARY KEY (lane_key, obs_date)
);

COMMENT ON TABLE hub.fact_logistics IS
  'Logistics Data API lane conditions. Grain: lane x day.';

CREATE TABLE hub.fact_route_option (
  shipment_key integer NOT NULL REFERENCES hub.fact_shipment (shipment_key),
  option_rank smallint NOT NULL CHECK (option_rank BETWEEN 1 AND 3),
  mode text NOT NULL,
  carrier text NOT NULL,
  transit_days smallint NOT NULL CHECK (transit_days > 0),
  extra_cost_usd numeric(10, 2) NOT NULL CHECK (extra_cost_usd >= 0),
  risk_level text NOT NULL CHECK (risk_level IN ('low', 'medium', 'high')),
  PRIMARY KEY (shipment_key, option_rank)
);

COMMENT ON TABLE hub.fact_route_option IS
  'Advisory route options for disrupted shipments. Not written back to TMS.';

CREATE INDEX fact_purchase_order_supplier_idx
  ON hub.fact_purchase_order (supplier_key);

CREATE INDEX fact_purchase_order_facility_sku_idx
  ON hub.fact_purchase_order (facility_key, sku_key);

CREATE INDEX fact_purchase_order_status_idx
  ON hub.fact_purchase_order (status);

CREATE INDEX fact_shipment_status_idx
  ON hub.fact_shipment (status);

CREATE INDEX fact_shipment_lane_idx
  ON hub.fact_shipment (lane_key);

CREATE INDEX fact_inventory_as_of_idx
  ON hub.fact_inventory (as_of_date);

CREATE INDEX fact_demand_week_idx
  ON hub.fact_demand (week_start);

CREATE INDEX fact_weather_obs_idx
  ON hub.fact_weather (obs_date);

CREATE INDEX fact_logistics_obs_idx
  ON hub.fact_logistics (obs_date);
