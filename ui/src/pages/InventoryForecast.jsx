import { useEffect, useState } from "react";
import {
  Badge,
  Button,
  Card,
  Flex,
  ProgressBar,
  Select,
  SelectItem,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
  Text,
  Title,
} from "@tremor/react";

const numberFormat = new Intl.NumberFormat("en-US");

function compact(value) {
  if (value == null) return "—";
  if (Math.abs(value) < 1000) return numberFormat.format(value);
  return `${Math.round(value / 1000)}k`;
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

function StockRow({ label, value, max, color }) {
  const width = max > 0 ? Math.round((value / max) * 100) : 0;
  return (
    <div className="grid grid-cols-[7.5rem_1fr_3.5rem] items-center gap-3">
      <Text>{label}</Text>
      <ProgressBar value={width} color={color} />
      <Text className="text-right text-slate-500">{compact(value)}</Text>
    </div>
  );
}

function depletionSort(left, right) {
  const leftDays = left.depletion_days ?? Number.POSITIVE_INFINITY;
  const rightDays = right.depletion_days ?? Number.POSITIVE_INFINITY;
  return leftDays - rightDays;
}

export default function InventoryForecast() {
  const [facilities, setFacilities] = useState([]);
  const [skus, setSkus] = useState([]);
  const [warehouse, setWarehouse] = useState("all");
  const [product, setProduct] = useState("all");
  const [applied, setApplied] = useState({ warehouse: "all", product: "all" });
  const [reloadKey, setReloadKey] = useState(0);
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const response = await fetch("/api/inventory-filters");
        if (!response.ok) throw new Error("filters unavailable");
        const data = await response.json();
        if (!cancelled) {
          setFacilities(data.facilities);
          setSkus(data.skus);
        }
      } catch {
        if (!cancelled) setError("Inventory data is unavailable.");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      setError("");
      const params = new URLSearchParams();
      if (applied.warehouse !== "all") params.set("facility_key", applied.warehouse);
      if (applied.product !== "all") params.set("sku_key", applied.product);
      try {
        const response = await fetch(`/api/inventory-forecast?${params}`);
        if (!response.ok) throw new Error("forecast unavailable");
        const data = await response.json();
        if (!cancelled) setRows(data);
      } catch {
        if (!cancelled) {
          setRows([]);
          setError("Inventory data is unavailable.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [applied, reloadKey]);

  const shortages = rows.filter(
    (row) => row.risk_level === "Critical" || row.risk_level === "Medium",
  );

  const focusPool =
    applied.product !== "all"
      ? rows.filter((row) => String(row.sku_key) === applied.product)
      : shortages;
  const focus = focusPool.length ? [...focusPool].sort(depletionSort)[0] : null;
  const stockMax = focus
    ? Math.max(focus.on_hand_qty, focus.forecast_demand_qty ?? 0, focus.safety_stock_qty, 1)
    : 1;
  const depleting = focus
    ? (focus.forecast_demand_qty ?? 0) > focus.on_hand_qty
    : false;
  const focusLabel = focus
    ? applied.warehouse === "all"
      ? `${focus.sku_name} – ${focus.facility_name}`
      : focus.sku_name
    : "";

  function applyFilters() {
    setApplied({ warehouse, product });
  }

  function refresh() {
    setWarehouse("all");
    setProduct("all");
    setApplied({ warehouse: "all", product: "all" });
    setReloadKey((key) => key + 1);
  }

  return (
    <div className="space-y-6">
      <Flex justifyContent="between" alignItems="start" className="gap-4">
        <div>
          <Title>Inventory Intelligence</Title>
          <Text className="mt-1">
            Monitor inventory, forecast demand and identify potential shortages.
          </Text>
        </div>
        <Button variant="secondary" icon={RefreshIcon} type="button" onClick={refresh}>
          Refresh
        </Button>
      </Flex>

      <div className="flex flex-wrap items-center gap-2">
        <Select
          value={warehouse}
          onValueChange={setWarehouse}
          className="w-44"
          enableClear={false}
        >
          <SelectItem value="all">All Warehouses</SelectItem>
          {facilities.map((item) => (
            <SelectItem key={item.facility_key} value={String(item.facility_key)}>
              {item.facility_name}
            </SelectItem>
          ))}
        </Select>
        <Select
          value={product}
          onValueChange={setProduct}
          className="w-44"
          enableClear={false}
        >
          <SelectItem value="all">All Products</SelectItem>
          {skus.map((item) => (
            <SelectItem key={item.sku_key} value={String(item.sku_key)}>
              {item.sku_name}
            </SelectItem>
          ))}
        </Select>
        <Button type="button" onClick={applyFilters}>
          Apply
        </Button>
      </div>

      {loading ? <Text>Loading inventory…</Text> : null}
      {error ? <Text>{error}</Text> : null}

      {!loading && !error ? (
        <>
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <Card>
              <Title>
                Stock vs. Forecast Demand{focusLabel ? ` – ${focusLabel}` : ""}
              </Title>
              {focus ? (
                <div className="mt-6 space-y-4">
                  <StockRow
                    label="Current Stock"
                    value={focus.on_hand_qty}
                    max={stockMax}
                    color="slate"
                  />
                  <StockRow
                    label="Forecast"
                    value={focus.forecast_demand_qty ?? 0}
                    max={stockMax}
                    color="zinc"
                  />
                  <StockRow
                    label="Safety Stock"
                    value={focus.safety_stock_qty}
                    max={stockMax}
                    color="emerald"
                  />
                  <Text className="pt-2">
                    {focus.depletion_days == null
                      ? "Forecast demand is not available for this selection."
                      : depleting
                        ? `Forecast indicates stock depletion in approximately ${focus.depletion_days} days.`
                        : `Current stock covers forecast demand for approximately ${focus.depletion_days} days.`}
                  </Text>
                </div>
              ) : (
                <Text className="mt-6">No stock view for this filter.</Text>
              )}
            </Card>

            <Card>
              <Title>Inventory Depletion Timeline</Title>
              {focus ? (
                <div className="relative mt-10 px-4">
                  <div className="absolute left-10 right-10 top-1.5 h-px bg-slate-200" />
                  <div className="relative flex justify-between">
                    <div className="flex w-28 flex-col items-center text-center">
                      <span className="z-10 h-3 w-3 rounded-full bg-emerald-500 ring-4 ring-white" />
                      <Text className="mt-4 font-medium text-tremor-content-strong">
                        Today
                      </Text>
                      <Text>Stock {numberFormat.format(focus.on_hand_qty)}</Text>
                    </div>
                    <div className="flex w-28 flex-col items-center text-center">
                      <span className="z-10 h-3 w-3 rounded-full bg-amber-500 ring-4 ring-white" />
                      <Text className="mt-4 font-medium text-tremor-content-strong">
                        {focus.depletion_days == null
                          ? "Unknown"
                          : `In ${focus.depletion_days} Days`}
                      </Text>
                      <Text className={depleting ? "text-rose-600" : "text-emerald-600"}>
                        {depleting ? "Depletion" : "Covered"}
                      </Text>
                    </div>
                    <div className="flex w-28 flex-col items-center text-center">
                      <span className="z-10 h-3 w-3 rounded-full bg-slate-300 ring-4 ring-white" />
                      <Text className="mt-4 font-medium text-tremor-content-strong">
                        After
                      </Text>
                      <Text>{depleting ? "Shortage" : "Stable"}</Text>
                    </div>
                  </div>
                </div>
              ) : (
                <Text className="mt-6">No timeline for this filter.</Text>
              )}
            </Card>
          </div>

          <Card className="p-0">
            <Title className="px-6 pt-6">Predicted Shortages</Title>
            <Table className="mt-4">
              <TableHead>
                <TableRow>
                  <TableHeaderCell>Product</TableHeaderCell>
                  <TableHeaderCell>Warehouse</TableHeaderCell>
                  <TableHeaderCell>Current Stock</TableHeaderCell>
                  <TableHeaderCell>Forecast Demand</TableHeaderCell>
                  <TableHeaderCell>Depletion</TableHeaderCell>
                  <TableHeaderCell>Risk Level</TableHeaderCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {shortages.map((row) => (
                  <TableRow key={`${row.sku_key}-${row.facility_key}`}>
                    <TableCell>{row.sku_name}</TableCell>
                    <TableCell>{row.facility_name}</TableCell>
                    <TableCell>{numberFormat.format(row.on_hand_qty)}</TableCell>
                    <TableCell>
                      {row.forecast_demand_qty == null
                        ? "—"
                        : numberFormat.format(row.forecast_demand_qty)}
                    </TableCell>
                    <TableCell>
                      {row.depletion_days == null ? "—" : `${row.depletion_days} days`}
                    </TableCell>
                    <TableCell>
                      <Badge color={row.risk_level === "Critical" ? "red" : "yellow"}>
                        {row.risk_level}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            {shortages.length === 0 ? (
              <Text className="px-6 py-8">No shortages match these filters.</Text>
            ) : null}
          </Card>
        </>
      ) : null}
    </div>
  );
}
