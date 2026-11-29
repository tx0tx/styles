import { Marquee } from "./marquee.tsx";

const LOGOS = [
  { name: "Northwind", mark: "M4 26V6l12 20V6" },
  { name: "Lumen", mark: "M16 4a12 12 0 1 0 0 24 12 12 0 0 0 0-24Z" },
  { name: "Brightside", mark: "M4 28 16 4l12 24Z" },
  { name: "Foxglove", mark: "M4 4h24v8H12v4h14v8H12v4H4Z" },
  { name: "Orbital", mark: "M16 4v24M4 16h24M8 8l16 16M24 8 8 24" },
  { name: "Kestrel", mark: "M4 16 16 4l12 12-12 12Z" },
].map((customer) => (
  <svg key={customer.name} viewBox="0 0 150 32" height="32" role="img" aria-label={customer.name}>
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

const TAG_STYLE = {
  fontSize: "var(--jp-text-2xl)",
  fontWeight: "var(--jp-weight-bold)",
} as const;

const QUOTES = [
  { author: "Priya Raman", text: "We ship whenever a change is ready." },
  { author: "Tomás Herrera", text: "Rollbacks are boring now, and that is the point." },
  { author: "Amara Okafor", text: "Previews changed how designers and engineers review." },
  { author: "Jonas Weber", text: "Our cloud bill finally has an owner for every line." },
].map((quote) => (
  <figure
    key={quote.author}
    style={{
      margin: 0,
      padding: "var(--jp-space-4) var(--jp-space-6)",
      border: "var(--jp-border-width) solid var(--jp-color-border)",
      borderRadius: "var(--jp-radius-lg)",
      background: "var(--jp-color-surface)",
      inlineSize: "18rem",
    }}
  >
    <blockquote style={{ margin: 0 }}>{quote.text}</blockquote>
    <figcaption style={{ color: "var(--jp-color-fg-muted)", fontSize: "var(--jp-text-sm)" }}>
      {quote.author}
    </figcaption>
  </figure>
));

export function CustomerLogos() {
  return <Marquee aria-label="Customers">{LOGOS}</Marquee>;
}

export function QuotesMovingRight() {
  return (
    <Marquee aria-label="What customers say" direction="right" speed="slow">
      {QUOTES}
    </Marquee>
  );
}

export function FastTags() {
  return (
    <Marquee aria-label="Supported frameworks" speed="fast">
      {["React", "Vue", "Svelte", "Astro", "Remix", "Solid", "Qwik", "Next.js"].map((name) => (
        <span key={name} style={TAG_STYLE}>
          {name}
        </span>
      ))}
    </Marquee>
  );
}
