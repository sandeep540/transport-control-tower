import { useEffect, useState } from "react";
import {
  Badge,
  Button,
  Card,
  Flex,
  Metric,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
  Text,
  Title,
} from "@tremor/react";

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

const riskColor = {
  Critical: "red",
  Medium: "yellow",
  Low: "emerald",
};

function percent(value) {
  if (value == null) return "—";
  const rounded = Math.round(value * 10) / 10;
  const text = Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
  return `${text}%`;
}

function days(value) {
  if (value == null) return "—";
  const rounded = Math.round(value * 10) / 10;
  const text = Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
  return `${text} days`;
}

function externalClass(value) {
  if (value === "Severe weather") return "text-rose-600";
  if (value === "Normal") return "text-slate-500";
  return "text-amber-700";
}

export default function SupplierRisk() {
  const [payload, setPayload] = useState(null);
  const [selectedKey, setSelectedKey] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      setError("");
      try {
        const response = await fetch("/api/supplier-risk");
        if (!response.ok) throw new Error("supplier risk unavailable");
        const data = await response.json();
        if (!cancelled) setPayload(data);
      } catch {
        if (!cancelled) {
          setPayload(null);
          setError("Supplier risk data is unavailable.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const suppliers = payload?.suppliers ?? [];

  useEffect(() => {
    if (!suppliers.length) {
      setSelectedKey(null);
      return;
    }
    setSelectedKey((current) => {
      if (current != null && suppliers.some((row) => row.supplier_key === current)) {
        return current;
      }
      const critical = suppliers.find((row) => row.risk_label === "Critical");
      return (critical ?? suppliers[0]).supplier_key;
    });
  }, [suppliers]);

  const selected = suppliers.find((row) => row.supplier_key === selectedKey) ?? null;
  const summary = payload?.summary;

  return (
    <div className="space-y-6">
      <Flex justifyContent="between" alignItems="start" className="gap-4">
        <div>
          <Title>Supplier Risk Intelligence</Title>
          <Text className="mt-1">
            Evaluate supplier reliability, historical performance and external risk
            indicators.
          </Text>
        </div>
        <Button
          variant="secondary"
          icon={RefreshIcon}
          type="button"
          onClick={() => setReloadKey((key) => key + 1)}
        >
          Refresh Scores
        </Button>
      </Flex>

      {loading ? <Text>Loading supplier risk…</Text> : null}
      {error ? <Text>{error}</Text> : null}

      {!loading && !error && summary ? (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Card>
              <Text>Suppliers Monitored</Text>
              <Metric className="mt-2">{summary.suppliers_monitored}</Metric>
            </Card>
            <Card>
              <Text>High-Risk Suppliers</Text>
              <Metric className="mt-2 text-rose-600">{summary.high_risk_suppliers}</Metric>
            </Card>
            <Card>
              <Text>Average Reliability</Text>
              <Metric className="mt-2">{percent(summary.average_reliability_pct)}</Metric>
            </Card>
            <Card>
              <Text>Supplier Alerts</Text>
              <Metric className="mt-2 text-amber-600">{summary.supplier_alerts}</Metric>
            </Card>
          </div>

          <Card className="p-0">
            <Title className="px-6 pt-6">Supplier Risk Register</Title>
            <Table className="mt-4">
              <TableHead>
                <TableRow>
                  <TableHeaderCell>Supplier</TableHeaderCell>
                  <TableHeaderCell>Location</TableHeaderCell>
                  <TableHeaderCell>Reliability</TableHeaderCell>
                  <TableHeaderCell>On-time Delivery</TableHeaderCell>
                  <TableHeaderCell>Delay Probability</TableHeaderCell>
                  <TableHeaderCell>External Risk</TableHeaderCell>
                  <TableHeaderCell>Risk Level</TableHeaderCell>
                  <TableHeaderCell> </TableHeaderCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {suppliers.map((row) => {
                  const isSelected = row.supplier_key === selectedKey;
                  const cellClass = isSelected ? "bg-sky-100" : undefined;
                  return (
                    <TableRow
                      key={row.supplier_key}
                      aria-selected={isSelected}
                      className={isSelected ? "bg-sky-100" : undefined}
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
                      <TableCell className={cellClass}>
                        {row.city}, {row.country}
                      </TableCell>
                      <TableCell className={cellClass}>{percent(row.reliability_pct)}</TableCell>
                      <TableCell className={cellClass}>{percent(row.on_time_pct)}</TableCell>
                      <TableCell className={cellClass}>
                        {percent(row.delay_probability_pct)}
                      </TableCell>
                      <TableCell className={cellClass}>
                        <span className={externalClass(row.external_risk)}>
                          {row.external_risk}
                        </span>
                      </TableCell>
                      <TableCell className={cellClass}>
                        <Badge color={riskColor[row.risk_label] ?? "gray"}>
                          {row.risk_label}
                        </Badge>
                      </TableCell>
                      <TableCell className={cellClass}>
                        <Button
                          type="button"
                          size="xs"
                          variant={isSelected ? "primary" : "secondary"}
                          onClick={() => setSelectedKey(row.supplier_key)}
                        >
                          Details
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
            {suppliers.length === 0 ? (
              <Text className="px-6 py-8">No suppliers are monitored.</Text>
            ) : null}
          </Card>

          {selected ? (
            <Card>
              <Title>
                {selected.supplier_name} – Risk Factors
              </Title>
              <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-3">
                <div>
                  <Text>Historical Delay Rate</Text>
                  <Metric className="mt-2 text-rose-600">
                    {percent(selected.delay_rate_pct)}
                  </Metric>
                </div>
                <div>
                  <Text>Average Lead Time</Text>
                  <Metric className="mt-2">{days(selected.avg_lead_time_days)}</Metric>
                </div>
                <div>
                  <Text>External Event</Text>
                  <Metric className={`mt-2 ${externalClass(selected.external_risk)}`}>
                    {selected.external_risk}
                  </Metric>
                </div>
              </div>
              <Text className="mt-6">{selected.risk_detail}</Text>
            </Card>
          ) : null}
        </>
      ) : null}
    </div>
  );
}
