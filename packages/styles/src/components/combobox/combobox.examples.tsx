import { useState } from "react";
import { Combobox } from "./combobox.tsx";

const field = { display: "grid", gap: "0.375rem", maxWidth: "18rem" } as const;
const label = { fontSize: "0.875rem", fontWeight: 500 } as const;

const countries = [
  { value: "br", label: "Brazil" },
  { value: "ca", label: "Canada" },
  { value: "de", label: "Germany" },
  { value: "jp", label: "Japan" },
  { value: "nz", label: "New Zealand" },
  { value: "se", label: "Sweden" },
  { value: "us", label: "United States" },
];

export function Basic() {
  return (
    <div style={field}>
      <label id="combobox-country-label" htmlFor="combobox-country" style={label}>
        Country
      </label>
      <Combobox
        id="combobox-country"
        aria-labelledby="combobox-country-label"
        items={countries}
        placeholder="Search countries"
      />
    </div>
  );
}

export function Controlled() {
  const [value, setValue] = useState<string | null>("jp");
  return (
    <div style={field}>
      <Combobox aria-label="Country" items={countries} value={value} onValueChange={setValue} />
      <span style={{ fontSize: "0.75rem", color: "var(--jp-color-fg-muted)" }}>
        Selected: {value ?? "none"}
      </span>
    </div>
  );
}

export function Grouped() {
  return (
    <div style={field}>
      <Combobox
        aria-label="Time zone"
        placeholder="Search time zones"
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

export function EmptyAndDisabledOptions() {
  return (
    <div style={field}>
      <Combobox
        aria-label="Region"
        emptyText="No regions match your search"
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

export function Invalid() {
  return (
    <div style={field}>
      <label id="combobox-invalid-label" htmlFor="combobox-invalid" style={label}>
        Billing country
      </label>
      <Combobox
        id="combobox-invalid"
        aria-labelledby="combobox-invalid-label"
        items={countries}
        invalid
        aria-describedby="combobox-invalid-help"
      />
      <span
        id="combobox-invalid-help"
        style={{ fontSize: "0.75rem", color: "var(--jp-color-danger)" }}
      >
        Choose a country to continue.
      </span>
    </div>
  );
}
