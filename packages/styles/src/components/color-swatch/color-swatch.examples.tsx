import { ColorSwatch } from "./color-swatch.tsx";

export function BrandColour() {
  return (
    <ColorSwatch
      color="var(--jp-color-fg)"
      name="Ink"
      code="--jp-color-fg"
      values={[
        { label: "Light", value: "#1e1a12" },
        { label: "Dark", value: "#f3ecde" },
      ]}
      usage="Body text, headings, the primary button, links and the logo mark. Ink is the brand's main colour."
    />
  );
}

export function TokenOnly() {
  return <ColorSwatch color="var(--jp-color-bg)" name="Paper" code="--jp-color-bg" />;
}

export function Compact() {
  return (
    <div style={{ display: "flex", gap: "var(--jp-space-3)" }}>
      {[300, 500, 700].map((step) => (
        <ColorSwatch
          key={step}
          size="compact"
          color={`var(--jp-accent-${step})`}
          name={String(step)}
          code={`--jp-accent-${step}`}
        />
      ))}
    </div>
  );
}

export function StatusColour() {
  return (
    <ColorSwatch
      color="var(--jp-color-danger)"
      name="Danger"
      code="--jp-color-danger"
      values={[
        { label: "Light", value: "#c52b30" },
        { label: "Dark", value: "#e9504d" },
      ]}
      usage="Errors, losses and destructive actions."
    />
  );
}
