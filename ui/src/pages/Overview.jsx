import { useEffect, useState } from "react";
import {
  Badge,
  BarChart,
  Button,
  Card,
  DonutChart,
  Flex,
  Grid,
  Legend,
  LineChart,
  List,
  ListItem,
  Metric,
  Select,
  SelectItem,
  Text,
  Title,
} from "@tremor/react";
import SupplyChainMap from "../components/SupplyChainMap.jsx";

const toneClass = {
  emerald: "text-emerald-600",
  rose: "text-rose-600",
  amber: "text-amber-600",
};

const dotClass = {
  rose: "bg-rose-500",
  amber: "bg-amber-500",
  emerald: "bg-emerald-500",
};

function formatCount(value) {
  return new Intl.NumberFormat("en-US").format(value);
}

function formatPlain(value) {
  if (value == null) return "—";
  const rounded = Math.round(value * 10) / 10;
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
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

function ActivityIcon({ id }) {
  const common = {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    className: "h-4 w-4 shrink-0 text-slate-500",
    "aria-hidden": true,
  };
  if (id === "risk") {
    return (
      <svg {...common}>
        <path d="M12 3 2.5 20h19L12 3Z" />
        <path d="M12 10v4" />
        <path d="M12 17h.01" />
      </svg>
    );
  }
  if (id === "lane") {
    return (
      <svg {...common}>
        <circle cx="6" cy="6" r="2" />
        <circle cx="18" cy="18" r="2" />
        <path d="M8 7.5 16.5 16" />
      </svg>
    );
  }
  return (
    <svg {...common}>
      <path d="M4 19V9" />
      <path d="M4 19h16" />
      <path d="M9 19v-6" />
      <path d="M14 19V8" />
      <path d="M19 19v-4" />
    </svg>
  );
}

export default function Overview() {
  const [days, setDays] = useState("7");
  const [reloadKey, setReloadKey] = useState(0);
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      setError("");
      try {
        const response = await fetch(`/api/overview?days=${days}`);
        if (!response.ok) throw new Error("overview unavailable");
        const data = await response.json();
        if (!cancelled) setOverview(data);
      } catch {
        if (!cancelled) {
          setOverview(null);
          setError("Overview data is unavailable.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [days, reloadKey]);

  const distribution = overview?.distribution ?? [];
  const distributionTotal = distribution.reduce((sum, item) => sum + item.count, 0);
  const trend = (overview?.risk_trend ?? []).map((point) => ({
    label: point.label,
    "Risk score": point.score,
  }));
  const performance = (overview?.performance ?? []).map((point) => ({
    month: point.month,
    "On-time deliveries": point.on_time_pct,
    "Delayed deliveries": point.delayed_pct,
  }));

  return (
    <div className="space-y-6">
      <Flex justifyContent="between" alignItems="start" className="gap-4">
        <div>
          <Title>Supply Chain Overview</Title>
          <Text className="mt-1">
            Real-time visibility, risk prediction and proactive mitigation across your
            supply chain.
          </Text>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <Select value={days} onValueChange={setDays} className="w-36">
            <SelectItem value="7">Last 7 Days</SelectItem>
            <SelectItem value="30">Last 30 Days</SelectItem>
            <SelectItem value="90">Last 90 Days</SelectItem>
          </Select>
          <Button
            variant="secondary"
            icon={RefreshIcon}
            type="button"
            onClick={() => setReloadKey((key) => key + 1)}
          >
            Refresh
          </Button>
        </div>
      </Flex>

      {loading ? <Text>Loading overview…</Text> : null}
      {error ? <Text>{error}</Text> : null}

      {!loading && !error && overview ? (
        <>
          <Grid numItemsSm={2} numItemsLg={6} className="gap-4">
            {overview.kpis.map((kpi) => (
              <Card key={kpi.label} className="p-4">
                <Text>{kpi.label}</Text>
                <Metric color={kpi.metric_color} className="mt-2">
                  {kpi.suffix === "%" ? `${formatPlain(kpi.value)}%` : formatCount(kpi.value)}
                  {kpi.suffix && kpi.suffix !== "%" ? (
                    <span className="text-xl font-medium text-slate-400">{kpi.suffix}</span>
                  ) : null}
                </Metric>
                <Text className={`mt-2 ${toneClass[kpi.tone]}`}>{kpi.delta}</Text>
              </Card>
            ))}
          </Grid>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-5">
            <Card className="lg:col-span-3">
              <Title>Global Supply Chain Map</Title>
              <SupplyChainMap shipments={overview.shipments} />
            </Card>

            <Card className="flex flex-col lg:col-span-2">
              <Title>Risk Trend</Title>
              <BarChart
                className="mt-4 h-[36rem]"
                data={trend}
                index="label"
                categories={["Risk score"]}
                colors={["slate"]}
                yAxisWidth={40}
                minValue={0}
                maxValue={100}
                showLegend={false}
                showGridLines={false}
              />
            </Card>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            <Card className="lg:col-span-2">
              <Title>Critical Alerts ({overview.alerts.length})</Title>
              <div className="mt-4 space-y-3">
                {overview.alerts.length === 0 ? (
                  <Text>No critical alerts.</Text>
                ) : (
                  overview.alerts.map((alert) => (
                    <Card
                      key={alert.title}
                      decoration="left"
                      decorationColor={alert.color}
                      className="p-3 shadow-none"
                    >
                      <Text className="font-medium text-tremor-content-strong">{alert.title}</Text>
                      <Text className="mt-1">{alert.detail}</Text>
                    </Card>
                  ))
                )}
              </div>
            </Card>
            <Card>
              <Title>Recent Activity</Title>
              {overview.activity.length === 0 ? (
                <Text className="mt-4">No recent activity.</Text>
              ) : (
                <List className="mt-4">
                  {overview.activity.map((item) => (
                    <ListItem key={item.id} className="py-3">
                      <span className="flex items-center gap-2 text-sm text-slate-700">
                        <ActivityIcon id={item.id} />
                        <span>
                          {item.text} <span className="text-slate-400">{item.time}</span>
                        </span>
                      </span>
                    </ListItem>
                  ))}
                </List>
              )}
            </Card>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            <Card className="lg:col-span-2">
              <Flex justifyContent="between" alignItems="start">
                <div>
                  <Title>Shipment Performance Trend</Title>
                  <Text className="mt-1">{overview.performance_subtitle}</Text>
                </div>
                <Badge color={overview.on_time_pct != null && overview.on_time_pct >= 90 ? "emerald" : "amber"}>
                  {formatPlain(overview.on_time_pct)}% on time
                </Badge>
              </Flex>
              <LineChart
                className="mt-4 h-72"
                data={performance}
                index="month"
                categories={["On-time deliveries", "Delayed deliveries"]}
                colors={["slate", "amber"]}
                valueFormatter={(value) => `${formatPlain(value)}%`}
                minValue={0}
                maxValue={100}
                yAxisWidth={48}
                showLegend={false}
                curveType="monotone"
              />
              <Legend
                className="mt-2"
                categories={["On-time deliveries", "Delayed deliveries"]}
                colors={["slate", "amber"]}
              />
            </Card>
            <Card>
              <Title>Risk Distribution</Title>
              <Text className="mt-1">Current monitored supplier and shipment risks</Text>
              <div className="mt-6 flex items-center gap-6">
                <div className="relative w-40 shrink-0">
                  <DonutChart
                    className="h-40"
                    data={distribution}
                    category="count"
                    index="name"
                    colors={["rose", "amber", "emerald"]}
                    variant="donut"
                    showLabel={false}
                  />
                  <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                    <p className="text-2xl font-semibold leading-none text-slate-900">
                      {formatCount(distributionTotal)}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">items</p>
                  </div>
                </div>
                <ul className="space-y-2">
                  {distribution.map((item) => (
                    <li key={item.name} className="flex items-center gap-2 text-sm">
                      <span className={`h-2.5 w-2.5 rounded-full ${dotClass[item.color]}`} />
                      <span className="text-slate-600">{item.name}</span>
                      <span className="font-medium text-slate-900">{formatCount(item.count)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </Card>
          </div>
        </>
      ) : null}
    </div>
  );
}
