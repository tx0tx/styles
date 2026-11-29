import { Badge } from "./badge.tsx";

const row = { display: "flex", gap: "0.5rem", flexWrap: "wrap", alignItems: "center" } as const;

export function Tones() {
  return (
    <div style={row}>
      <Badge>Draft</Badge>
      <Badge tone="accent">New</Badge>
      <Badge tone="success">Paid</Badge>
      <Badge tone="warning">Pending</Badge>
      <Badge tone="danger">Failed</Badge>
      <Badge tone="info">Beta</Badge>
    </div>
  );
}

export function Variants() {
  return (
    <div style={row}>
      <Badge tone="success" variant="solid">
        Solid
      </Badge>
      <Badge tone="success" variant="soft">
        Soft
      </Badge>
      <Badge tone="success" variant="outline">
        Outline
      </Badge>
    </div>
  );
}

export function WithDot() {
  return (
    <div style={row}>
      <Badge tone="success" dot>
        Online
      </Badge>
      <Badge tone="danger" dot>
        Recording
      </Badge>
    </div>
  );
}

export function Sizes() {
  return (
    <div style={row}>
      <Badge size="sm">Small</Badge>
      <Badge size="md">Medium</Badge>
    </div>
  );
}
