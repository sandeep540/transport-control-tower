import { useEffect, useState } from "react";
import {
  Button,
  Card,
  Metric,
  ProgressBar,
  Select,
  SelectItem,
  Text,
  Title,
} from "@tremor/react";

const numberFormat = new Intl.NumberFormat("en-US");

const horizonLabels = {
  next_4_weeks: "Next 4 weeks",
  all: "All forecast weeks",
};

function formatPercent(value) {
  if (value == null) return "—";
  const rounded = Math.round(value * 10) / 10;
  const text = Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
  const sign = rounded > 0 ? "+" : "";
  return `${sign}${text}%`;
}

function weekLabel(isoDate, kind) {
  const parsed = new Date(`${isoDate}T00:00:00`);
  const month = parsed.toLocaleDateString("en-US", { month: "short" });
  return `${month} ${parsed.getDate()} ${kind}`;
}

function RefreshIcon(props) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <path d="M21 12a9 9 0 1 1-2.64-6.36" />
      <path d="M21 3v6h-6" />
    </svg>
  );
}

function DemandRow({ label, value, max, color }) {
  const width = max > 0 ? Math.round((value / max) * 100) : 0;
  return (
    <div className="grid grid-cols-[9.5rem_1fr_4rem] items-center gap-3">
      <Text>{label}</Text>
      <ProgressBar value={width} color={color} />
      <Text className="text-right text-slate-500">{numberFormat.format(value)}</Text>
    </div>
  );
}

export default function DemandForecast() {
  const [facilities, setFacilities] = useState([]);
  const [skus, setSkus] = useState([]);
  const [facilityKey, setFacilityKey] = useState("");
  const [skuKey, setSkuKey] = useState("");
  const [horizon, setHorizon] = useState("next_4_weeks");
  const [reloadKey, setReloadKey] = useState(0);
  const [filtersReady, setFiltersReady] = useState(false);
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const response = await fetch("/api/demand-forecast-filters");
        if (!response.ok) throw new Error("filters unavailable");
        const data = await response.json();
        if (cancelled) return;
        const facility =
          data.facilities.find((item) => item.facility_name === "WH-APAC") ??
          data.facilities[0];
        const product =
          data.skus.find((item) => item.sku_name === "Processors") ?? data.skus[0];
        setFacilities(data.facilities);
        setSkus(data.skus);
        if (facility) setFacilityKey(String(facility.facility_key));
        if (product) setSkuKey(String(product.sku_key));
        setFiltersReady(true);
      } catch {
        if (!cancelled) {
          setLoading(false);
          setError("Demand Forecasting data is unavailable.");
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!filtersReady || !facilityKey || !skuKey) return undefined;
    let cancelled = false;
    (async () => {
      setLoading(true);
      setError("");
      const params = new URLSearchParams({
        facility_key: facilityKey,
        sku_key: skuKey,
        horizon,
      });
      try {
        const response = await fetch(`/api/demand-forecast?${params}`);
        if (!response.ok) throw new Error("forecast unavailable");
        const data = await response.json();
        if (!cancelled) setReport(data);
      } catch {
        if (!cancelled) {
          setReport(null);
          setError("Demand Forecasting data is unavailable.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [filtersReady, facilityKey, skuKey, horizon, reloadKey]);

  const history = report?.history ?? [];
  const forecast = report?.forecast ?? [];
  const barMax = Math.max(...history.map((week) => week.qty), ...forecast.map((week) => week.qty), 1);
  const changeClass =
    report?.demand_change_pct == null
      ? "text-slate-700"
      : report.demand_change_pct > 0
        ? "text-amber-600"
        : report.demand_change_pct < 0
          ? "text-rose-600"
          : "text-slate-700";
  const insights = report
    ? [
        ...(report.stock_exceeded
          ? [`${report.sku_name} demand is forecast to exceed current available stock.`]
          : []),
        "Review replenishment lead time and safety stock before confirming production plans.",
        "Forecasts should be refreshed as new sales and order data arrive.",
      ]
    : [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <Title>Demand Forecasting</Title>
          <Text className="mt-1">
            Compare historical demand with forecast demand by product, location and planning
            period.
          </Text>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            icon={RefreshIcon}
            type="button"
            onClick={() => setReloadKey((key) => key + 1)}
          >
            Refresh
          </Button>
          <Button type="button" disabled>
            Run Forecast
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Select
          value={skuKey}
          onValueChange={setSkuKey}
          className="w-44"
          enableClear={false}
          disabled={!skus.length}
        >
          {skus.map((item) => (
            <SelectItem key={item.sku_key} value={String(item.sku_key)}>
              {item.sku_name}
            </SelectItem>
          ))}
        </Select>
        <Select
          value={facilityKey}
          onValueChange={setFacilityKey}
          className="w-44"
          enableClear={false}
          disabled={!facilities.length}
        >
          {facilities.map((item) => (
            <SelectItem key={item.facility_key} value={String(item.facility_key)}>
              {item.facility_name}
            </SelectItem>
          ))}
        </Select>
        <Select value={horizon} onValueChange={setHorizon} className="w-48" enableClear={false}>
          <SelectItem value="next_4_weeks">Next 4 weeks</SelectItem>
          <SelectItem value="all">All forecast weeks</SelectItem>
        </Select>
      </div>

      {loading ? <Text>Loading demand forecast…</Text> : null}
      {error ? <Text>{error}</Text> : null}

      {!loading && !error && report ? (
        <>
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            <Card>
              <Text>Forecast Demand</Text>
              <Metric className="mt-2">{numberFormat.format(report.forecast_demand_qty)}</Metric>
              <Text className="mt-2 text-emerald-600">{horizonLabels[report.horizon]}</Text>
            </Card>
            <Card>
              <Text>Demand Change</Text>
              <Metric className={`mt-2 ${changeClass}`}>
                {formatPercent(report.demand_change_pct)}
              </Metric>
              <Text className="mt-2 text-emerald-600">Compared with prior period</Text>
            </Card>
            <Card>
              <Text>Forecast Confidence</Text>
              <Text className="mt-8">Illustrative model output</Text>
            </Card>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            <Card className="lg:col-span-2">
              <Title>Historical vs Forecast Demand</Title>
              <Text className="mt-6 font-medium text-tremor-content-strong">Historical demand</Text>
              <div className="mt-4 space-y-3">
                {history.length ? (
                  history.map((week) => (
                    <DemandRow
                      key={week.week_start}
                      label={weekLabel(week.week_start, "actual")}
                      value={week.qty}
                      max={barMax}
                      color="blue"
                    />
                  ))
                ) : (
                  <Text>No historical demand for this selection.</Text>
                )}
              </div>
              <Text className="mt-8 font-medium text-tremor-content-strong">Forecast demand</Text>
              <div className="mt-4 space-y-3">
                {forecast.length ? (
                  forecast.map((week) => (
                    <DemandRow
                      key={week.week_start}
                      label={weekLabel(week.week_start, "forecast")}
                      value={week.qty}
                      max={barMax}
                      color="emerald"
                    />
                  ))
                ) : (
                  <Text>No forecast demand for this selection.</Text>
                )}
              </div>
            </Card>

            <Card>
              <Title>Planning Insights</Title>
              <div className="mt-4 space-y-3">
                {insights.map((insight) => (
                  <Card
                    key={insight}
                    decoration="left"
                    decorationColor="orange"
                    className="p-3 shadow-none"
                  >
                    <Text>{insight}</Text>
                  </Card>
                ))}
              </div>
            </Card>
          </div>
        </>
      ) : null}
    </div>
  );
}
