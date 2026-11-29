import { LogoCloud } from "./logo-cloud.tsx";

const LOGOS = [
  { name: "Northwind", mark: "M4 26V6l12 20V6" },
  { name: "Lumen", mark: "M16 4a12 12 0 1 0 0 24 12 12 0 0 0 0-24Z" },
  { name: "Brightside", mark: "M4 28 16 4l12 24Z" },
  { name: "Foxglove", mark: "M4 4h24v8H12v4h14v8H12v4H4Z" },
  { name: "Orbital", mark: "M16 4v24M4 16h24M8 8l16 16M24 8 8 24" },
  { name: "Kestrel", mark: "M4 16 16 4l12 12-12 12Z" },
].map((customer) => (
  <svg key={customer.name} viewBox="0 0 150 32" role="img" aria-label={customer.name}>
    <path d={customer.mark} fill="none" stroke="currentColor" strokeWidth="3" />
    <text
      x="38"
      y="23"
      fill="currentColor"
      fontSize="20"
      fontWeight="700"
      style={{ fontFamily: "var(--jp-font-display)" }}
    >
      {customer.name}
    </text>
  </svg>
));

export function Row() {
  return <LogoCloud title="Trusted by product teams at">{LOGOS}</LogoCloud>;
}

export function GrayscaleUntilHover() {
  return (
    <LogoCloud title="Trusted by product teams at" grayscale>
      {LOGOS}
    </LogoCloud>
  );
}

export function Grid() {
  return (
    <LogoCloud variant="grid" title="Powering more than 4,000 companies" grayscale>
      {LOGOS}
    </LogoCloud>
  );
}
