import { Spinner } from "./spinner.tsx";

export function Sizes() {
  return (
    <div style={{ display: "flex", gap: "1.5rem", alignItems: "center" }}>
      <Spinner size="sm" label="Loading small" />
      <Spinner size="md" label="Loading medium" />
      <Spinner size="lg" label="Loading large" />
    </div>
  );
}

export function Tones() {
  return (
    <div style={{ display: "flex", gap: "1.5rem", alignItems: "center" }}>
      <Spinner tone="accent" label="Loading accent" />
      <Spinner tone="neutral" label="Loading neutral" />
      <span style={{ color: "var(--jp-color-danger)" }}>
        <Spinner tone="current" label="Loading inherited" />
      </span>
    </div>
  );
}

export function WithText() {
  return (
    <p style={{ display: "flex", gap: "0.5rem", alignItems: "center", margin: 0 }}>
      <Spinner size="sm" label="Loading" />
      <span>Fetching your invoices</span>
    </p>
  );
}

export function TranslatedLabel() {
  return <Spinner label="Wird geladen" />;
}
