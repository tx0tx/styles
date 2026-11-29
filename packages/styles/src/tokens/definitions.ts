/**
 * Single source of truth for every design token. `tools/tokens.ts` turns this
 * into CSS custom properties, JSON and the `TokenName` type.
 *
 * Tier 1 (primitive): raw scales. Never referenced by components directly.
 * Tier 2 (semantic): meaning. This is what components and consumers use.
 * Tier 3 (component): per-component knobs, declared next to each component.
 */

export const PREFIX = "jp";

export const RAMP_STEPS = [0, 50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950] as const;
export type RampStep = (typeof RAMP_STEPS)[number];

/** OKLCH lightness per ramp step. */
export const RAMP_LIGHTNESS: Record<RampStep, number> = {
  0: 1,
  50: 0.985,
  100: 0.965,
  200: 0.92,
  300: 0.86,
  400: 0.74,
  500: 0.64,
  600: 0.54,
  700: 0.45,
  800: 0.36,
  900: 0.27,
  950: 0.18,
};

/** Peak OKLCH chroma per ramp step, scaled by each hue's chroma knob. */
export const RAMP_CHROMA: Record<RampStep, number> = {
  0: 0,
  50: 0.015,
  100: 0.035,
  200: 0.07,
  300: 0.11,
  400: 0.155,
  500: 0.19,
  600: 0.19,
  700: 0.165,
  800: 0.13,
  900: 0.095,
  950: 0.065,
};

export interface HueDefinition {
  /** Default OKLCH hue angle. Consumers retheme by overriding `--jp-<name>-hue`. */
  hue: number;
  /** Multiplier on the ramp chroma curve. Neutrals sit near zero. */
  chroma: number;
  description: string;
}

export const HUES = {
  neutral: { hue: 260, chroma: 0.06, description: "Text, surfaces and borders." },
  accent: { hue: 262, chroma: 1, description: "Brand colour: primary actions, links, focus." },
  success: { hue: 152, chroma: 0.85, description: "Positive outcomes." },
  warning: { hue: 75, chroma: 0.9, description: "Caution." },
  danger: { hue: 25, chroma: 1, description: "Errors and destructive actions." },
  info: { hue: 230, chroma: 0.8, description: "Neutral information." },
} as const satisfies Record<string, HueDefinition>;
export type HueName = keyof typeof HUES;

type RampRef = `${HueName}-${RampStep}`;
/** A `[light, dark]` pair of ramp references. */
export type SchemePair = readonly [light: RampRef, dark: RampRef];

export interface SemanticColor {
  value: SchemePair;
  description: string;
}

const STATUSES = ["success", "warning", "danger", "info"] as const;

function statusColors(name: (typeof STATUSES)[number]): Record<string, SemanticColor> {
  return {
    [name]: { value: [`${name}-600`, `${name}-500`], description: `Solid ${name} fill.` },
    [`${name}-fg`]: { value: ["neutral-0", "neutral-950"], description: `Text on solid ${name}.` },
    [`${name}-subtle`]: {
      value: [`${name}-100`, `${name}-900`],
      description: `Tinted ${name} background.`,
    },
    [`${name}-subtle-fg`]: {
      value: [`${name}-800`, `${name}-200`],
      description: `Text on tinted ${name}.`,
    },
    [`${name}-border`]: {
      value: [`${name}-300`, `${name}-700`],
      description: `Border for ${name} surfaces.`,
    },
  };
}

