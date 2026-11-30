import { ColorSwatch } from "../color-swatch/color-swatch.tsx";
import { Palette } from "./palette.tsx";

const ACCENT_STEPS = [0, 50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950] as const;
const CHART_SERIES = [1, 2, 3, 4, 5, 6, 7, 8] as const;

export function BrandColours() {
  return (
    <Palette label="Brand colours">
      <ColorSwatch
        color="var(--jp-color-fg)"
        name="Ink"
        code="--jp-color-fg"
        values={[
          { label: "Light", value: "#1e1a12" },
          { label: "Dark", value: "#f3ecde" },
        ]}
      />
      <ColorSwatch
        color="var(--jp-color-bg)"
        name="Paper"
        code="--jp-color-bg"
        values={[
          { label: "Light", value: "#faf6ee" },
          { label: "Dark", value: "#1e1a12" },
        ]}
      />
      <ColorSwatch
        color="var(--jp-color-ring)"
        name="Signal"
        code="--jp-color-ring"
        values={[
          { label: "Light", value: "#007f7f" },
          { label: "Dark", value: "#14c3c3" },
        ]}
      />
      <ColorSwatch
        color="var(--jp-color-danger)"
        name="Danger"
        code="--jp-color-danger"
        values={[
          { label: "Light", value: "#c52b30" },
          { label: "Dark", value: "#e9504d" },
        ]}
      />
    </Palette>
  );
}

export function AccentRamp() {
  return (
    <Palette label="Accent ramp" layout="ramp">
      {ACCENT_STEPS.map((step) => (
        <ColorSwatch
          key={step}
          size="compact"
          color={`var(--jp-accent-${step})`}
          name={String(step)}
        />
      ))}
    </Palette>
  );
}

export function ChartColours() {
  return (
    <Palette label="Chart colours" layout="ramp">
      {CHART_SERIES.map((series) => (
        <ColorSwatch
          key={series}
          size="compact"
          color={`var(--jp-chart-${series})`}
          name={`chart-${series}`}
        />
      ))}
    </Palette>
  );
}
