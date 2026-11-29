import { ProgressRing } from "./progress-ring.tsx";

const row = { display: "flex", gap: "1.5rem", alignItems: "center", flexWrap: "wrap" } as const;

export function Determinate() {
  return (
    <ProgressRing value={64} label="Profile completion" valueText="64 percent">
      64%
    </ProgressRing>
  );
}

export function Indeterminate() {
  return <ProgressRing value={null} label="Syncing your files" />;
}

export function Sizes() {
  return (
    <div style={row}>
      <ProgressRing value={40} size="sm" label="Small" />
      <ProgressRing value={40} size="md" label="Medium" />
      <ProgressRing value={40} size="lg" label="Large" valueText="40 percent">
        40%
      </ProgressRing>
    </div>
  );
}

export function Thickness() {
  return (
    <div style={row}>
      <ProgressRing value={75} size="lg" thickness="thin" label="Thin" />
      <ProgressRing value={75} size="lg" thickness="regular" label="Regular" />
      <ProgressRing value={75} size="lg" thickness="thick" label="Thick" />
    </div>
  );
}

export function Tones() {
  return (
    <div style={row}>
      <ProgressRing value={50} tone="accent" label="Accent" />
      <ProgressRing value={100} tone="success" label="Success" />
      <ProgressRing value={80} tone="warning" label="Warning" />
      <ProgressRing value={95} tone="danger" label="Danger" />
    </div>
  );
}
