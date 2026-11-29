import { ScatterChart } from "./scatter-chart.tsx";

const ENDPOINTS = [
  {
    key: "reads",
    label: "Read endpoints",
    points: [
      { x: 1200, y: 38 },
      { x: 950, y: 44 },
      { x: 780, y: 52 },
      { x: 640, y: 61 },
      { x: 410, y: 70 },
      { x: 260, y: 84 },
    ],
  },
  {
    key: "writes",
    label: "Write endpoints",
    points: [
      { x: 320, y: 96 },
      { x: 240, y: 118 },
      { x: 180, y: 140 },
      { x: 120, y: 171 },
      { x: 90, y: 205 },
    ],
  },
];

export function LatencyAgainstThroughput() {
  return (
    <ScatterChart
      title="Latency against throughput"
      description="One point per endpoint, median over 24 hours"
      summary="Latency rises as throughput falls: write endpoints are slower than reads at every volume."
      groups={ENDPOINTS}
      xLabel="Requests per second"
      yLabel="Median latency (ms)"
      width={560}
    />
  );
}

export function SizedByRevenue() {
  return (
    <ScatterChart
      title="Accounts by seats and usage"
      summary="Larger accounts use more of their seats; the three largest by revenue sit above 80% usage."
      groups={[
        {
          key: "accounts",
          label: "Accounts",
          points: [
            { x: 12, y: 41, size: 8200 },
            { x: 35, y: 58, size: 21400 },
            { x: 60, y: 73, size: 46800 },
            { x: 110, y: 82, size: 91000 },
            { x: 240, y: 88, size: 188000 },
            { x: 25, y: 33, size: 12500 },
          ],
        },
      ]}
      xLabel="Seats"
      yLabel="Seat usage (%)"
      sizeLabel="Annual revenue (USD)"
      width={560}
    />
  );
}

export function SingleGroup() {
  return (
    <ScatterChart
      title="Build time against test count"
      summary="Build time grows roughly linearly with the number of tests."
      groups={[
        {
          key: "builds",
          label: "Builds",
          points: [
            { x: 200, y: 4.1 },
            { x: 480, y: 6.3 },
            { x: 910, y: 9.8 },
            { x: 1500, y: 14.2 },
            { x: 2100, y: 19.5 },
          ],
        },
      ]}
      xLabel="Tests"
      yLabel="Minutes"
      height={220}
      width={420}
    />
  );
}
