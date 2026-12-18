import { useEffect, useState } from "react";
import {
  Badge,
  Button,
  Card,
  Flex,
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

const DEFAULT_SUPPLIER_KEY = "1";
const DEFAULT_FACILITY_KEY = "1";
const PAGE_SIZE = 10;

const riskColor = {
  high: "red",
  medium: "yellow",
  low: "emerald",
};

const riskLabel = {
  high: "High",
  medium: "Medium",
  low: "Low",
};

const moneyFormat = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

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

function titleCase(value) {
  if (!value) return "—";
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function money(value) {
  if (value == null) return "—";
  const formatted = moneyFormat.format(value);
  return formatted.endsWith(".00") ? formatted.slice(0, -3) : formatted;
}

function pickKey(options, keyName, preferred) {
  if (options.some((item) => String(item[keyName]) === preferred)) return preferred;
  return options.length ? String(options[0][keyName]) : "";
}

export default function RouteOptimization() {
  const [suppliers, setSuppliers] = useState([]);
  const [facilities, setFacilities] = useState([]);
  const [origin, setOrigin] = useState(DEFAULT_SUPPLIER_KEY);
  const [destination, setDestination] = useState(DEFAULT_FACILITY_KEY);
  const [risk, setRisk] = useState("all");
  const [applied, setApplied] = useState(null);
  const [page, setPage] = useState(0);
  const [reloadKey, setReloadKey] = useState(0);
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const response = await fetch("/api/route-optimization-filters");
        if (!response.ok) throw new Error("filters unavailable");
        const data = await response.json();
        if (cancelled) return;
        const nextOrigin = pickKey(data.suppliers, "supplier_key", DEFAULT_SUPPLIER_KEY);
        const nextDestination = pickKey(
          data.facilities,
          "facility_key",
          DEFAULT_FACILITY_KEY,
        );
        setSuppliers(data.suppliers);
        setFacilities(data.facilities);
        setOrigin(nextOrigin);
        setDestination(nextDestination);
        setApplied({ origin: nextOrigin, destination: nextDestination, risk: "all" });
      } catch {
        if (!cancelled) {
          setLoading(false);
          setError("Route Optimization data is unavailable.");
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!applied) return undefined;
    let cancelled = false;
    (async () => {
      setLoading(true);
      setError("");
      const params = new URLSearchParams();
      if (applied.origin) params.set("supplier_key", applied.origin);
      if (applied.destination) params.set("facility_key", applied.destination);
      if (applied.risk && applied.risk !== "all") params.set("risk_level", applied.risk);
      try {
        const response = await fetch(`/api/route-optimization?${params}`);
        if (!response.ok) throw new Error("routes unavailable");
        const data = await response.json();
        if (!cancelled) setRows(data);
      } catch {
        if (!cancelled) {
          setRows([]);
          setError("Route Optimization data is unavailable.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [applied, reloadKey]);

  function applyFilters() {
    setPage(0);
    setApplied({ origin, destination, risk });
  }

  function refresh() {
    setPage(0);
    setReloadKey((key) => key + 1);
  }

  const pageCount = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount - 1);
  const pageStart = currentPage * PAGE_SIZE;
  const pageRows = rows.slice(pageStart, pageStart + PAGE_SIZE);
  const rangeStart = rows.length === 0 ? 0 : pageStart + 1;
  const rangeEnd = Math.min(pageStart + PAGE_SIZE, rows.length);

  return (
    <div className="space-y-6">
      <Flex justifyContent="between" alignItems="start" className="gap-4">
        <div>
          <Title>Route Optimization</Title>
          <Text className="mt-1">
            Compare feasible transportation routes by delivery time, cost and disruption
            exposure.
          </Text>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <Button variant="secondary" icon={RefreshIcon} type="button" onClick={refresh}>
            Refresh
          </Button>
          <Button type="button" disabled>
            Optimize Routes
          </Button>
        </div>
      </Flex>

      <div className="flex flex-wrap items-center gap-2">
        <Select
          value={origin}
          onValueChange={setOrigin}
          className="w-64"
          enableClear={false}
          disabled={!suppliers.length}
        >
          {suppliers.map((item) => (
            <SelectItem key={item.supplier_key} value={String(item.supplier_key)}>
              {`Origin: ${item.label}`}
            </SelectItem>
          ))}
        </Select>
        <Select
          value={destination}
          onValueChange={setDestination}
          className="w-56"
          enableClear={false}
          disabled={!facilities.length}
        >
          {facilities.map((item) => (
            <SelectItem key={item.facility_key} value={String(item.facility_key)}>
              {`Destination: ${item.facility_name}`}
            </SelectItem>
          ))}
        </Select>
        <Select
          value="deadline"
          onValueChange={() => {}}
          className="w-56"
          enableClear={false}
          disabled
        >
          <SelectItem value="deadline">Priority: Delivery deadline</SelectItem>
        </Select>
        <Select
          value={risk}
          onValueChange={setRisk}
          className="w-56"
          enableClear={false}
        >
          <SelectItem value="all">Disruption Risk: All</SelectItem>
          <SelectItem value="high">Disruption Risk: High</SelectItem>
          <SelectItem value="medium">Disruption Risk: Medium</SelectItem>
          <SelectItem value="low">Disruption Risk: Low</SelectItem>
        </Select>
        <Button type="button" onClick={applyFilters} disabled={!suppliers.length}>
          Apply
        </Button>
      </div>

      {loading ? <Text>Loading routes…</Text> : null}
      {error ? <Text>{error}</Text> : null}

      {!loading && !error ? (
        <Card className="p-0">
          <Title className="px-6 pt-6">Route Comparison</Title>
          <Table className="mt-4">
            <TableHead>
              <TableRow>
                <TableHeaderCell>Shipment</TableHeaderCell>
                <TableHeaderCell>Origin</TableHeaderCell>
                <TableHeaderCell>Destination</TableHeaderCell>
                <TableHeaderCell>Option</TableHeaderCell>
                <TableHeaderCell>Mode</TableHeaderCell>
                <TableHeaderCell>Carrier</TableHeaderCell>
                <TableHeaderCell>Estimated Time</TableHeaderCell>
                <TableHeaderCell>Extra Cost</TableHeaderCell>
                <TableHeaderCell>Disruption Risk</TableHeaderCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {pageRows.map((row) => (
                <TableRow key={`${row.shipment_key}-${row.option_rank}`}>
                  <TableCell>{row.shipment_code}</TableCell>
                  <TableCell>{`${row.supplier_name} – ${row.supplier_city}`}</TableCell>
                  <TableCell>{row.facility_name}</TableCell>
                  <TableCell>
                    <div className="font-medium text-slate-900">{row.option_name}</div>
                    <div className="text-sm text-slate-500">{row.option_detail}</div>
                  </TableCell>
                  <TableCell>{titleCase(row.mode)}</TableCell>
                  <TableCell>{row.carrier}</TableCell>
                  <TableCell>{`${row.transit_days} days`}</TableCell>
                  <TableCell>{money(row.extra_cost_usd)}</TableCell>
                  <TableCell>
                    <Badge color={riskColor[row.risk_level] ?? "gray"}>
                      {riskLabel[row.risk_level] ?? row.risk_level}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          {rows.length === 0 ? (
            <Text className="px-6 py-8">No route options match these filters.</Text>
          ) : null}
          <Flex justifyContent="between" alignItems="center" className="px-6 py-4">
            <Text>
              Showing {rangeStart}–{rangeEnd} of {rows.length}
            </Text>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                size="xs"
                variant="secondary"
                disabled={currentPage === 0}
                onClick={() => setPage(currentPage - 1)}
              >
                Previous
              </Button>
              <Text>
                Page {rows.length === 0 ? 0 : currentPage + 1} of {rows.length === 0 ? 0 : pageCount}
              </Text>
              <Button
                type="button"
                size="xs"
                variant="secondary"
                disabled={currentPage >= pageCount - 1 || rows.length === 0}
                onClick={() => setPage(currentPage + 1)}
              >
                Next
              </Button>
            </div>
          </Flex>
          <Text className="px-6 pb-4 text-slate-500">
            Route options are illustrative. Production optimization must validate carrier
            capacity, route constraints, cut-off times, costs and service commitments.
          </Text>
        </Card>
      ) : null}
    </div>
  );
}
