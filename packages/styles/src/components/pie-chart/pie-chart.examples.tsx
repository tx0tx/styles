import { PieChart } from "./pie-chart.tsx";

const TRAFFIC = [
  { name: "Organic search", value: 48200 },
  { name: "Direct", value: 31400 },
  { name: "Referral", value: 14800 },
  { name: "Social", value: 9600 },
];

export function TrafficSources() {
  return (
    <PieChart
      title="Visits by source"
      description="March 2025"
      summary="Organic search drives 47% of the 104,000 visits, followed by direct traffic at 30%."
      data={TRAFFIC}
      categoryLabel="Source"
      width={420}
    />
  );
}

export function DonutWithTotal() {
  return (
    <PieChart
      title="Visits by source, donut"
      summary="104,000 visits in total; organic search is the largest source."
      data={TRAFFIC}
      categoryLabel="Source"
      donut
      centerLabel="104k visits"
      width={420}
    />
  );
}

export function Allocation() {
  return (
    <PieChart
      title="Portfolio allocation"
      summary="Equities make up 62% of the portfolio, bonds 25%, cash 8% and commodities 5%."
      data={[
        { name: "Equities", value: 62 },
        { name: "Bonds", value: 25 },
        { name: "Cash", value: 8 },
        { name: "Commodities", value: 5 },
      ]}
      categoryLabel="Asset class"
      valueFormatter={(value) => `${value}%`}
      donut
      width={360}
      height={240}
    />
  );
}
