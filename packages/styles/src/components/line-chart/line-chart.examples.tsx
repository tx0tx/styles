import { LineChart } from "./line-chart.tsx";

const LATENCY = [
  { hour: "00:00", p50: 42, p95: 118, p99: 240 },
  { hour: "04:00", p50: 38, p95: 104, p99: 215 },
  { hour: "08:00", p50: 51, p95: 142, p99: 310 },
  { hour: "12:00", p50: 64, p95: 188, p99: 420 },
  { hour: "16:00", p50: 58, p95: 171, p99: 380 },
  { hour: "20:00", p50: 47, p95: 129, p99: 270 },
];

const LATENCY_SERIES = [
  { key: "p50", label: "p50" },
  { key: "p95", label: "p95" },
  { key: "p99", label: "p99" },
];

const msFormat = (value: number) => `${value} ms`;

export function LatencyPercentiles() {
  return (
    <LineChart
      title="API latency percentiles"
      description="Milliseconds, 5 March 2025, UTC"
      summary="Latency peaks at noon: p99 reaches 420 ms while p50 stays under 65 ms."
      data={LATENCY}
      xKey="hour"
      series={LATENCY_SERIES}
      categoryLabel="Hour"
      valueFormatter={msFormat}
      width={560}
    />
  );
}

export function WithReferenceLine() {
  return (
    <LineChart
      title="p95 latency against the SLO"
      summary="p95 latency exceeds the 150 ms objective between 08:00 and 16:00."
      data={LATENCY}
      xKey="hour"
      series={[{ key: "p95", label: "p95" }]}
      referenceLines={[{ value: 150, label: "SLO 150 ms" }]}
      categoryLabel="Hour"
      valueFormatter={msFormat}
      dots
      width={560}
    />
  );
}

const REVENUE = [
  { month: "2025-01", revenue: 182000, forecast: 176000 },
  { month: "2025-02", revenue: 191500, forecast: 184000 },
  { month: "2025-03", revenue: 204300, forecast: 192000 },
  { month: "2025-04", revenue: 198800, forecast: 200000 },
  { month: "2025-05", revenue: 221400, forecast: 208000 },
  { month: "2025-06", revenue: 236900, forecast: 216000 },
];

const monthFormat = new Intl.DateTimeFormat("en-US", { month: "short", timeZone: "UTC" });
const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

export function RevenueVersusForecast() {
  return (
    <LineChart
      title="Monthly revenue"
      description="Actual against forecast, first half of 2025"
      summary="Revenue beat forecast in five of six months and ended June at $236,900."
      data={REVENUE}
      xKey="month"
      series={[
        { key: "revenue", label: "Actual" },
        { key: "forecast", label: "Forecast" },
      ]}
      categoryLabel="Month"
      categoryFormatter={(value) => monthFormat.format(new Date(`${value}-01T00:00:00Z`))}
      valueFormatter={(value) => currency.format(value)}
      curve="linear"
      width={560}
    />
  );
}
