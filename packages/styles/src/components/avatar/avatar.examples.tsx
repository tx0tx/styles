import { Avatar } from "./avatar.tsx";

const PORTRAIT =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='64' height='64'%3E%3Crect width='64' height='64' fill='%23888'/%3E%3C/svg%3E";

export function Initials() {
  return (
    <div style={{ display: "flex", gap: "0.75rem", alignItems: "center" }}>
      <Avatar name="Ada Lovelace" />
      <Avatar name="Grace Hopper" />
      <Avatar name="Alan Turing" />
      <Avatar name="Katherine Johnson" />
      <Avatar name="Linus" />
    </div>
  );
}

export function Sizes() {
  return (
    <div style={{ display: "flex", gap: "0.75rem", alignItems: "center" }}>
      <Avatar name="Margaret Hamilton" size="sm" />
      <Avatar name="Margaret Hamilton" size="md" />
      <Avatar name="Margaret Hamilton" size="lg" />
    </div>
  );
}

export function Shapes() {
  return (
    <div style={{ display: "flex", gap: "0.75rem", alignItems: "center" }}>
      <Avatar name="Dennis Ritchie" shape="circle" />
      <Avatar name="Dennis Ritchie" shape="square" />
      <Avatar name="Build bot" shape="square" fallback="BB" />
    </div>
  );
}

export function WithStatus() {
  return (
    <div style={{ display: "flex", gap: "1rem", alignItems: "center" }}>
      <Avatar name="Radia Perlman" status={{ tone: "success", label: "Online" }} />
      <Avatar name="Barbara Liskov" status={{ tone: "warning", label: "Away" }} />
      <Avatar name="Donald Knuth" status={{ tone: "neutral", label: "Offline" }} />
    </div>
  );
}

export function WithImage() {
  return (
    <Avatar name="Edsger Dijkstra" src={PORTRAIT} status={{ tone: "success", label: "Online" }} />
  );
}
