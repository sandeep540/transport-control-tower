import { useState } from "react";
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
import {
  productFilters,
  shortages,
  stockViews,
  warehouses,
} from "../data/inventory.js";

const numberFormat = new Intl.NumberFormat("en-US");

function compact(value) {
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
  return (
    <div className="grid grid-cols-[7.5rem_1fr_2.5rem] items-center gap-3">
      <Text>{label}</Text>
      <ProgressBar value={Math.round((value / max) * 100)} color={color} />
      <Text className="text-right text-slate-500">{compact(value)}</Text>
    </div>
  );
}

export default function InventoryForecast() {
  const [warehouse, setWarehouse] = useState("All Warehouses");
  const [product, setProduct] = useState("All Products");
  const [applied, setApplied] = useState({
    warehouse: "All Warehouses",
    product: "All Products",
  });

  const rows = shortages.filter((row) => {
    const warehouseMatch =
      applied.warehouse === "All Warehouses" ||
      row.warehouse === applied.warehouse;
    const productMatch =
      applied.product === "All Products" || row.product === applied.product;
    return warehouseMatch && productMatch;
  });

  const focusName =
    applied.product !== "All Products"
      ? applied.product
      : rows.some((row) => row.product === "Processors")
        ? "Processors"
        : rows[0]?.product;

  const focus = focusName ? stockViews[focusName] : null;
  const stockMax = focus
    ? Math.max(focus.current, focus.forecast, focus.safety)
    : 1;
  const depleting = focus ? focus.forecast > focus.current : false;

  function applyFilters() {
    setApplied({ warehouse, product });
  }

  function refresh() {
    setWarehouse("All Warehouses");
    setProduct("All Products");
    setApplied({ warehouse: "All Warehouses", product: "All Products" });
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
          {warehouses.map((item) => (
            <SelectItem key={item} value={item}>
              {item}
            </SelectItem>
          ))}
        </Select>
        <Select
          value={product}
          onValueChange={setProduct}
          className="w-40"
          enableClear={false}
        >
          {productFilters.map((item) => (
            <SelectItem key={item} value={item}>
              {item}
            </SelectItem>
          ))}
        </Select>
        <Button type="button" onClick={applyFilters}>
          Apply
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card>
          <Title>
            Stock vs. Forecast Demand{focusName ? ` – ${focusName}` : ""}
          </Title>
          {focus ? (
            <div className="mt-6 space-y-4">
              <StockRow
                label="Current Stock"
                value={focus.current}
                max={stockMax}
                color="slate"
              />
              <StockRow
                label="Forecast"
                value={focus.forecast}
                max={stockMax}
                color="zinc"
              />
              <StockRow
                label="Safety Stock"
                value={focus.safety}
                max={stockMax}
                color="emerald"
              />
              <Text className="pt-2">
                {depleting
                  ? `Forecast indicates stock depletion in approximately ${focus.depletionDays} days.`
                  : `Current stock covers forecast demand for approximately ${focus.depletionDays} days.`}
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
                  <Text>Stock {numberFormat.format(focus.current)}</Text>
                </div>
                <div className="flex w-28 flex-col items-center text-center">
                  <span className="z-10 h-3 w-3 rounded-full bg-amber-500 ring-4 ring-white" />
                  <Text className="mt-4 font-medium text-tremor-content-strong">
                    In {focus.depletionDays} Days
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
            {rows.map((row) => (
              <TableRow key={`${row.product}-${row.warehouse}`}>
                <TableCell>{row.product}</TableCell>
                <TableCell>{row.warehouse}</TableCell>
                <TableCell>{numberFormat.format(row.current)}</TableCell>
                <TableCell>{numberFormat.format(row.forecast)}</TableCell>
                <TableCell>{row.depletionDays} days</TableCell>
                <TableCell>
                  <Badge color={row.risk === "Critical" ? "red" : "yellow"}>
                    {row.risk}
                  </Badge>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        {rows.length === 0 ? (
          <Text className="px-6 py-8">No shortages match these filters.</Text>
        ) : null}
      </Card>
    </div>
  );
}
