export const kpis = [
  {
    label: "Total Suppliers",
    value: "32",
    delta: "↓ 4% this month",
    tone: "emerald",
  },
  {
    label: "Active Shipments",
    value: "128",
    delta: "↑ 6% this week",
    tone: "emerald",
  },
  {
    label: "Delayed Shipments",
    value: "14",
    delta: "↑ 27% this week",
    tone: "rose",
    metricColor: "red",
  },
  {
    label: "Critical Risks",
    value: "5",
    delta: "Requires attention",
    tone: "rose",
    metricColor: "red",
  },
  {
    label: "Inventory Health",
    value: "92%",
    delta: "Within target",
    tone: "emerald",
    metricColor: "emerald",
  },
  {
    label: "Overall Risk Score",
    value: "42",
    suffix: "/100",
    delta: "Medium risk",
    tone: "amber",
    metricColor: "amber",
  },
];

export const alerts = [
  {
    title: "Supplier A – High Risk",
    detail: "Severe weather detected; 85% delay probability",
    color: "red",
  },
  {
    title: "Inventory Risk – Processors",
    detail: "Stock may be depleted in 5 days.",
    color: "amber",
  },
  {
    title: "Shipment – SHP-7845",
    detail: "Potential 3-day delay due to route congestion.",
    color: "amber",
  },
];

export const riskTrend = [
  { day: "Mon", score: 44 },
  { day: "Tue", score: 38 },
  { day: "Wed", score: 52 },
  { day: "Thu", score: 42 },
];

export const activity = [
  { id: "risk", text: "Risk detected for Supplier A", time: "5 min ago" },
  {
    id: "mitigation",
    text: "Mitigation recommendation created",
    time: "12 min ago",
  },
  { id: "forecast", text: "Inventory forecast updated", time: "30 min ago" },
];

export const shipmentPerformance = [
  { month: "Jun", "On-time deliveries": 86, "Delayed deliveries": 22 },
  { month: "Jul", "On-time deliveries": 90, "Delayed deliveries": 18 },
  { month: "Aug", "On-time deliveries": 83, "Delayed deliveries": 27 },
  { month: "Sep", "On-time deliveries": 91, "Delayed deliveries": 19 },
  { month: "Oct", "On-time deliveries": 96, "Delayed deliveries": 16 },
  { month: "Nov", "On-time deliveries": 98, "Delayed deliveries": 13 },
];

export const riskDistribution = [
  { name: "Critical", count: 6, color: "rose" },
  { name: "Medium", count: 8, color: "amber" },
  { name: "Low", count: 18, color: "emerald" },
];
