# Retail Supply Chain Intelligence Platform

## Overview

A predictive supply chain intelligence platform that unifies data from ERP, WMS, Transportation Management Systems (TPMS/TMS), enterprise data lakes, and external intelligence APIs to provide end-to-end shipment visibility and proactive delivery risk monitoring.

The platform identifies shipments at risk of delay due to geopolitical disruptions, weather events, port congestion, customs issues, freight constraints, and other supply chain disruptions.

By combining enterprise operational data with external intelligence, predictive analytics, and AI/LLM capabilities, it helps retailers anticipate shipment delays and understand their potential impact on inventory availability and business performance.

## Key Capabilities

- **Unified Shipment Visibility:** Consolidates purchase orders, shipments, containers, transport milestones, and warehouse receipts.
- **Disruption Intelligence:** Monitors geopolitical events, weather conditions, port congestion, customs issues, and freight disruptions.
- **Predictive ETA & Delay Risk:** Predicts shipment arrival dates and probability of late delivery using analytics and machine learning.
- **Shipment Risk Assessment:** Correlates external disruption events with active shipments and identifies potential delivery risks.
- **Business Impact Analysis:** Connects delayed shipments to purchase orders, SKUs, inventory availability, and estimated financial exposure.
- **AI-Powered Intelligence:** Uses LLMs to interpret external events, explain shipment risks, and support natural-language queries.
- **Analytics Dashboards:** Provides executive KPIs, shipment tables, global risk maps, charts, and predictive analytics through a read-only web interface.

## Run the stack

Docker and Docker Compose are required. From the repository root:

```bash
make up
```

That builds the images and starts the stack in the background.

| Service | URL | Notes |
| --- | --- | --- |
| UI | http://localhost:8080 | Supply Chain IQ dashboard. `/api/` is proxied to the API. |
| API | http://localhost:8000/healthz | FastAPI. Returns `{"status":"ok"}` when Postgres is reachable. |
| MCP | http://localhost:8001/mcp | FastMCP server. |
| Postgres | `localhost:5432` | Database `supplychain`, user `supplychain`, password `supplychain`. |

Other commands:

```bash
make ps        # service status
make logs      # follow logs
make down      # stop the stack
make restart   # restart running services
make build     # build images only
make clean     # stop the stack and delete the database volume
```

For UI work without rebuilding the container, run the Vite dev server:

```bash
make ui-dev
```

The dev server is at http://127.0.0.1:5173. It does not proxy `/api/` to the API; use http://localhost:8080 when you need the containerized UI and API together.

## Architecture

The POC follows a lightweight, containerized architecture:

- **Data Sources:** ERP, WMS, TPMS/TMS, enterprise data lake, and external APIs.
- **Data Integration:** Python-based ingestion and transformation pipelines.
- **Data Store:** PostgreSQL for unified enterprise and external intelligence data.
- **Analytics Engine:** Python-based risk scoring, disruption correlation, and ETA prediction.
- **Backend:** FastAPI-based REST services.
- **Frontend:** React-based analytics dashboard.
- **Deployment:** Docker Compose.

### Platform flow

Source systems feed a Python ingestion layer. PostgreSQL holds the unified model, and the FastAPI layer serves the React UI. The diagram is kept in [docs/architecture.mermaid](docs/architecture.mermaid).

