# Supply Chain Central Data Hub

Proof-of-concept star schema in PostgreSQL schema `hub`. Facts are reloaded with synthetic data on each database start. Status views are rules over those tables, not a trained model.

`dim_date` is a calendar (about 120 days around the load date) for week and month labels. Fact dates are plain `date` columns, so nothing has a foreign key to `dim_date`. `fact_weather.location_key` points at either `dim_supplier` or `dim_facility`, chosen by `location_type`, and has no foreign key.

```mermaid
flowchart TB
  subgraph dimensions [Dimensions]
    dim_supplier["dim_supplier: Supplier master"]
    dim_facility["dim_facility: Warehouse"]
    dim_sku["dim_sku: Product"]
    dim_lane["dim_lane: TMS lane"]
  end

  subgraph facts [Facts by source]
    fact_purchase_order["fact_purchase_order: ERP purchase order line"]
    fact_shipment["fact_shipment: TMS shipment, one per PO line"]
    fact_inventory["fact_inventory: WMS snapshot, facility x SKU x day"]
    fact_demand["fact_demand: ERP planning, facility x SKU x week"]
    fact_weather["fact_weather: Weather API, location x day"]
    fact_logistics["fact_logistics: Logistics API, lane x day"]
    fact_route_option["fact_route_option: advisory route rows"]
  end

  subgraph views [Status views]
    v_supplier_risk["v_supplier_risk"]
    v_shipment_delay["v_shipment_delay"]
    v_inventory_forecast["v_inventory_forecast"]
    v_demand_forecast["v_demand_forecast"]
    v_dependency["v_dependency"]
    v_route_option["v_route_option"]
    v_executive["v_executive"]
  end

  dim_supplier -->|"origin_supplier_key"| dim_lane
  dim_facility -->|"dest_facility_key"| dim_lane
  dim_supplier --> fact_purchase_order
  dim_sku --> fact_purchase_order
  dim_facility --> fact_purchase_order
  fact_purchase_order -->|"po_key, one shipment"| fact_shipment
  dim_lane --> fact_shipment
  dim_facility --> fact_inventory
  dim_sku --> fact_inventory
  dim_facility --> fact_demand
  dim_sku --> fact_demand
  dim_supplier -.->|"location_type supplier"| fact_weather
  dim_facility -.->|"location_type facility"| fact_weather
  dim_lane --> fact_logistics
  fact_shipment --> fact_route_option

  dim_supplier --> v_supplier_risk
  fact_shipment --> v_supplier_risk
  fact_purchase_order --> v_supplier_risk
  fact_weather --> v_supplier_risk

  fact_shipment --> v_shipment_delay
  fact_purchase_order --> v_shipment_delay
  fact_logistics --> v_shipment_delay
  fact_weather --> v_shipment_delay

  fact_inventory --> v_inventory_forecast
  fact_demand --> v_inventory_forecast
  fact_demand --> v_demand_forecast

  fact_purchase_order --> v_dependency
  fact_shipment --> v_dependency
  dim_lane --> v_dependency
  v_shipment_delay --> v_dependency
  v_inventory_forecast --> v_dependency

  fact_route_option --> v_route_option
  v_shipment_delay -->|"delayed or at_risk"| v_route_option

  v_supplier_risk --> v_executive
  v_shipment_delay --> v_executive
  v_inventory_forecast --> v_executive
  v_demand_forecast --> v_executive
```
