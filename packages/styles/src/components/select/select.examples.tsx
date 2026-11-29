import { useState } from "react";
import { Select } from "./select.tsx";

const field = { display: "grid", gap: "0.375rem", maxWidth: "16rem" } as const;
const label = { fontSize: "0.875rem", fontWeight: 500 } as const;

const plans = [
  { value: "free", label: "Free" },
  { value: "team", label: "Team" },
  { value: "enterprise", label: "Enterprise" },
];

export function Basic() {
  return (
    <div style={field}>
      <label htmlFor="select-plan" style={label}>
        Plan
      </label>
      <Select id="select-plan" items={plans} placeholder="Choose a plan" />
    </div>
  );
}

export function Controlled() {
  const [value, setValue] = useState<string | null>("team");
  return (
    <div style={field}>
      <Select aria-label="Plan" items={plans} value={value} onValueChange={setValue} />
      <span style={{ fontSize: "0.75rem", color: "var(--jp-color-fg-muted)" }}>
        Selected: {value ?? "none"}
      </span>
    </div>
  );
}

export function Grouped() {
  return (
    <div style={field}>
      <Select
        aria-label="Time zone"
        placeholder="Choose a time zone"
        items={[
          {
            label: "Americas",
            options: [
              { value: "pt", label: "Pacific Time" },
              { value: "et", label: "Eastern Time" },
            ],
          },
          {
            label: "Europe",
            options: [
              { value: "gmt", label: "Greenwich Mean Time" },
              { value: "cet", label: "Central European Time" },
            ],
          },
        ]}
      />
    </div>
  );
}

export function Sizes() {
  return (
    <div style={{ ...field, gap: "0.75rem" }}>
      <Select size="sm" aria-label="Small" items={plans} defaultValue="free" />
      <Select size="md" aria-label="Medium" items={plans} defaultValue="team" />
      <Select size="lg" aria-label="Large" items={plans} defaultValue="enterprise" />
    </div>
  );
}

export function DisabledOption() {
  return (
    <div style={field}>
      <Select
        aria-label="Region"
        defaultValue="us"
        items={[
          { value: "us", label: "United States" },
          { value: "eu", label: "European Union" },
          { value: "ap", label: "Asia Pacific (coming soon)", disabled: true },
        ]}
      />
    </div>
  );
}
