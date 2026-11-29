import { StatusDot } from "./status-dot.tsx";

export function Tones() {
  return (
    <div style={{ display: "flex", gap: "1.5rem", flexWrap: "wrap" }}>
      <StatusDot tone="success" label="Operational" />
      <StatusDot tone="warning" label="Degraded" />
      <StatusDot tone="danger" label="Outage" />
      <StatusDot tone="info" label="Maintenance" />
      <StatusDot tone="neutral" label="Unknown" />
    </div>
  );
}

export function Pulsing() {
  return <StatusDot tone="success" pulse label="Live: 1,204 viewers" />;
}

export function HiddenLabel() {
  return (
    <p style={{ display: "flex", gap: "0.5rem", alignItems: "center", margin: 0 }}>
      <StatusDot tone="success" showLabel={false} label="Online" />
      Ada Lovelace
    </p>
  );
}