export const SEMANTIC_COLORS: Record<string, SemanticColor> = {
  bg: { value: ["neutral-0", "neutral-950"], description: "Page background." },
  "bg-subtle": { value: ["neutral-50", "neutral-900"], description: "Recessed areas and stripes." },
  "bg-muted": {
    value: ["neutral-100", "neutral-800"],
    description: "Hover fills and quiet controls.",
  },
  surface: { value: ["neutral-0", "neutral-900"], description: "Cards and panels." },
  "surface-raised": {
    value: ["neutral-0", "neutral-800"],
    description: "Popovers, menus and dialogs.",
  },
  fg: { value: ["neutral-950", "neutral-50"], description: "Primary text." },
  "fg-muted": { value: ["neutral-600", "neutral-400"], description: "Secondary text." },
  "fg-subtle": {
    value: ["neutral-500", "neutral-500"],
    description: "Placeholder and disabled text.",
  },
  border: { value: ["neutral-200", "neutral-800"], description: "Default borders and dividers." },
  "border-strong": {
    value: ["neutral-400", "neutral-600"],
    description: "Input borders and emphasis.",
  },
  accent: { value: ["accent-600", "accent-500"], description: "Solid brand fill." },
  "accent-hover": { value: ["accent-700", "accent-400"], description: "Hovered solid brand fill." },
  "accent-fg": { value: ["neutral-0", "neutral-950"], description: "Text on solid brand fill." },
  "accent-subtle": { value: ["accent-100", "accent-900"], description: "Tinted brand background." },
  "accent-subtle-fg": {
    value: ["accent-800", "accent-200"],
    description: "Text on tinted brand background.",
  },
  "accent-text": {
    value: ["accent-700", "accent-300"],
    description: "Brand-coloured text and links.",
  },
  ring: { value: ["accent-500", "accent-400"], description: "Focus ring." },
  backdrop: { value: ["neutral-950", "neutral-950"], description: "Scrim behind overlays." },
  ...statusColors("success"),
  ...statusColors("warning"),
  ...statusColors("danger"),
  ...statusColors("info"),
};

/** Foreground/background pairs that must meet WCAG AA (4.5:1) in both schemes. */
export const CONTRAST_PAIRS: ReadonlyArray<readonly [fg: string, bg: string]> = [
  ["fg", "bg"],
  ["fg", "bg-subtle"],
  ["fg", "bg-muted"],
  ["fg", "surface"],
  ["fg", "surface-raised"],
  ["fg-muted", "bg"],
  ["fg-muted", "surface"],
  ["fg-muted", "bg-subtle"],
  ["accent-fg", "accent"],
  ["accent-fg", "accent-hover"],
  ["accent-subtle-fg", "accent-subtle"],
  ["accent-text", "bg"],
  ["accent-text", "surface"],
  ...STATUSES.flatMap(
    (s) =>
      [
        [`${s}-fg`, s],
        [`${s}-subtle-fg`, `${s}-subtle`],
      ] as const,
  ),
];

/** Categorical chart colours as `[hue, light step, dark step]`. Order maximises adjacent contrast. */
export const CHART_COLORS: ReadonlyArray<readonly [hue: number, light: RampStep, dark: RampStep]> =
  [
    [262, 600, 500],
    [165, 600, 500],
    [40, 600, 500],
    [320, 600, 500],
    [205, 600, 500],
    [95, 600, 500],
    [15, 600, 500],
    [290, 600, 500],
  ];

export interface ScalarToken {
  value: string;
  description: string;
}

export const FONTS: Record<string, ScalarToken> = {
  "font-sans": {
    value:
      '"Inter Variable", Inter, ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif',
    description: "Interface and body text.",
  },
  "font-display": { value: "var(--jp-font-sans)", description: "Headlines and heroes." },
  "font-serif": {
    value: 'ui-serif, Georgia, Cambria, "Times New Roman", serif',
    description: "Long-form accents.",
  },
  "font-mono": {
    value:
      '"JetBrains Mono Variable", "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace',
    description: "Code and tabular figures.",
  },
};

