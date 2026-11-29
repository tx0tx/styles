import { Treemap } from "./treemap.tsx";

const SPEND = [
  {
    name: "Compute",
    children: [
      { name: "Kubernetes nodes", value: 48200 },
      { name: "Batch jobs", value: 12600 },
      { name: "Serverless", value: 6400 },
    ],
  },
  {
    name: "Storage",
    children: [
      { name: "Object storage", value: 21800 },
      { name: "Block volumes", value: 9300 },
      { name: "Backups", value: 4100 },
    ],
  },
  {
    name: "Network",
    children: [
      { name: "Egress", value: 15700 },
      { name: "Load balancers", value: 5200 },
    ],
  },
  {
    name: "Data",
    children: [
      { name: "Managed Postgres", value: 18900 },
      { name: "Cache", value: 3800 },
    ],
  },
];

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

export function CloudSpend() {
  return (
    <Treemap
      title="Cloud spend by service"
      description="US dollars, March 2025"
      summary="Compute is the largest cost group at $67,200 of $146,000, led by Kubernetes nodes."
      data={SPEND}
      valueFormatter={(value) => currency.format(value)}
      width={560}
    />
  );
}

export function FlatItems() {
  return (
    <Treemap
      title="Repository size"
      summary="The web app is the largest repository at 420 MB."
      data={[
        { name: "web-app", value: 420 },
        { name: "mobile-app", value: 310 },
        { name: "api", value: 240 },
        { name: "design-system", value: 95 },
        { name: "docs", value: 60 },
      ]}
      valueFormatter={(value) => `${value} MB`}
      width={480}
      height={240}
    />
  );
}

export function WithoutLegend() {
  return (
    <Treemap
      title="Spend by group"
      summary="Compute and Storage make up most of the spend."
      data={[
        { name: "Compute", value: 67200 },
        { name: "Storage", value: 35200 },
        { name: "Network", value: 20900 },
        { name: "Data", value: 22700 },
      ]}
      showLegend={false}
      width={420}
      height={220}
    />
  );
}
