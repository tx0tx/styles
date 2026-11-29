import { Logo } from "./logo.tsx";

export function Variants() {
  return (
    <div style={{ display: "flex", gap: "2rem", flexWrap: "wrap", alignItems: "center" }}>
      <Logo variant="primary" />
      <Logo variant="mark" />
      <Logo variant="wordmark" />
    </div>
  );
}

export function Sizes() {
  return (
    <div style={{ display: "flex", gap: "2rem", flexWrap: "wrap", alignItems: "center" }}>
      <Logo height="1.25rem" />
      <Logo height="2rem" />
      <Logo height="3.5rem" />
    </div>
  );
}

export function Mono() {
  return (
    <div
      style={{
        display: "inline-flex",
        padding: "1.5rem 2rem",
        borderRadius: "var(--jp-radius-lg)",
        background: "var(--jp-color-accent)",
        color: "var(--jp-color-accent-fg)",
      }}
    >
      <Logo mono />
    </div>
  );
}

export function AsHomeLink() {
  return (
    <a href="#home" style={{ display: "inline-flex" }}>
      <Logo variant="mark" label="JPlimack home" />
    </a>
  );
}
