import { CandlestickChart } from "./candlestick-chart.tsx";

const ACME = [
  { time: "2025-03-03", open: 182.4, high: 185.9, low: 181.2, close: 184.7, volume: 5_420_000 },
  { time: "2025-03-04", open: 184.7, high: 186.3, low: 183.1, close: 183.6, volume: 4_980_000 },
  { time: "2025-03-05", open: 183.6, high: 184.8, low: 180.9, close: 181.5, volume: 6_310_000 },
  { time: "2025-03-06", open: 181.5, high: 183.2, low: 179.8, close: 182.9, volume: 5_760_000 },
  { time: "2025-03-07", open: 182.9, high: 187.4, low: 182.5, close: 186.8, volume: 7_240_000 },
  { time: "2025-03-10", open: 186.8, high: 189.1, low: 185.6, close: 188.4, volume: 6_880_000 },
  { time: "2025-03-11", open: 188.4, high: 190.2, low: 186.7, close: 187.1, volume: 5_530_000 },
  { time: "2025-03-12", open: 187.1, high: 188.0, low: 184.3, close: 185.2, volume: 5_910_000 },
  { time: "2025-03-13", open: 185.2, high: 187.6, low: 184.9, close: 187.3, volume: 4_870_000 },
  { time: "2025-03-14", open: 187.3, high: 191.8, low: 186.9, close: 191.2, volume: 8_120_000 },
];

const dollars = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

export function WithVolume() {
  return (
    <CandlestickChart
      title="ACME daily price"
      description="US dollars, 3 to 14 March 2025"
      summary="ACME rose from $184.70 to $191.20 over ten sessions, with the heaviest volume on the 14 March breakout."
      data={ACME}
      showVolume
      valueFormatter={(value) => dollars.format(value)}
      width={600}
    />
  );
}

export function PriceOnly() {
  return (
    <CandlestickChart
      title="ACME price action"
      summary="ACME closed higher in six of ten sessions and finished near its high."
      data={ACME}
      valueFormatter={(value) => dollars.format(value)}
      width={600}
      height={240}
    />
  );
}

export function ShortRange() {
  return (
    <CandlestickChart
      title="ACME, last five sessions"
      summary="ACME gained 3.5% across the last five sessions."
      data={ACME.slice(5)}
      showVolume
      valueFormatter={(value) => dollars.format(value)}
      width={420}
      height={240}
    />
  );
}
