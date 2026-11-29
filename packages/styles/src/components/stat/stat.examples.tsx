import { Stat, StatDelta, StatHelp, StatLabel, StatValue } from "./stat.tsx";

const SPARK_POINTS = "0,22 12,18 24,20 36,12 48,14 60,6 72,8";

function Sparkline() {
  return (
    <svg width="72" height="28" viewBox="0 0 72 28" fill="none" aria-hidden="true">
      <polyline points={SPARK_POINTS} stroke="currentColor" strokeWidth="2" />
    </svg>
  );
}

export function Revenue() {
  return (
    <Stat style={{ maxWidth: "20rem" }}>
      <StatLabel>Monthly revenue</StatLabel>
      <StatValue>$48.2k</StatValue>
      <StatDelta direction="up">12.4%</StatDelta>
      <StatHelp>vs last month</StatHelp>
    </Stat>
  );
}

export function CostFalling() {
  return (
    <Stat style={{ maxWidth: "20rem" }}>
      <StatLabel>Cloud spend</StatLabel>
      <StatValue>$9,310</StatValue>
      <StatDelta direction="down" positiveIsGood={false}>
        8.1%
      </StatDelta>
      <StatHelp>vs last month</StatHelp>
    </Stat>
  );
}

export function Trends() {
  return (
    <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap" }}>
      <StatDelta direction="up">4.2%</StatDelta>
      <StatDelta direction="down">1.3%</StatDelta>
      <StatDelta direction="up" positiveIsGood={false}>
        18 ms
      </StatDelta>
      <StatDelta direction="neutral">0%</StatDelta>
    </div>
  );
}

export function WithSparkline() {
  return (
    <Stat style={{ maxWidth: "24rem" }} sparkline={<Sparkline />}>
      <StatLabel>Active users</StatLabel>
      <StatValue>12,480</StatValue>
      <StatDelta direction="up">6.7%</StatDelta>
    </Stat>
  );
}

export function TranslatedDelta() {
  return (
    <Stat style={{ maxWidth: "20rem" }}>
      <StatLabel>Umsatz</StatLabel>
      <StatValue>48,2 Tsd. €</StatValue>
      <StatDelta direction="up" labels={{ up: "Gestiegen um" }}>
        12,4 %
      </StatDelta>
    </Stat>
  );
}
