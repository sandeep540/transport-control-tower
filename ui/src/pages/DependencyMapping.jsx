import { useEffect, useRef, useState } from "react";
import {
  Badge,
  BarChart,
  Button,
  Card,
  Flex,
  Metric,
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

const PAGE_SIZE = 10;

const moneyFormat = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

const riskColor = {
  Critical: "red",
  Medium: "yellow",
  Low: "emerald",
};

const delayBadge = {
  delayed: { label: "Delayed", color: "red" },
  at_risk: { label: "At risk", color: "yellow" },
  on_track: { label: "On track", color: "emerald" },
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

function days(value) {
  if (value == null) return "—";
  const rounded = Math.round(value * 10) / 10;
  const text = Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
  return `${text} days`;
}

function money(value) {
  if (value == null) return "—";
  return moneyFormat.format(value);
}

function externalClass(value) {
  if (value === "Severe weather") return "text-rose-600";
  if (value === "Normal") return "text-slate-500";
  return "text-amber-700";
}

function gapText(row) {
  if (row.coverage_days == null) return "—";
  const word = row.coverage_days < row.delay_days ? "Short" : "Covered";
  return `${word} · ${days(row.gap_days)}`;
}

function uniqueOptions(lines, key, label) {
  const options = new Map();
  lines.forEach((row) => options.set(String(row[key]), row[label]));
  return [...options.entries()].sort((left, right) => left[1].localeCompare(right[1]));
}

const qtyFormat = new Intl.NumberFormat("en-US");

function titleCase(value) {
  return value.replaceAll("_", " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function ImpactPopup({ row, anchor, onKeep, onLeave }) {
  const width = 280;
  const estimatedHeight = 132;
  const left = Math.min(Math.max(16, anchor.left), window.innerWidth - width - 16);
  const below = anchor.bottom + 8;
  const placeAbove = below + estimatedHeight > window.innerHeight && anchor.top > estimatedHeight;
  const top = placeAbove ? anchor.top - estimatedHeight - 8 : below;

  return (
    <div
      role="tooltip"
      className="fixed z-50 w-72 rounded-lg border border-slate-200 bg-white p-4 shadow-lg"
      style={{ left, top }}
      onMouseEnter={onKeep}
      onMouseLeave={onLeave}
    >
      <Text className={`font-medium ${externalClass(row.external_event)}`}>{row.external_event}</Text>
      <div className="mt-3 grid grid-cols-2 gap-3">
        <div>
          <Text>Purchase order</Text>
          <Text className="mt-1 font-medium text-tremor-content-strong">{row.po_code}</Text>
        </div>
        <div>
          <Text>Quantity</Text>
          <Text className="mt-1 font-medium text-tremor-content-strong">
            {qtyFormat.format(row.qty)} units
          </Text>
        </div>
        <div className="col-span-2">
          <Text>Lane</Text>
          <Text className="mt-1 font-medium text-tremor-content-strong">
            {titleCase(row.lane_mode)} · {row.carrier}
          </Text>
        </div>
        <div className="col-span-2">
          <Text>Booked status</Text>
          <Text className="mt-1 font-medium text-tremor-content-strong">
            {titleCase(row.shipment_status)}
          </Text>
        </div>
      </div>
    </div>
  );
}

function coverageChart(lines, supplierKey) {
  const rows = lines.filter((row) => row.supplier_key === supplierKey);
  const counts = {};
  rows.forEach((row) => {
    const base = `${row.sku_name} · ${row.facility_name}`;
    counts[base] = (counts[base] ?? 0) + 1;
  });
  return rows.map((row) => {
    const base = `${row.sku_name} · ${row.facility_name}`;
    const label = counts[base] > 1 ? `${base} · ${row.shipment_code}` : base;
    return {
      label,
      "Coverage days": row.coverage_days ?? 0,
      "Delay days": row.delay_days,
    };
  });
}

export default function DependencyMapping() {
  const [payload, setPayload] = useState(null);
  const [selectedKey, setSelectedKey] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [supplierFilter, setSupplierFilter] = useState("all");
  const [warehouseFilter, setWarehouseFilter] = useState("all");
  const [delayFilter, setDelayFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [hover, setHover] = useState(null);
  const hideTimer = useRef(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      setError("");
      try {
        const response = await fetch("/api/dependency-mapping");
        if (!response.ok) throw new Error("dependency mapping unavailable");
        const data = await response.json();
        if (!cancelled) setPayload(data);
      } catch {
        if (!cancelled) {
          setPayload(null);
          setError("Dependency Mapping data is unavailable.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const lines = payload?.lines ?? [];
  const suppliers = payload?.suppliers ?? [];
  const summary = payload?.summary;

  useEffect(() => {
    if (!lines.length) return;
    setSelectedKey((current) => {
      if (current != null && lines.some((row) => row.shipment_key === current)) {
        return current;
      }
      return lines[0].shipment_key;
    });
  }, [lines]);

  const selected = lines.find((row) => row.shipment_key === selectedKey) ?? null;
  const supplierOptions = uniqueOptions(lines, "supplier_key", "supplier_name");
  const warehouseOptions = uniqueOptions(lines, "facility_key", "facility_name");
  const filtered = lines.filter((row) => {
    if (supplierFilter !== "all" && String(row.supplier_key) !== supplierFilter) return false;
    if (warehouseFilter !== "all" && String(row.facility_key) !== warehouseFilter) return false;
    if (delayFilter !== "all" && row.delay_status !== delayFilter) return false;
    return true;
  });
  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  const pageStart = (currentPage - 1) * PAGE_SIZE;
  const pageRows = filtered.slice(pageStart, pageStart + PAGE_SIZE);
  const exposure = suppliers.map((row) => ({
    supplier_name: row.supplier_name,
    "Stockout risk": row.stockout_risk,
    Watch: row.watch,
    Healthy: row.healthy,
  }));
  const coverage = selected ? coverageChart(lines, selected.supplier_key) : [];

  useEffect(() => {
    if (!hover) return undefined;
    const hide = () => setHover(null);
    window.addEventListener("scroll", hide, true);
    return () => window.removeEventListener("scroll", hide, true);
  }, [hover]);

  function showHover(row, event) {
    window.clearTimeout(hideTimer.current);
    const rect = event.currentTarget.getBoundingClientRect();
    setHover({
      row,
      anchor: { left: rect.left, top: rect.top, bottom: rect.bottom },
    });
  }

  function scheduleHide() {
    window.clearTimeout(hideTimer.current);
    hideTimer.current = window.setTimeout(() => setHover(null), 120);
  }

  function keepHover() {
    window.clearTimeout(hideTimer.current);
  }

  function selectSupplier(value) {
    const name = value?.supplier_name;
    if (!name) return;
    const line = lines.find((row) => row.supplier_name === name);
    if (!line) return;
    setSelectedKey(line.shipment_key);
    setSupplierFilter(String(line.supplier_key));
    setPage(1);
  }

  return (
    <div className="space-y-6">
      <Flex justifyContent="between" alignItems="start" className="gap-4">
        <div>
          <Title>Dependency Mapping</Title>
          <Text className="mt-1">
            Late inbound lines against warehouse coverage.
          </Text>
        </div>
        <Button
          variant="secondary"
          icon={RefreshIcon}
          type="button"
          onClick={() => setReloadKey((key) => key + 1)}
        >
          Refresh
        </Button>
      </Flex>

      {loading ? <Text>Loading dependency mapping…</Text> : null}
      {error ? <Text>{error}</Text> : null}

      {!loading && !error && summary ? (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Card>
              <Text>Lines that miss</Text>
              <Metric className="mt-2 text-rose-600">
                {summary.short_lines} of {summary.open_lines}
              </Metric>
            </Card>
            <Card>
              <Text>Open value on those lines</Text>
              <Metric className="mt-2">{money(summary.exposure_usd)}</Metric>
            </Card>
            <Card>
              <Text>Warehouses affected</Text>
              <Metric className="mt-2">{summary.warehouses_affected}</Metric>
            </Card>
          </div>

          <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
            <Card>
              <Title>Exposure by supplier</Title>
              <Text className="mt-1">
                Open purchase value on delayed and at-risk lines.
              </Text>
              {exposure.length ? (
                <BarChart
                  className="mt-4 h-72"
                  data={exposure}
                  index="supplier_name"
                  categories={["Stockout risk", "Watch", "Healthy"]}
                  colors={["rose", "amber", "emerald"]}
                  stack
                  layout="vertical"
                  yAxisWidth={120}
                  valueFormatter={money}
                  onValueChange={selectSupplier}
                />
              ) : (
                <Text className="mt-6">No delayed or at-risk lines.</Text>
              )}
            </Card>
            <Card>
              <Title>Coverage versus delay</Title>
              <Text className="mt-1">
                {selected
                  ? `${selected.supplier_name}. A delay past coverage is a shortfall.`
                  : "Select a line to compare coverage with delay."}
              </Text>
              {coverage.length ? (
                <BarChart
                  className="mt-4"
                  style={{ height: Math.max(288, coverage.length * 36) }}
                  data={coverage}
                  index="label"
                  categories={["Coverage days", "Delay days"]}
                  colors={["emerald", "rose"]}
                  layout="vertical"
                  yAxisWidth={220}
                  valueFormatter={days}
                />
              ) : (
                <Text className="mt-6">No lines for this supplier.</Text>
              )}
            </Card>
          </div>

          <Card className="p-0">
            <div className="flex flex-wrap items-end justify-between gap-4 px-6 pt-6">
              <div>
                <Title>Open inbound lines</Title>
                <Text className="mt-1">Hover a row for the order and lane.</Text>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Select
                  value={supplierFilter}
                  onValueChange={(value) => {
                    setSupplierFilter(value);
                    setPage(1);
                  }}
                  className="w-44"
                  enableClear={false}
                >
                  <SelectItem value="all">All suppliers</SelectItem>
                  {supplierOptions.map(([key, name]) => (
                    <SelectItem key={key} value={key}>
                      {name}
                    </SelectItem>
                  ))}
                </Select>
                <Select
                  value={warehouseFilter}
                  onValueChange={(value) => {
                    setWarehouseFilter(value);
                    setPage(1);
                  }}
                  className="w-44"
                  enableClear={false}
                >
                  <SelectItem value="all">All warehouses</SelectItem>
                  {warehouseOptions.map(([key, name]) => (
                    <SelectItem key={key} value={key}>
                      {name}
                    </SelectItem>
                  ))}
                </Select>
                <Select
                  value={delayFilter}
                  onValueChange={(value) => {
                    setDelayFilter(value);
                    setPage(1);
                  }}
                  className="w-40"
                  enableClear={false}
                >
                  <SelectItem value="all">All delays</SelectItem>
                  <SelectItem value="delayed">Delayed</SelectItem>
                  <SelectItem value="at_risk">At risk</SelectItem>
                  <SelectItem value="on_track">On track</SelectItem>
                </Select>
              </div>
            </div>
            <Table className="mt-4">
              <TableHead>
                <TableRow>
                  <TableHeaderCell>Supplier</TableHeaderCell>
                  <TableHeaderCell>SKU</TableHeaderCell>
                  <TableHeaderCell>Shipment</TableHeaderCell>
                  <TableHeaderCell>Delay</TableHeaderCell>
                  <TableHeaderCell>Delay days</TableHeaderCell>
                  <TableHeaderCell>Warehouse</TableHeaderCell>
                  <TableHeaderCell>Coverage</TableHeaderCell>
                  <TableHeaderCell>Gap</TableHeaderCell>
                  <TableHeaderCell>Line value</TableHeaderCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {pageRows.map((row) => {
                  const isSelected = row.shipment_key === selectedKey;
                  const cellClass = isSelected ? "bg-sky-100" : undefined;
                  const badge = delayBadge[row.delay_status];
                  return (
                    <TableRow
                      key={row.shipment_key}
                      aria-selected={isSelected}
                      className={isSelected ? "bg-sky-100" : undefined}
                      onMouseEnter={(event) => showHover(row, event)}
                      onMouseLeave={scheduleHide}
                      onClick={() => setSelectedKey(row.shipment_key)}
                    >
                      <TableCell
                        className={
                          isSelected
                            ? "border-l-4 border-l-sky-600 bg-sky-100 font-semibold text-slate-900"
                            : "border-l-4 border-l-transparent"
                        }
                      >
                        {row.supplier_name}
                      </TableCell>
                      <TableCell className={cellClass}>{row.sku_name}</TableCell>
                      <TableCell className={cellClass}>{row.shipment_code}</TableCell>
                      <TableCell className={cellClass}>
                        <Badge color={badge?.color ?? "gray"}>{badge?.label ?? row.delay_status}</Badge>
                      </TableCell>
                      <TableCell className={cellClass}>{days(row.delay_days)}</TableCell>
                      <TableCell className={cellClass}>{row.facility_name}</TableCell>
                      <TableCell className={cellClass}>
                        <span className="mr-2">{days(row.coverage_days)}</span>
                        <Badge color={riskColor[row.inventory_risk] ?? "gray"}>
                          {row.inventory_risk}
                        </Badge>
                      </TableCell>
                      <TableCell className={cellClass}>{gapText(row)}</TableCell>
                      <TableCell className={cellClass}>{money(row.line_value_usd)}</TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
            {filtered.length === 0 ? (
              <Text className="px-6 py-8">No lines match these filters.</Text>
            ) : null}
            <Flex className="px-6 py-4" justifyContent="between" alignItems="center">
              <Text>
                {filtered.length === 0
                  ? "0 lines"
                  : `${pageStart + 1}–${Math.min(pageStart + PAGE_SIZE, filtered.length)} of ${filtered.length}`}
              </Text>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  size="xs"
                  variant="secondary"
                  disabled={currentPage <= 1}
                  onClick={() => setPage(currentPage - 1)}
                >
                  Previous
                </Button>
                <Text>
                  Page {currentPage} of {pageCount}
                </Text>
                <Button
                  type="button"
                  size="xs"
                  variant="secondary"
                  disabled={currentPage >= pageCount}
                  onClick={() => setPage(currentPage + 1)}
                >
                  Next
                </Button>
              </div>
            </Flex>
          </Card>
          {hover ? (
            <ImpactPopup
              row={hover.row}
              anchor={hover.anchor}
              onKeep={keepHover}
              onLeave={scheduleHide}
            />
          ) : null}
        </>
      ) : null}
    </div>
  );
}