```mermaid
flowchart TB

    %% WEB UI
    subgraph UI["1. WEB UI — React"]
        direction LR
        DASH["Executive Dashboard"]
        SHIP["Shipment Visibility"]
        RISK["Disruption Intelligence"]
        MAP["Global Risk Map"]
        PRED["Predictive Analytics"]
    end

    %% API LAYER
    subgraph API["2. PYTHON API LAYER — FastAPI"]
        direction LR
        REST["REST API Endpoints"]
        ANALYTICS["Analytics & Risk Scoring"]
        ETA["ETA / Delay Prediction"]
        CORR["Disruption Correlation"]
    end

    %% DATA STORE
    subgraph DB["3. CENTRAL DATA STORE — PostgreSQL"]
        direction LR
        ERPDB[("ERP Data<br/>POs / Suppliers")]
        WMSDB[("WMS Data<br/>Inbound Receipts")]
        TMSDB[("TPMS Data<br/>Shipments / Containers")]
        EXTDB[("External Events<br/>Weather / Geopolitics")]
        CORE[("Unified Data Model<br/>PO ↔ Shipment ↔ SKU")]
        ANALYTICDB[("Analytics Data<br/>Risk / ETA / Predictions")]

        ERPDB --> CORE
        WMSDB --> CORE
        TMSDB --> CORE
        EXTDB --> CORE
        CORE --> ANALYTICDB
    end

    %% SOURCE SYSTEMS
    subgraph SOURCES["4. SOURCE SYSTEMS & EXTERNAL DATA"]
        direction LR
        ERP["ERP / SAP<br/>Purchase Orders<br/>Supplier Data"]
        WMS["WMS<br/>Inbound Delivery<br/>Receiving Status"]
        TPMS["TPMS / TMS<br/>Shipments<br/>Containers / Routes"]
        LAKE["Enterprise Data Lake<br/>Historical Snapshots<br/>Operational Data"]
        EXT["External APIs<br/>Weather / Geopolitics<br/>Port / Customs / Freight"]
    end

    %% INGESTION
    INGEST["Python Data Ingestion & ETL<br/>API Connectors · JSON / CSV · Data Validation"]

    %% FLOWS
    DASH --> REST
    SHIP --> REST
    RISK --> REST
    MAP --> REST
    PRED --> REST

    REST --> ANALYTICS
    REST --> ETA
    REST --> CORR

    ANALYTICS --> ANALYTICDB
    ETA --> ANALYTICDB
    CORR --> ANALYTICDB

    ERP --> INGEST
    WMS --> INGEST
    TPMS --> INGEST
    LAKE --> INGEST
    EXT --> INGEST

    INGEST --> ERPDB
    INGEST --> WMSDB
    INGEST --> TMSDB
    INGEST --> EXTDB

    %% STYLING
    classDef erp fill:#DBEAFE,stroke:#2563EB,color:#1E3A8A,stroke-width:2px
    classDef wms fill:#DCFCE7,stroke:#16A34A,color:#14532D,stroke-width:2px
    classDef tpms fill:#FCE7F3,stroke:#DB2777,color:#831843,stroke-width:2px
    classDef lake fill:#EDE9FE,stroke:#7C3AED,color:#4C1D95,stroke-width:2px
    classDef external fill:#FEF3C7,stroke:#D97706,color:#78350F,stroke-width:2px
    classDef datastore fill:#E0F2FE,stroke:#0284C7,color:#0C4A6E,stroke-width:2px
    classDef api fill:#F3E8FF,stroke:#9333EA,color:#581C87,stroke-width:2px
    classDef ui fill:#CCFBF1,stroke:#0F766E,color:#134E4A,stroke-width:2px
    classDef ingest fill:#F1F5F9,stroke:#475569,color:#1E293B,stroke-width:2px

    class ERP erp
    class WMS wms
    class TPMS tpms
    class LAKE lake
    class EXT external
    class ERPDB,WMSDB,TMSDB,EXTDB,CORE,ANALYTICDB datastore
    class REST,ANALYTICS,ETA,CORR api
    class DASH,SHIP,RISK,MAP,PRED ui
    class INGEST ingest
```

### Central data hub

Enterprise systems and external APIs land in the Supply Chain Central Data Hub. The UI and the MCP server read from that hub. The MCP server can also call an external API.

![Supply Chain Central Data Hub](docs/supply_chain_central_data_hub_architecture.png)

### Hub schema

The PostgreSQL schema `hub` is a proof-of-concept star schema. Facts are reloaded with synthetic data on each database start. Status views are rules over those tables, not a trained model.

`dim_date` is a calendar (about 120 days around the load date) for week and month labels. Fact dates are plain `date` columns, so nothing has a foreign key to `dim_date`. `fact_weather.location_key` points at either `dim_supplier` or `dim_facility`, chosen by `location_type`, and has no foreign key.

The notes and diagram below are maintained in [docs/hub_schema.md](docs/hub_schema.md).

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

## Objective

Demonstrate how disconnected enterprise systems and external intelligence sources can be transformed into a unified, predictive supply chain intelligence platform that identifies potential shipment delays before they impact distribution centres, inventory availability, and retail operations.

**Vision:** Move from reactive shipment tracking to proactive, AI-driven supply chain risk intelligence.
