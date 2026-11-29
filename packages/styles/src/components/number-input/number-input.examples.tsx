import { useState } from "react";
import { NumberInput } from "./number-input.tsx";

const field = { display: "grid", gap: "0.375rem", maxWidth: "14rem" } as const;
const label = { fontSize: "0.875rem", fontWeight: 500 } as const;

export function Basic() {
  return (
    <div style={field}>
      <label htmlFor="number-input-seats" style={label}>
        Seats
      </label>
      <NumberInput id="number-input-seats" defaultValue={5} min={1} max={50} />
    </div>
  );
}

export function StepAndBounds() {
  const [value, setValue] = useState<number | null>(0.5);

  return (
    <div style={field}>
      <label htmlFor="number-input-ratio" style={label}>
        Sampling ratio
      </label>
      <NumberInput
        id="number-input-ratio"
        value={value}
        onValueChange={setValue}
        min={0}
        max={1}
        step={0.05}
        format={{ style: "percent" }}
      />
    </div>
  );
}

export function Currency() {
  return (
    <div style={field}>
      <label htmlFor="number-input-budget" style={label}>
        Monthly budget
      </label>
      <NumberInput
        id="number-input-budget"
        defaultValue={1200}
        min={0}
        step={100}
        format={{ style: "currency", currency: "USD", maximumFractionDigits: 0 }}
      />
    </div>
  );
}

export function Sizes() {
  return (
    <div style={{ ...field, gap: "0.75rem" }}>
      <NumberInput size="sm" aria-label="Small" defaultValue={1} />
      <NumberInput size="md" aria-label="Medium" defaultValue={2} />
      <NumberInput size="lg" aria-label="Large" defaultValue={3} />
    </div>
  );
}

export function WithoutSteppers() {
  return (
    <div style={field}>
      <NumberInput
        showSteppers={false}
        aria-label="Port"
        defaultValue={8080}
        min={1}
        max={65535}
        format={{ useGrouping: false }}
      />
    </div>
  );
}
