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

/**
 * The neutral ramp is tuned by hand instead of following the shared curves: warm paper and ink
 * need their own lightness steps and a flatter chroma, and every hue override on `neutral` still
 * scales the chroma. Other ramps keep `RAMP_LIGHTNESS` and `RAMP_CHROMA`.
 */
export const NEUTRAL_RAMP: Record<RampStep, { lightness: number; chroma: number }> = {
  0: { lightness: 1, chroma: 0 },
  50: { lightness: 0.974, chroma: 0.0114 },
  100: { lightness: 0.944, chroma: 0.0203 },
  200: { lightness: 0.899, chroma: 0.0298 },
  300: { lightness: 0.859, chroma: 0.0342 },
  400: { lightness: 0.715, chroma: 0.0323 },
  500: { lightness: 0.576, chroma: 0.0428 },
  600: { lightness: 0.442, chroma: 0.0279 },
  700: { lightness: 0.317, chroma: 0.0224 },
  800: { lightness: 0.277, chroma: 0.0186 },
  900: { lightness: 0.238, chroma: 0.0145 },
  950: { lightness: 0.218, chroma: 0.0147 },
};

/** OKLCH lightness of one step of a hue's ramp. */
export function rampLightness(hue: HueName, step: RampStep): number {
  return hue === "neutral" ? NEUTRAL_RAMP[step].lightness : RAMP_LIGHTNESS[step];
}

/** Peak OKLCH chroma of one step of a hue's ramp, before the hue's chroma multiplier. */
export function rampChroma(hue: HueName, step: RampStep): number {
  return hue === "neutral" ? NEUTRAL_RAMP[step].chroma : RAMP_CHROMA[step];
}

export interface HueDefinition {
  /** Default OKLCH hue angle. Consumers retheme by overriding `--jp-<name>-hue`. */
  hue: number;
  /** Multiplier on the ramp chroma curve. Neutrals sit near zero. */
  chroma: number;
  description: string;
}

export const HUES = {
  neutral: { hue: 82, chroma: 1, description: "Warm paper and ink: text, surfaces and borders." },
  accent: {
    hue: 195,
    chroma: 0.8,
    description:
      "Signal colour: selection, the focus ring and accent-tinted states. Primary buttons are ink unless you map color-accent to this ramp.",
  },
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
  bg: { value: ["neutral-50", "neutral-950"], description: "Page background." },
  "bg-subtle": {
    value: ["neutral-100", "neutral-900"],
    description: "Recessed areas and stripes.",
  },
  "bg-muted": {
    value: ["neutral-200", "neutral-800"],
    description: "Hover fills and quiet controls.",
  },
  surface: { value: ["neutral-0", "neutral-900"], description: "Cards and panels." },
  "surface-raised": {
    value: ["neutral-0", "neutral-800"],
    description: "Popovers, menus and dialogs.",
  },
  fg: { value: ["neutral-950", "neutral-100"], description: "Primary text." },
  "fg-muted": { value: ["neutral-600", "neutral-400"], description: "Secondary text." },
  "fg-subtle": {
    value: ["neutral-600", "neutral-400"],
    description: "Placeholder and disabled text. Meets 4.5:1 on every page and panel surface.",
  },
  border: { value: ["neutral-300", "neutral-700"], description: "Default borders and dividers." },
  "border-strong": {
    value: ["neutral-500", "neutral-500"],
    description: "Input borders and emphasis. Meets 3:1 on every page and panel surface.",
  },
  accent: {
    value: ["neutral-950", "neutral-100"],
    description:
      "Solid primary fill. Ink by default, so the primary button is black on paper and paper on black. For a coloured button set color-accent to accent-600 / accent-500 (see the Theming docs).",
  },
  "accent-hover": {
    value: ["neutral-600", "neutral-400"],
    description: "Hovered solid primary fill. Use accent-700 / accent-400 with a coloured accent.",
  },
  "accent-fg": {
    value: ["neutral-50", "neutral-950"],
    description: "Text on solid primary fill. Use neutral-0 / neutral-950 with a coloured accent.",
  },
  "accent-subtle": {
    value: ["neutral-200", "neutral-800"],
    description:
      "Quiet tinted background: selected rows, soft badges, hover. Use accent-100 / accent-900 for a coloured tint.",
  },
  "accent-subtle-fg": {
    value: ["neutral-950", "neutral-100"],
    description:
      "Text on the quiet tinted background. Use accent-800 / accent-200 with a coloured tint.",
  },
  "accent-text": {
    value: ["neutral-950", "neutral-100"],
    description:
      "Link and emphasis text. Ink by default; use accent-700 / accent-300 for coloured links.",
  },
  ring: {
    value: ["accent-600", "accent-400"],
    description:
      "Focus ring, drawn in the accent ramp so changing the accent hue recolours it. Meets 3:1 on every page and panel surface.",
  },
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
  ["fg-subtle", "bg"],
  ["fg-subtle", "bg-subtle"],
  ["fg-subtle", "surface"],
  ["fg-subtle", "surface-raised"],
  ...STATUSES.flatMap(
    (s) =>
      [
        [`${s}-fg`, s],
        [`${s}-subtle-fg`, `${s}-subtle`],
      ] as const,
  ),
];

