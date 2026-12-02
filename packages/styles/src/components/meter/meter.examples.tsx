import { Meter } from "./meter.tsx";

const row = { display: "flex", alignItems: "center", gap: "0.75rem" } as const;
const frame = { display: "grid", gap: "0.75rem" } as const;

export function Linear() {
  return (
    <div style={row}>
      <Meter label="Storage used" value={0.65} />
      <span>65% of quota</span>
    </div>
  );
}

export function LogScale() {
  const buys = [
    { who: "Chief Executive Officer", amount: 2_400_000 },
    { who: "Director", amount: 85_000 },
    { who: "10% owner", amount: 1_200 },
  ];
  return (
    <div style={frame}>
      {buys.map((buy) => (
        <div key={buy.who} style={row}>
          <Meter
            label={`${buy.who} purchase`}
            valueText={`$${buy.amount.toLocaleString("en-US")}`}
            value={buy.amount}
            min={1_000}
            max={10_000_000}
            scale="log"
            tone="positive"
          />
          <span>
            {buy.who}: ${buy.amount.toLocaleString("en-US")}
          </span>
        </div>
      ))}
    </div>
  );
}

export function Tones() {
  return (
    <div style={frame}>
      <Meter label="Neutral" value={0.5} tone="neutral" />
      <Meter label="Positive" value={0.5} tone="positive" />
      <Meter label="Negative" value={0.5} tone="negative" />
      <Meter label="Warning" value={0.5} tone="warning" />
    </div>
  );
}

export function Sizes() {
  return (
    <div style={frame}>
      <Meter label="Small" value={0.4} size="sm" />
      <Meter label="Medium" value={0.4} size="md" />
    </div>
  );
}
