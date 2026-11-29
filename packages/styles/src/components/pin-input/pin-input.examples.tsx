import { useState } from "react";
import { PinInput } from "./pin-input.tsx";

const field = { display: "grid", gap: "0.375rem" } as const;
const label = { fontSize: "0.875rem", fontWeight: 500 } as const;
const help = { fontSize: "0.75rem", color: "var(--jp-color-fg-muted)" } as const;

export function Basic() {
  return (
    <div style={field}>
      <label htmlFor="pin-code" style={label}>
        Verification code
      </label>
      <PinInput id="pin-code" aria-describedby="pin-code-help" />
      <span id="pin-code-help" style={help}>
        Enter the 6-digit code we texted you.
      </span>
    </div>
  );
}

export function OnComplete() {
  const [code, setCode] = useState<string | null>(null);
  return (
    <div style={field}>
      <PinInput aria-label="Security code" length={4} onComplete={setCode} />
      <span style={help}>{code ? `Submitted ${code}` : "Waiting for 4 digits"}</span>
    </div>
  );
}

export function Alphanumeric() {
  return (
    <div style={field}>
      <label htmlFor="pin-recovery" style={label}>
        Recovery code
      </label>
      <PinInput id="pin-recovery" type="alphanumeric" length={8} size="sm" />
    </div>
  );
}

export function Masked() {
  return (
    <div style={field}>
      <PinInput aria-label="Access PIN" length={4} mask size="lg" />
    </div>
  );
}

export function Invalid() {
  return (
    <div style={field}>
      <PinInput aria-label="Verification code" defaultValue="123" invalid />
      <span style={{ ...help, color: "var(--jp-color-danger)" }}>That code has expired.</span>
    </div>
  );
}