/** `[font-size, line-height]` */
export const TYPE_SCALE: Record<string, readonly [size: string, lineHeight: string]> = {
  xs: ["0.75rem", "1rem"],
  sm: ["0.875rem", "1.25rem"],
  md: ["1rem", "1.5rem"],
  lg: ["1.125rem", "1.75rem"],
  xl: ["1.25rem", "1.75rem"],
  "2xl": ["1.5rem", "2rem"],
  "3xl": ["1.875rem", "2.25rem"],
  "4xl": ["2.25rem", "2.5rem"],
  "5xl": ["3rem", "1.1"],
  "6xl": ["3.75rem", "1.05"],
  "7xl": ["4.5rem", "1"],
};

export const FONT_WEIGHTS: Record<string, string> = {
  regular: "400",
  medium: "500",
  semibold: "600",
  bold: "700",
};

export const SPACE_STEPS = [0, 0.5, 1, 1.5, 2, 3, 4, 5, 6, 8, 10, 12, 16, 20, 24, 32] as const;
/** One spacing unit in rem; `--jp-space-4` is four units. */
export const SPACE_UNIT_REM = 0.25;

export const SCALARS: Record<string, ScalarToken> = {
  radius: {
    value: "0.5rem",
    description: "Base corner radius. Every other radius derives from it.",
  },
  "radius-sm": { value: "calc(var(--jp-radius) * 0.5)", description: "Badges, checkboxes." },
  "radius-md": { value: "var(--jp-radius)", description: "Buttons, inputs." },
  "radius-lg": { value: "calc(var(--jp-radius) * 1.5)", description: "Cards, dialogs." },
  "radius-xl": { value: "calc(var(--jp-radius) * 2.5)", description: "Heroes, large media." },
  "radius-full": { value: "9999px", description: "Pills and avatars." },
  density: {
    value: "1",
    description: "Control height multiplier. 0.85 is compact, 1.15 is comfortable.",
  },
  "control-sm": { value: "calc(2rem * var(--jp-density))", description: "Small control height." },
  "control-md": {
    value: "calc(2.5rem * var(--jp-density))",
    description: "Default control height.",
  },
  "control-lg": { value: "calc(3rem * var(--jp-density))", description: "Large control height." },
  "border-width": { value: "1px", description: "Default border width." },
  "ring-width": { value: "2px", description: "Focus ring width." },
  "ring-offset": { value: "2px", description: "Gap between element and focus ring." },
  "shadow-sm": { value: "0 1px 2px oklch(0 0 0 / 0.06)", description: "Resting cards." },
  "shadow-md": {
    value: "0 2px 4px oklch(0 0 0 / 0.06), 0 6px 16px oklch(0 0 0 / 0.08)",
    description: "Menus and popovers.",
  },
  "shadow-lg": {
    value: "0 4px 8px oklch(0 0 0 / 0.06), 0 16px 40px oklch(0 0 0 / 0.16)",
    description: "Dialogs and drawers.",
  },
  "duration-fast": { value: "120ms", description: "Hover and press feedback." },
  "duration-normal": { value: "200ms", description: "Popovers and toggles." },
  "duration-slow": { value: "320ms", description: "Dialogs, drawers and page-level motion." },
  "ease-out": { value: "cubic-bezier(0.16, 1, 0.3, 1)", description: "Entrances." },
  "ease-in-out": { value: "cubic-bezier(0.65, 0, 0.35, 1)", description: "Moves and resizes." },
  "z-dropdown": { value: "1000", description: "Menus, selects, popovers." },
  "z-sticky": { value: "1100", description: "Sticky headers." },
  "z-overlay": { value: "1300", description: "Dialogs and drawers." },
  "z-toast": { value: "1400", description: "Notifications." },
  "z-tooltip": { value: "1500", description: "Tooltips." },
  "container-sm": { value: "40rem", description: "Narrow reading column." },
  "container-md": { value: "48rem", description: "Forms and articles." },
  "container-lg": { value: "64rem", description: "Default page width." },
  "container-xl": { value: "80rem", description: "Wide dashboards." },
};

export const BREAKPOINTS: Record<string, string> = {
  sm: "40rem",
  md: "48rem",
  lg: "64rem",
  xl: "80rem",
};
