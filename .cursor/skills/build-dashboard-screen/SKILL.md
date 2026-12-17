---
name: build-dashboard-screen
description: >-
  Build one Supply Chain IQ dashboard screen from a Postgres hub view through
  FastAPI into a Tremor page. Use when the user asks to build, add, or wire a
  tab, screen, or route (Shipment Delay Prediction, Demand Forecasting,
  Dependency Mapping, Route Optimization, executive overview, or the next
  dashboard screen) the way Supplier Risk Intelligence and Inventory
  Forecasting were built.
---

# Build one dashboard screen

Build exactly one screen. Leave the shell, other routes, and unrelated views alone.

Copy the working pair:

- List plus filters: [ui/src/pages/InventoryForecast.jsx](ui/src/pages/InventoryForecast.jsx), [service/app/api/endpoints/inventory.py](service/app/api/endpoints/inventory.py)
- Summary cards, register, and a detail panel: [ui/src/pages/SupplierRisk.jsx](ui/src/pages/SupplierRisk.jsx), [service/app/api/endpoints/supplier_risk.py](service/app/api/endpoints/supplier_risk.py)

## Workflow

1. Create `feature/<screen-slug>` from `master` when the work is not already on that branch.
2. Map the screen to an existing `hub` view in [database/sql/03_views.sql](database/sql/03_views.sql). Extend that view when the layout needs columns the view does not have. Add columns. Do not change existing column values that another view filters on (`risk_level` of `high` / `medium` / `low` feeds `hub.v_executive`). Add a new table only when current facts cannot express the screen.
3. Add a FastAPI schema, service, and endpoint, then register the router in [service/app/api/router.py](service/app/api/router.py).
4. Replace that route's `BlankPage` in [ui/src/App.jsx](ui/src/App.jsx), or add the route, a [ui/src/nav.js](ui/src/nav.js) item, and an icon in [ui/src/components/AppShell.jsx](ui/src/components/AppShell.jsx) when the tab does not exist yet.
5. Rebuild the images that changed and verify the screen in the browser.

Do not commit or push unless the user asks.

## Data

Views already in `hub`:

| View | Serves |
| --- | --- |
| `v_supplier_risk` | Supplier Risk Intelligence (built) |
| `v_inventory_forecast` | Inventory Forecasting (built) |
| `v_shipment_delay` | Shipment Delay Prediction (`/shipment-delay` is still a blank page) |
| `v_demand_forecast` | Demand forecasting |
| `v_dependency` | Dependency mapping |
| `v_route_option` | Route options |
| `v_executive` | Overview KPIs (Overview is still static) |

Numbers on the page come from the query. A mockup's sample counts are layout only.

SQL is copied into the database image (`database/Dockerfile` copies `sql/` to `/opt/hub/`). [database/entrypoint.sh](database/entrypoint.sh) reloads schema, seed, and views on container start. A restart of an old image does not pick up SQL edits. Rebuild the database image.

## API

Follow the inventory and supplier-risk files. One module each under `service/app/schemas/`, `service/app/services/`, and `service/app/api/endpoints/`.

- `GET /<screen-slug>`. The UI calls `/api/<screen-slug>`. Vite and nginx strip `/api`.
- `response_model` is a Pydantic model. Coerce `asyncpg` `Decimal` values to `float` in the service.
- On query failure, log with `safe_exception_text` and return `503` with detail `database unavailable`.
- Order rows in SQL (severity, then name). Compute summary counts in the service from those rows when the screen has KPI cards.

## UI

Use Tremor the same way the two reference pages do: `Title`, `Text`, `Card`, `Metric`, `Table`, `Badge`, `Button`.

- Page title and one-line subtitle match the screen. A refresh button refetches; it does not recompute scores in the client.
- Show a loading line and, on failure, `<Screen> data is unavailable.`
- Risk badges: Critical `red`, Medium `yellow`, Low `emerald`. External-event text: severe weather `text-rose-600`, normal `text-slate-500`, anything else `text-amber-700`.
- Format percents and day counts with one decimal, dropping a trailing `.0`.

When a row action opens a detail panel, the selected row must stay obvious:

- `bg-sky-100` on the row and every cell
- first cell: `border-l-4 border-l-sky-600 font-semibold text-slate-900`
- other rows: `border-l-4 border-l-transparent` on the first cell so columns do not shift
- the selected action button uses `variant="primary"`; the others stay `secondary`
- `aria-selected` on the row
- default selection is the first highest-severity row, otherwise the first row
- keep the selection across refresh when that key is still in the result

## Verify

From the repo root, rebuild only what changed:

```bash
docker compose up --build -d database service ui
```

Omit `database` when SQL did not change.

Then:

1. `curl -sS http://localhost:8000/<screen-slug>` and confirm the payload matches the page.
2. Open `http://localhost:8080/<route>`. Exercise the screen: refresh, filters or the detail action, and confirm the selection highlight moves.
3. Open one existing screen (Inventory Forecasting or Supplier Risk Intelligence) and confirm it still renders.

If a view change could affect `hub.v_executive`, query `SELECT * FROM hub.v_executive` inside the database container and confirm the previous counts still match the unchanged rules.