const PANEL_SURFACES = ["bg", "bg-subtle", "bg-muted", "surface", "surface-raised"] as const;
/** Where status fills sit as content. `bg-muted` is a hover fill, not a resting surface. */
const STATUS_SURFACES = ["bg", "bg-subtle", "surface", "surface-raised"] as const;

/**
 * Control borders and the focus ring must reach 3:1 (WCAG 1.4.11) on every surface they sit on,
 * and so must the solid status colours (fills, dots and field borders) on the resting surfaces.
 */
export const NON_TEXT_CONTRAST_PAIRS: ReadonlyArray<readonly [fg: string, bg: string]> = [
  ...PANEL_SURFACES.map((surface) => ["border-strong", surface] as const),
  ...[...PANEL_SURFACES, "accent-subtle"].map((surface) => ["ring", surface] as const),
  ...STATUSES.flatMap((status) => STATUS_SURFACES.map((surface) => [status, surface] as const)),
];

/**
 * Selection is drawn from character tokens, not semantic colours, so its pairs are named apart.
 * Selected text must reach 4.5:1 on the selected fill; the selection mark 3:1 on the page and panels.
 */
export const SELECTION_CONTRAST_PAIRS: ReadonlyArray<readonly [fg: string, bg: string]> = [
  ["selected-fg", "selected-bg"],
];
export const SELECTION_NON_TEXT_CONTRAST_PAIRS: ReadonlyArray<readonly [fg: string, bg: string]> = [
  ["selected-indicator", "bg"],
  ["selected-indicator", "surface"],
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
      '"Inter Tight Variable", "Inter Tight", ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif',
    description: "Interface and body text.",
  },
  "font-display": { value: "var(--jp-font-sans)", description: "Headlines and heroes." },
  "font-heading": {
    value: "var(--jp-font-display)",
    description:
      "Headings, page titles and card, dialog and drawer titles. Follows font-display unless set.",
  },
  "font-label": {
    value: "var(--jp-font-sans)",
    description: "Buttons, badges, tags, tabs, table heads and field labels.",
  },
  "font-numeric": {
    value: "inherit",
    description:
      "Figures in stats and numeric table cells. inherit keeps the surrounding font; set a mono face for tabular figures.",
  },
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
    value: "0.375rem",
    description: "Base corner radius. Every other radius derives from it.",
  },
  "radius-sm": { value: "calc(var(--jp-radius) * 0.5)", description: "Badges, checkboxes." },
  "radius-md": { value: "var(--jp-radius)", description: "Buttons, inputs." },
  "radius-lg": { value: "calc(var(--jp-radius) * 1.5)", description: "Cards, dialogs." },
  "radius-xl": { value: "calc(var(--jp-radius) * 2.5)", description: "Heroes, large media." },
  "radius-full": { value: "9999px", description: "Pills and avatars." },
  density: {
    value: "0.8",
    description:
      "Control height multiplier, and the scale for inset-sm/md/lg paddings. The default 0.8 is compact; 1 is the roomy classic size, 1.2 is airy.",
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

/**
 * Character tokens: the knobs that make one component set read as different products. The
 * defaults are the library's own look: heavy tight headings, small uppercase labels, a soft
 * raised card; a theme changes weight, case, rules, card
 * construction and selection emphasis without touching component CSS.
 */
export const CHARACTER: Record<string, ScalarToken> = {
  "weight-body": { value: "var(--jp-weight-regular)", description: "Body text weight." },
  "weight-heading": {
    value: "var(--jp-weight-bold)",
    description: "Headings, card titles, dialog titles and stat figures.",
  },
  "weight-label": {
    value: "var(--jp-weight-semibold)",
    description: "Buttons, badges, tags, tabs, nav items and field labels.",
  },
  "weight-strong": {
    value: "var(--jp-weight-bold)",
    description: "Emphasis inside components: table heads, sidebar section titles, alert titles.",
  },
  "tracking-heading": { value: "-0.035em", description: "Letter spacing of headings." },
  "tracking-label": {
    value: "0.06em",
    description: "Letter spacing of labels. Open it up (0.06em) when case-label is uppercase.",
  },
  "case-heading": {
    value: "none",
    description: "text-transform of headings: none or uppercase.",
  },
  "case-label": {
    value: "uppercase",
    description:
      "text-transform of labels (buttons, badges, tabs, table heads): none or uppercase.",
  },
  "scale-heading": {
    value: "1.25",
    description:
      "Multiplier on Heading and PageHeader sizes. Above 1 widens the contrast between headings and body.",
  },
  "scale-label": {
    value: "0.82",
    description:
      "Multiplier on label font size. Use about 0.85 with uppercase labels, 1 with sentence case.",
  },
  "heading-color": { value: "var(--jp-color-fg)", description: "Colour of headings." },
  "border-width-control": {
    value: "var(--jp-border-width)",
    description: "Border width of buttons, inputs, selects, textareas and toggles.",
  },
  "rule-width": {
    value: "var(--jp-border-width)",
    description: "Emphasis rules: table header underline, navbar and sidebar edges, tab tracks.",
  },
  "rule-color": { value: "var(--jp-color-border)", description: "Colour of emphasis rules." },
  "rule-style": {
    value: "solid",
    description: "Line style of rules and row dividers: solid, dotted or dashed.",
  },
  "indicator-width": {
    value: "2px",
    description: "Thickness of the active-tab and current-link underline.",
  },
  "card-border-color": {
    value: "var(--jp-color-border)",
    description: "Border colour of outline cards, stats, tables, dialogs and drawers.",
  },
  "card-border-width": {
    value: "var(--jp-border-width)",
    description: "Border width of cards, stats, tables, alerts, dialogs and drawers.",
  },
  "card-bg": {
    value: "var(--jp-color-surface-raised)",
    description: "Fill of cards and stats. A tint gives a colour field.",
  },
  "card-shadow": {
    value: "var(--jp-shadow-md)",
    description: "Resting shadow of outline cards and stats.",
  },
  "panel-header-bg": {
    value: "transparent",
    description: "Fill behind card, dialog and drawer headers. A solid colour makes a header band.",
  },
  "panel-header-fg": {
    value: "inherit",
    description: "Title colour in panel headers. Pair it with panel-header-bg.",
  },
  "panel-header-muted": {
    value: "var(--jp-color-fg-muted)",
    description: "Description colour in panel headers. Pair it with panel-header-bg.",
  },
  "panel-header-pad-end": {
    value: "0",
    description: "Padding under a panel header. Give a header band room below its text.",
  },
  "radius-button": { value: "var(--jp-radius-md)", description: "Buttons and toggles." },
  "radius-badge": { value: "var(--jp-radius-sm)", description: "Badges and stat deltas." },
  "selected-bg": {
    value: "var(--jp-color-accent-subtle)",
    description:
      "Fill of the selected or current item in navs, sidebars and toggles. Tint is quiet; the solid accent is loud.",
  },
  "selected-fg": {
    value: "light-dark(var(--jp-accent-700), var(--jp-accent-300))",
    description:
      "Text on the selected item. Drawn in the accent ramp, so selection is where the accent hue shows. Pair it with selected-bg.",
  },
  "selected-indicator": {
    value: "light-dark(var(--jp-accent-600), var(--jp-accent-400))",
    description: "Colour of the active-tab and current-link underline. Drawn in the accent ramp.",
  },
  "inset-sm": {
    value: "calc(var(--jp-space-3) * var(--jp-density))",
    description: "Compact padding that follows density: table rows, alerts, list rows.",
  },
  "inset-md": {
    value: "calc(var(--jp-space-4) * var(--jp-density))",
    description: "Standard padding that follows density: table cells, stats, dialog bodies.",
  },
  "inset-lg": {
    value: "calc(var(--jp-space-6) * var(--jp-density))",
    description: "Generous padding that follows density: cards, dialogs and drawers.",
  },
};

export const BREAKPOINTS: Record<string, string> = {
  sm: "40rem",
  md: "48rem",
  lg: "64rem",
  xl: "80rem",
};
