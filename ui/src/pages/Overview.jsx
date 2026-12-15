import { useState } from "react";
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
import {
  activity,
  alerts,
  kpis,
  riskDistribution,
  riskTrend,
  shipmentPerformance,
} from "../data/dashboard.js";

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
  if (id === "mitigation") {
    return (
      <svg {...common} className="h-4 w-4 shrink-0 text-emerald-600">
        <circle cx="12" cy="12" r="8" />
        <path d="m8.5 12.5 2.5 2.5 4.5-5" />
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
  const [range, setRange] = useState("7d");

  return (
    <div className="space-y-6">
      <Flex justifyContent="between" alignItems="start" className="gap-4">
        <div>
          <Title>Supply Chain Overview</Title>
          <Text className="mt-1">
            Real-time visibility, risk prediction and proactive mitigation
            across your supply chain.
          </Text>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <Select value={range} onValueChange={setRange} className="w-36">
            <SelectItem value="7d">Last 7 Days</SelectItem>
          </Select>
          <Button variant="secondary" icon={RefreshIcon} type="button">
            Refresh
          </Button>
        </div>
      </Flex>

      <Grid numItemsSm={2} numItemsLg={6} className="gap-4">
        {kpis.map((kpi) => (
          <Card key={kpi.label} className="p-4">
            <Text>{kpi.label}</Text>
            <Metric color={kpi.metricColor} className="mt-2">
              {kpi.value}
              {kpi.suffix ? (
                <span className="text-xl font-medium text-slate-400">
                  {kpi.suffix}
                </span>
              ) : null}
            </Metric>
            <Text className={`mt-2 ${toneClass[kpi.tone]}`}>{kpi.delta}</Text>
          </Card>
        ))}
      </Grid>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <Title>Global Supply Chain Map</Title>
          <div className="relative mt-4 h-56 overflow-hidden rounded-tremor-default bg-slate-50">
            <div className="absolute left-[8%] top-[14%] h-[70%] w-[80%] rounded-[50%] border border-dashed border-slate-300" />
            <svg
              className="absolute inset-0 h-full w-full"
              viewBox="0 0 640 224"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M150 118 C 240 78, 340 72, 430 96"
                stroke="#64748b"
                strokeWidth="2"
                strokeDasharray="6 6"
              />
            </svg>
            <span className="absolute left-[16%] top-[46%] inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-white px-2 py-1 text-xs font-medium text-emerald-700 shadow-sm">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              Supplier B
            </span>
            <span className="absolute left-[58%] top-[30%] inline-flex items-center gap-1.5 rounded-md border border-rose-200 bg-white px-2 py-1 text-xs font-medium text-rose-600 shadow-sm">
              <span className="h-2 w-2 rounded-full bg-rose-500" />
              Supplier A – High Risk
            </span>
            <span className="absolute left-[42%] top-[64%] inline-flex items-center rounded-md border border-slate-300 bg-white px-2 py-1 text-xs font-medium text-slate-700 shadow-sm">
              Warehouse
            </span>
          </div>
        </Card>

        <Card>
          <Title>Critical Alerts (3)</Title>
          <div className="mt-4 space-y-3">
            {alerts.map((alert) => (
              <Card
                key={alert.title}
                decoration="left"
                decorationColor={alert.color}
                className="p-3 shadow-none"
              >
                <Text className="font-medium text-tremor-content-strong">
                  {alert.title}
                </Text>
                <Text className="mt-1">{alert.detail}</Text>
              </Card>
            ))}
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <Title>Risk Trend</Title>
          <BarChart
            className="mt-4 h-56"
            data={riskTrend}
            index="day"
            categories={["score"]}
            colors={["slate"]}
            layout="vertical"
            yAxisWidth={48}
            maxValue={60}
            showLegend={false}
            showGridLines={false}
          />
        </Card>
        <Card>
          <Title>Recent Activity</Title>
          <List className="mt-4">
            {activity.map((item) => (
              <ListItem key={item.id} className="py-3">
                <span className="flex items-center gap-2 text-sm text-slate-700">
                  <ActivityIcon id={item.id} />
                  <span>
                    {item.text}{" "}
                    <span className="text-slate-400">{item.time}</span>
                  </span>
                </span>
              </ListItem>
            ))}
          </List>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <Flex justifyContent="between" alignItems="start">
            <div>
              <Title>Shipment Performance Trend</Title>
              <Text className="mt-1">
                Orders delivered on time vs delayed · Last 6 months
              </Text>
            </div>
            <Badge color="emerald">94.8% on time</Badge>
          </Flex>
          <LineChart
            className="mt-4 h-72"
            data={shipmentPerformance}
            index="month"
            categories={["On-time deliveries", "Delayed deliveries"]}
            colors={["slate", "amber"]}
            valueFormatter={(value) => `${value}%`}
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
          <Text className="mt-1">
            Current monitored supplier and shipment risks
          </Text>
          <div className="mt-6 flex items-center gap-6">
            <div className="relative w-40 shrink-0">
              <DonutChart
                className="h-40"
                data={riskDistribution}
                category="count"
                index="name"
                colors={["rose", "amber", "emerald"]}
                variant="donut"
                showLabel={false}
              />
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <p className="text-2xl font-semibold leading-none text-slate-900">
                  32
                </p>
                <p className="mt-1 text-xs text-slate-500">items</p>
              </div>
            </div>
            <ul className="space-y-2">
              {riskDistribution.map((item) => (
                <li key={item.name} className="flex items-center gap-2 text-sm">
                  <span
                    className={`h-2.5 w-2.5 rounded-full ${dotClass[item.color]}`}
                  />
                  <span className="text-slate-600">{item.name}</span>
                  <span className="font-medium text-slate-900">{item.count}</span>
                </li>
              ))}
            </ul>
          </div>
        </Card>
      </div>
    </div>
  );
}
