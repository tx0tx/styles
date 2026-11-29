import { Sparkline } from "./sparkline.tsx";

const SIGNUPS = [12, 15, 14, 19, 24, 22, 31, 36, 41, 48];
const LATENCY = [212, 198, 205, 190, 176, 181, 168, 160, 152, 149];

export function InlineWithValue() {
  return (
    <p style={{ display: "flex", alignItems: "center", gap: "0.75rem", margin: 0 }}>
      <span>Daily signups: 48</span>
      <Sparkline data={SIGNUPS} label="Daily signups" />
    </p>
  );
}

export function Variants() {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: "1.5rem" }}>
      <Sparkline data={LATENCY} label="p95 latency in milliseconds" color={2} />
      <Sparkline data={LATENCY} label="p95 latency in milliseconds" variant="area" color={2} />
      <Sparkline data={LATENCY} label="p95 latency in milliseconds" variant="bar" color={2} />
    </div>
  );
}

export function FlatSeries() {
  return <Sparkline data={[5, 5, 5, 5, 5, 5]} label="Open incidents" color={3} width={120} />;
}
