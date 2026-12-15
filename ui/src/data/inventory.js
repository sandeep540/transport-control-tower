export const warehouses = ["All Warehouses", "WH – US", "WH – APAC", "WH – EU"];

export const productFilters = [
  "All Products",
  "Processors",
  "Batteries",
  "Display Panels",
];

export const shortages = [
  {
    product: "Processors",
    warehouse: "WH – APAC",
    current: 50000,
    forecast: 80000,
    depletionDays: 5,
    risk: "Critical",
  },
  {
    product: "Batteries",
    warehouse: "WH – US",
    current: 120000,
    forecast: 100000,
    depletionDays: 12,
    risk: "Medium",
  },
  {
    product: "Display Panels",
    warehouse: "WH – EU",
    current: 80000,
    forecast: 70000,
    depletionDays: 14,
    risk: "Medium",
  },
];

export const stockViews = {
  Processors: {
    current: 50000,
    forecast: 60000,
    safety: 15000,
    depletionDays: 5,
  },
  Batteries: {
    current: 120000,
    forecast: 100000,
    safety: 40000,
    depletionDays: 12,
  },
  "Display Panels": {
    current: 80000,
    forecast: 70000,
    safety: 25000,
    depletionDays: 14,
  },
};
