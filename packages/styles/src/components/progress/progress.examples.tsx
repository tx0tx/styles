import { Progress } from "./progress.tsx";

const frame = { display: "grid", gap: "1.25rem", maxWidth: "24rem" } as const;

export function Determinate() {
  return (
    <div style={frame}>
      <Progress value={64} label="Uploading photos" showValue />
    </div>
  );
}

export function Indeterminate() {
  return (
    <div style={frame}>
      <Progress value={null} label="Preparing your export" />
    </div>
  );
}

export function Sizes() {
  return (
    <div style={frame}>
      <Progress value={30} size="sm" aria-label="Small" />
      <Progress value={50} size="md" aria-label="Medium" />
      <Progress value={70} size="lg" aria-label="Large" />
    </div>
  );
}

export function Tones() {
  return (
    <div style={frame}>
      <Progress value={40} tone="accent" label="Build" showValue />
      <Progress value={100} tone="success" label="Tests passed" showValue />
      <Progress value={85} tone="warning" label="Storage used" showValue />
      <Progress value={95} tone="danger" label="API quota" showValue />
    </div>
  );
}
