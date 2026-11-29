import { Skeleton } from "./skeleton.tsx";

export function Text() {
  return (
    <div aria-busy="true" style={{ maxWidth: "24rem" }}>
      <Skeleton lines={3} />
    </div>
  );
}

export function Shapes() {
  return (
    <div aria-busy="true" style={{ display: "flex", gap: "1rem", alignItems: "center" }}>
      <Skeleton variant="circle" />
      <Skeleton variant="rect" width={160} height={64} />
      <Skeleton variant="text" width={120} />
    </div>
  );
}

export function ProfileCard() {
  return (
    <div aria-busy="true" style={{ display: "grid", gap: "1rem", maxWidth: "22rem" }}>
      <div style={{ display: "flex", gap: "0.75rem", alignItems: "center" }}>
        <Skeleton variant="circle" width={48} height={48} />
        <div style={{ flex: 1 }}>
          <Skeleton width="50%" />
          <Skeleton width="30%" style={{ marginBlockStart: "0.5rem" }} />
        </div>
      </div>
      <Skeleton variant="rect" height={120} />
      <Skeleton lines={2} />
    </div>
  );
}
