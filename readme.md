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
| API | http://localhost:8000/health | FastAPI. Returns `{"status":"ok"}` when Postgres is reachable. |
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

## Objective

Demonstrate how disconnected enterprise systems and external intelligence sources can be transformed into a unified, predictive supply chain intelligence platform that identifies potential shipment delays before they impact distribution centres, inventory availability, and retail operations.

**Vision:** Move from reactive shipment tracking to proactive, AI-driven supply chain risk intelligence.
