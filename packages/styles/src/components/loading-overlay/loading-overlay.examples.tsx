import { useState } from "react";
import { Button } from "../button/button.tsx";
import { LoadingOverlay } from "./loading-overlay.tsx";

function Summary() {
  return (
    <div style={{ padding: "1rem", border: "1px solid var(--jp-color-border)" }}>
      <h3 style={{ margin: 0 }}>Monthly revenue</h3>
      <p style={{ margin: "0.5rem 0 1rem" }}>$48,200, up 4% on last month.</p>
      <Button size="sm" variant="outline" tone="neutral">
        Export CSV
      </Button>
    </div>
  );
}

export function Loading() {
  return (
    <LoadingOverlay loading message="Refreshing figures" style={{ maxWidth: "24rem" }}>
      <Summary />
    </LoadingOverlay>
  );
}

export function Toggled() {
  const [loading, setLoading] = useState(false);
  return (
    <div style={{ display: "grid", gap: "1rem", maxWidth: "24rem" }}>
      <Button onClick={() => setLoading((current) => !current)}>
        {loading ? "Stop loading" : "Start loading"}
      </Button>
      <LoadingOverlay loading={loading} label="Refreshing figures">
        <Summary />
      </LoadingOverlay>
    </div>
  );
}

export function Idle() {
  return (
    <LoadingOverlay style={{ maxWidth: "24rem" }}>
      <Summary />
    </LoadingOverlay>
  );
}
