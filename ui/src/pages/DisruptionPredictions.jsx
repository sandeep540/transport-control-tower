import { useEffect, useMemo, useState } from "react";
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

const PAGE_SIZE = 10;

const severityColor = {
  Critical: "red",
  Medium: "yellow",
  Low: "emerald",
};

const severityOptions = ["Critical", "Medium", "Low"];

const libraryLabel = {
  "scikit-learn": "scikit-learn",
  xgboost: "XGBoost",
  timeseries: "time series",
};

function percent(value) {
  if (value == null) return "—";
  const rounded = Math.round(value * 10) / 10;
  const text = Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
  return `${text}%`;
}

function formatDate(value) {
  if (!value) return "—";
  const [year, month, day] = value.split("-").map(Number);
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  }).format(new Date(year, month - 1, day));
}

function reservedLibraries(libraries) {
  const labels = (libraries ?? []).map((name) => libraryLabel[name] ?? name);
  if (labels.length === 0) return "";
  if (labels.length === 1) return labels[0];
  return `${labels.slice(0, -1).join(", ")}, and ${labels[labels.length - 1]}`;
}

export default function DisruptionPredictions() {
  const [payload, setPayload] = useState(null);
  const [selectedKey, setSelectedKey] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [predictionFilter, setPredictionFilter] = useState("all");
  const [severityFilter, setSeverityFilter] = useState("all");
  const [page, setPage] = useState(0);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      setError("");
      try {
        const response = await fetch("/api/disruption-predictions");
        if (!response.ok) throw new Error("predictions unavailable");
        const data = await response.json();
        if (!cancelled) setPayload(data);
      } catch {
        if (!cancelled) {
          setPayload(null);
          setError("Final Disruption Predictions data is unavailable.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const predictions = payload?.predictions ?? [];
  const predictionOptions = useMemo(
    () => [...new Set(predictions.map((row) => row.prediction))],
    [predictions],
  );
  const filtered = useMemo(
    () =>
      predictions.filter((row) => {
        if (predictionFilter !== "all" && row.prediction !== predictionFilter) return false;
        if (severityFilter !== "all" && row.severity !== severityFilter) return false;
        return true;
      }),
    [predictions, predictionFilter, severityFilter],
  );
  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount - 1);
  const pageStart = currentPage * PAGE_SIZE;
  const pageRows = filtered.slice(pageStart, pageStart + PAGE_SIZE);

  useEffect(() => {
    if (!filtered.length) {
      setSelectedKey(null);
      return;
    }
    setSelectedKey((current) => {
      if (current != null && filtered.some((row) => row.prediction_key === current)) {
        return current;
      }
      const critical = filtered.find((row) => row.severity === "Critical");
      return (critical ?? filtered[0]).prediction_key;
    });
  }, [filtered]);

  const selected = filtered.find((row) => row.prediction_key === selectedKey) ?? null;
  const reserved = reservedLibraries(payload?.future_libraries);
  const rangeStart = filtered.length === 0 ? 0 : pageStart + 1;
  const rangeEnd = Math.min(pageStart + PAGE_SIZE, filtered.length);

  function changePrediction(value) {
    setPredictionFilter(value);
    setPage(0);
  }

  function changeSeverity(value) {
    setSeverityFilter(value);
    setPage(0);
  }

  return (
    <div className="space-y-6">
      <Flex justifyContent="between" alignItems="start" className="gap-4">
        <div>
          <Title>Final Disruption Predictions</Title>
          <Text className="mt-1">
            View model-generated supplier, shipment, inventory and demand disruption
            forecasts.
          </Text>
        </div>
        <Button
          variant="secondary"
          type="button"
          onClick={() => setReloadKey((key) => key + 1)}
        >
          Run Prediction
        </Button>
      </Flex>

      {loading ? <Text>Loading predictions.</Text> : null}
      {error ? <Text>{error}</Text> : null}

      {!loading && !error && payload ? (
        <>
          <Card className="border-2 border-sky-600">
            <Flex justifyContent="between" alignItems="start" className="gap-4">
              <Title>Prediction Explanation</Title>
              {selected ? (
                <Badge color={severityColor[selected.severity] ?? "gray"}>
                  {selected.severity}
                </Badge>
              ) : null}
            </Flex>
            {selected ? (
              <>
                <p className="mt-3 text-base leading-relaxed text-slate-900">
                  {selected.explanation}
                </p>
                <p className="mt-3 text-base leading-relaxed text-slate-800">
                  {selected.detail}
                </p>
                <dl className="mt-4 grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-4">
                  {selected.factors.map((factor) => (
                    <div key={factor.label}>
                      <dt className="text-sm text-slate-500">{factor.label}</dt>
                      <dd className="text-base font-medium text-slate-900">{factor.value}</dd>
                    </div>
                  ))}
                </dl>
              </>
            ) : (
              <p className="mt-3 text-base text-slate-900">
                No prediction matches the current filters.
              </p>
            )}
            <Text className="mt-4">
              Scores come from placeholder models.
              {reserved ? ` ${reserved} models are reserved slots.` : ""}
            </Text>
          </Card>

          <Card className="p-0">
            <div className="flex flex-wrap items-end justify-between gap-3 px-6 pt-6">
              <Title>Active Predictions</Title>
              <div className="flex flex-wrap items-center gap-2">
                <Select
                  value={predictionFilter}
                  onValueChange={changePrediction}
                  className="w-48"
                  enableClear={false}
                >
                  <SelectItem value="all">All predictions</SelectItem>
                  {predictionOptions.map((name) => (
                    <SelectItem key={name} value={name}>
                      {name}
                    </SelectItem>
                  ))}
                </Select>
                <Select
                  value={severityFilter}
                  onValueChange={changeSeverity}
                  className="w-40"
                  enableClear={false}
                >
                  <SelectItem value="all">All severities</SelectItem>
                  {severityOptions.map((name) => (
                    <SelectItem key={name} value={name}>
                      {name}
                    </SelectItem>
                  ))}
                </Select>
              </div>
            </div>
            <Table className="mt-4">
              <TableHead>
                <TableRow>
                  <TableHeaderCell>Prediction</TableHeaderCell>
                  <TableHeaderCell>Entity</TableHeaderCell>
                  <TableHeaderCell>Probability</TableHeaderCell>
                  <TableHeaderCell>Expected Impact</TableHeaderCell>
                  <TableHeaderCell>Predicted Date</TableHeaderCell>
                  <TableHeaderCell>Model</TableHeaderCell>
                  <TableHeaderCell>Severity</TableHeaderCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {pageRows.map((row) => {
                  const isSelected = row.prediction_key === selectedKey;
                  const cellClass = isSelected ? "bg-sky-100" : undefined;
                  return (
                    <TableRow
                      key={row.prediction_key}
                      aria-selected={isSelected}
                      className={isSelected ? "cursor-pointer bg-sky-100" : "cursor-pointer"}
                      onClick={() => setSelectedKey(row.prediction_key)}
                    >
                      <TableCell
                        className={
                          isSelected
                            ? "border-l-4 border-l-sky-600 bg-sky-100 font-semibold text-slate-900"
                            : "border-l-4 border-l-transparent"
                        }
                      >
                        {row.prediction}
                      </TableCell>
                      <TableCell className={cellClass}>{row.entity}</TableCell>
                      <TableCell className={cellClass}>{percent(row.probability_pct)}</TableCell>
                      <TableCell className={cellClass}>{row.expected_impact}</TableCell>
                      <TableCell className={cellClass}>
                        {formatDate(row.predicted_date)}
                      </TableCell>
                      <TableCell className={cellClass}>{row.model}</TableCell>
                      <TableCell className={cellClass}>
                        <Badge color={severityColor[row.severity] ?? "gray"}>
                          {row.severity}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
            {filtered.length === 0 ? (
              <Text className="px-6 py-8">No predictions match these filters.</Text>
            ) : null}
            <Flex justifyContent="between" alignItems="center" className="px-6 py-4">
              <Text>
                Showing {rangeStart}–{rangeEnd} of {filtered.length}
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
                  Page {filtered.length === 0 ? 0 : currentPage + 1} of{" "}
                  {filtered.length === 0 ? 0 : pageCount}
                </Text>
                <Button
                  type="button"
                  size="xs"
                  variant="secondary"
                  disabled={currentPage >= pageCount - 1 || filtered.length === 0}
                  onClick={() => setPage(currentPage + 1)}
                >
                  Next
                </Button>
              </div>
            </Flex>
          </Card>
        </>
      ) : null}
    </div>
  );
}
