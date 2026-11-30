import { useState } from "react";
import { MultiSelect } from "./multi-select.tsx";

const field = { display: "grid", gap: "0.375rem", maxWidth: "24rem" } as const;
const label = { fontSize: "0.875rem", fontWeight: 500 } as const;

const labels = [
  { value: "bug", label: "Bug" },
  { value: "design", label: "Design" },
  { value: "docs", label: "Documentation" },
  { value: "perf", label: "Performance" },
  { value: "security", label: "Security" },
  { value: "a11y", label: "Accessibility" },
];

export function Basic() {
  return (
    <div style={field}>
      <label id="multi-select-labels-label" htmlFor="multi-select-labels" style={label}>
        Labels
      </label>
      <MultiSelect
        id="multi-select-labels"
        aria-labelledby="multi-select-labels-label"
        items={labels}
        placeholder="Add labels"
      />
    </div>
  );
}

export function Controlled() {
  const [value, setValue] = useState<string[]>(["bug", "perf"]);
  return (
    <div style={field}>
      <MultiSelect aria-label="Labels" items={labels} value={value} onValueChange={setValue} />
      <span style={{ fontSize: "0.75rem", color: "var(--jp-color-fg-muted)" }}>
        Selected: {value.length > 0 ? value.join(", ") : "none"}
      </span>
    </div>
  );
}

export function CollapsedChips() {
  return (
    <div style={field}>
      <MultiSelect
        aria-label="Labels"
        items={labels}
        defaultValue={["bug", "design", "docs", "security", "a11y"]}
        maxVisibleChips={2}
      />
    </div>
  );
}

export function TranslatedRemoveLabel() {
  return (
    <div style={field}>
      <MultiSelect
        aria-label="Etiquetas"
        items={labels}
        defaultValue={["docs"]}
        emptyText="Sin resultados"
        removeLabel={(name) => `Quitar ${name}`}
      />
    </div>
  );
}

export function Grouped() {
  return (
    <div style={field}>
      <MultiSelect
        aria-label="Regions"
        placeholder="Choose regions"
        items={[
          {
            label: "Americas",
            options: [
              { value: "us-east", label: "US East" },
              { value: "us-west", label: "US West" },
            ],
          },
          {
            label: "Europe",
            options: [
              { value: "eu-west", label: "EU West" },
              { value: "eu-central", label: "EU Central" },
            ],
          },
        ]}
      />
    </div>
  );
}
