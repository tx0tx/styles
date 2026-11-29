import { useState } from "react";
import {
  ChartContainer,
  ChartDataTable,
  ChartLegend,
  ChartTooltipContent,
} from "./chart-container.tsx";

const SERIES = [
  { key: "starter", label: "Starter", colorIndex: 1, color: "var(--jp-chart-1)" },
  { key: "team", label: "Team", colorIndex: 2, color: "var(--jp-chart-2)" },
  { key: "enterprise", label: "Enterprise", colorIndex: 3, color: "var(--jp-chart-3)" },
];

const TABLE = {
  columns: ["Quarter", "Starter", "Team", "Enterprise"],
  rows: [
    ["Q1", "120", "84", "31"],
    ["Q2", "138", "97", "40"],
  ],
};

export function Framed() {
  return (
    <ChartContainer
      title="Subscriptions by plan"
      description="Active subscriptions at quarter end"
      summary="Team and Enterprise grew faster than Starter in Q2."
      width={360}
      height={80}
      series={SERIES}
      table={TABLE}
    >
      <svg width="100%" height="100%" role="presentation">
        <rect x="0" y="40" width="120" height="40" style={{ fill: "var(--jp-chart-1)" }} />
      </svg>
    </ChartContainer>
  );
}

export function LegendToggle() {
  const [hidden, setHidden] = useState<ReadonlySet<string>>(new Set(["enterprise"]));
  return (
    <ChartLegend
      label="Plans"
      items={SERIES}
      hiddenSeries={hidden}
      onToggle={(key) =>
        setHidden((previous) => {
          const next = new Set(previous);
          if (!next.delete(key)) next.add(key);
          return next;
        })
      }
    />
  );
}

export function Tooltip() {
  return (
    <ChartTooltipContent
      active
      label="Q2"
      payload={[
        { dataKey: "starter", value: 138 },
        { dataKey: "team", value: 97 },
      ]}
      series={SERIES}
      formatValue={(value) => value.toLocaleString("en-US")}
    />
  );
}

export function DataTable() {
  return <ChartDataTable caption="Subscriptions by plan" {...TABLE} />;
}
