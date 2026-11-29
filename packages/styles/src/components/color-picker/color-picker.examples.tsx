import { useState } from "react";
import { ColorPicker } from "./color-picker.tsx";

const field = { display: "grid", gap: "0.375rem", maxWidth: "12rem" } as const;
const label = { fontSize: "0.875rem", fontWeight: 500 } as const;
const brandColors = ["#ef4444", "#f59e0b", "#22c55e", "#3b82f6", "#8b5cf6", "#111827"];

export function Basic() {
  return (
    <div style={field}>
      <label htmlFor="color-brand" style={label}>
        Brand color
      </label>
      <ColorPicker id="color-brand" defaultValue="#3b82f6" />
    </div>
  );
}

export function WithPresets() {
  return (
    <div style={field}>
      <ColorPicker aria-label="Label color" defaultValue="#22c55e" presets={brandColors} />
    </div>
  );
}

export function Controlled() {
  const [color, setColor] = useState("#8b5cf6");
  return (
    <div style={field}>
      <ColorPicker aria-label="Accent color" value={color} onValueChange={setColor} />
      <span style={{ fontSize: "0.75rem", color: "var(--jp-color-fg-muted)" }}>
        Stored value: {color}
      </span>
    </div>
  );
}

export function Sizes() {
  return (
    <div style={{ ...field, gap: "0.75rem" }}>
      <ColorPicker size="sm" aria-label="Small" defaultValue="#ef4444" />
      <ColorPicker size="md" aria-label="Medium" defaultValue="#f59e0b" />
      <ColorPicker size="lg" aria-label="Large" defaultValue="#3b82f6" />
    </div>
  );
}

export function Translated() {
  return (
    <div style={field}>
      <ColorPicker
        aria-label="Color de fondo"
        defaultValue="#22c55e"
        labels={{
          popup: "Selector de color",
          area: "Saturación y luminosidad",
          areaValue: (s, l) => `Saturación ${s}%, luminosidad ${l}%`,
          hue: "Tono",
          hex: "Color hexadecimal",
          presets: "Colores predefinidos",
        }}
        presets={brandColors}
      />
    </div>
  );
}
