import { useState } from "react";
import { RangeSlider } from "./range-slider.tsx";

const frame = { maxWidth: "22rem" } as const;

export function Basic() {
  return (
    <div style={frame}>
      <RangeSlider label="Price range" showValue defaultValue={[20, 80]} />
    </div>
  );
}

export function MinimumDistance() {
  const [range, setRange] = useState<[number, number]>([10, 40]);

  return (
    <div style={frame}>
      <RangeSlider
        label="Delivery window (days)"
        showValue
        min={0}
        max={60}
        step={5}
        minDistance={10}
        value={range}
        onValueChange={setRange}
      />
    </div>
  );
}

export function CurrencyFormat() {
  return (
    <div style={frame}>
      <RangeSlider
        label="Budget"
        showValue
        min={0}
        max={5000}
        step={100}
        defaultValue={[500, 2500]}
        format={{ style: "currency", currency: "USD", maximumFractionDigits: 0 }}
        thumbLabels={["Lowest budget", "Highest budget"]}
      />
    </div>
  );
}

export function WithMarks() {
  return (
    <div style={frame}>
      <RangeSlider
        aria-label="Working hours"
        min={0}
        max={24}
        step={1}
        defaultValue={[9, 17]}
        marks={[
          { value: 0, label: "0h" },
          { value: 12, label: "12h" },
          { value: 24, label: "24h" },
        ]}
      />
    </div>
  );
}
