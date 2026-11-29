import { BarChart } from "./bar-chart.tsx";

const QUARTERLY = [
  { quarter: "Q1", north: 412, south: 286, west: 341 },
  { quarter: "Q2", north: 448, south: 301, west: 372 },
  { quarter: "Q3", north: 497, south: 334, west: 389 },
  { quarter: "Q4", north: 531, south: 352, west: 428 },
];

const REGIONS = [
  { key: "north", label: "North" },
  { key: "south", label: "South" },
  { key: "west", label: "West" },
];

const thousands = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

export function GroupedByRegion() {
  return (
    <BarChart
      title="Revenue by region"
      description="Thousands of US dollars per quarter"
      summary="Every region grew each quarter; North leads at $531k in Q4."
      data={QUARTERLY}
      categoryKey="quarter"
      series={REGIONS}
      categoryLabel="Quarter"
      valueFormatter={(value) => `${thousands.format(value)}k`}
      width={560}
    />
  );
}

export function Stacked() {
  return (
    <BarChart
      title="Total revenue by quarter"
      summary="Total revenue rose from $1,039k in Q1 to $1,311k in Q4."
      data={QUARTERLY}
      categoryKey="quarter"
      series={REGIONS}
      categoryLabel="Quarter"
      valueFormatter={(value) => `${thousands.format(value)}k`}
      stacked
      width={560}
    />
  );
}

const TICKETS = [
  { team: "Billing and invoicing", open: 38 },
  { team: "Authentication", open: 27 },
  { team: "Integrations", open: 19 },
  { team: "Reporting", open: 12 },
];

export function HorizontalRanked() {
  return (
    <BarChart
      title="Open support tickets by team"
      summary="Billing and invoicing has the most open tickets, 38, followed by Authentication."
      data={TICKETS}
      categoryKey="team"
      series={[{ key: "open", label: "Open tickets" }]}
      categoryLabel="Team"
      orientation="horizontal"
      radius="md"
      width={560}
    />
  );
}
