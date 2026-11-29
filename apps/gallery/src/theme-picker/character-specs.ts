/**
 * What each candidate of each round means in tokens. A pick is an id; these tables turn it into
 * colour pairs, scalar tokens, fonts and a hue. Nothing here is picker-only: every value lands
 * in `createTheme` options and so in the exported theme.
 *
 * Colour values are one of: a hex (`#0a0a0a`), a ramp reference (`accent-600`) or an alias to
 * another semantic colour (`@accent-fg`). Aliases and ramp references keep the theme readable in
 * the export and let the contrast report resolve them.
 */

export type Pair = readonly [light: string, dark: string];

export const PALETTE_KEYS = [
  "bg",
  "bg-subtle",
  "bg-muted",
  "surface",
  "surface-raised",
  "fg",
  "fg-muted",
  "fg-subtle",
  "border",
  "border-strong",
] as const;
export type PaletteKey = (typeof PALETTE_KEYS)[number];
export type Palette = Record<PaletteKey, Pair>;

/** Token overrides a candidate contributes. Colour names are semantic (`bg`, `card-bg`). */
export interface Patch {
  /** Keyed by token name without the `color-` prefix for semantic colours. */
  colours?: Record<string, Pair>;
  scalars?: Record<string, string>;
}

const INK = "var(--jp-color-fg)";

export const MOODS: Record<string, Palette> = {
  paper: {
    bg: ["#ffffff", "#0a0a0a"],
    "bg-subtle": ["#f5f5f5", "#141414"],
    "bg-muted": ["#ebebeb", "#1f1f1f"],
    surface: ["#ffffff", "#0a0a0a"],
    "surface-raised": ["#ffffff", "#1a1a1a"],
    fg: ["#0a0a0a", "#f5f5f5"],
    "fg-muted": ["#4d4d4d", "#a3a3a3"],
    "fg-subtle": ["#5c5c5c", "#8f8f8f"],
    border: ["#d9d9d9", "#2a2a2a"],
    "border-strong": ["#757575", "#737373"],
  },
  midnight: {
    bg: ["#f6f8fc", "#080c14"],
    "bg-subtle": ["#ecf0f8", "#0e1420"],
    "bg-muted": ["#e0e6f2", "#172033"],
    surface: ["#ffffff", "#0e1524"],
    "surface-raised": ["#ffffff", "#182138"],
    fg: ["#0b1220", "#e8edf7"],
    "fg-muted": ["#434d66", "#9ca8c2"],
    "fg-subtle": ["#566079", "#8592ae"],
    border: ["#d3dbea", "#1f2a42"],
    "border-strong": ["#677390", "#62719a"],
  },
  mono: {
    bg: ["#f1f1ef", "#000000"],
    "bg-subtle": ["#e8e8e5", "#0b0b0b"],
    "bg-muted": ["#dcdcd8", "#181818"],
    surface: ["#f9f9f7", "#0d0d0d"],
    "surface-raised": ["#ffffff", "#171717"],
    fg: ["#0c0c0c", "#f2f2f0"],
    "fg-muted": ["#474745", "#a1a19d"],
    "fg-subtle": ["#575755", "#9b9b97"],
    border: ["#c8c8c3", "#2b2b29"],
    "border-strong": ["#686864", "#7d7d79"],
  },
  cool: {
    bg: ["#ffffff", "#111213"],
    "bg-subtle": ["#fafafb", "#252629"],
    "bg-muted": ["#f2f3f5", "#3b3d41"],
    surface: ["#ffffff", "#252629"],
    "surface-raised": ["#ffffff", "#383a3e"],
    fg: ["#111213", "#fafafb"],
    "fg-muted": ["#6b6f75", "#a7abb1"],
    "fg-subtle": ["#6b6f75", "#a7abb1"],
    border: ["#e3e5e7", "#3b3d41"],
    "border-strong": ["#888c93", "#888c93"],
  },
  warm: {
    bg: ["#faf6ee", "#1b1612"],
    "bg-subtle": ["#f2ebdd", "#231d17"],
    "bg-muted": ["#e8dcc8", "#2e261e"],
    surface: ["#fffdf8", "#241e18"],
    "surface-raised": ["#ffffff", "#2f271f"],
    fg: ["#231c14", "#f4ecde"],
    "fg-muted": ["#554a3b", "#bcaf9a"],
    "fg-subtle": ["#65584a", "#a09480"],
    border: ["#dccfb8", "#3a3026"],
    "border-strong": ["#7f7050", "#8d7e69"],
  },
};

export interface TypeSpec {
  fonts: { sans: string; display: string; label: string; numeric?: string; mono?: string };
  scalars: Record<string, string>;
  /** Google Fonts `family=` values, loaded only by the picker. */
  google: readonly string[];
  /** `@fontsource` packages a consumer would install. */
  fontsource: readonly string[];
}

const SANS_FALLBACK = "ui-sans-serif, system-ui, -apple-system, sans-serif";
const MONO_FALLBACK = "ui-monospace, SFMono-Regular, Menlo, monospace";
const SERIF_FALLBACK = "ui-serif, Georgia, Cambria, serif";

/** Each stack names the `@fontsource` variable family first and the Google Fonts family second. */
const INTER = `"Inter Variable", Inter, ${SANS_FALLBACK}`;
const INTER_TIGHT = `"Inter Tight Variable", "Inter Tight", ${SANS_FALLBACK}`;
const NEWSREADER = `"Newsreader Variable", Newsreader, ${SERIF_FALLBACK}`;
const PUBLIC_SANS = `"Public Sans Variable", "Public Sans", ${SANS_FALLBACK}`;
const PLEX_SANS = `"IBM Plex Sans", ${SANS_FALLBACK}`;
const PLEX_MONO = `"IBM Plex Mono", ${MONO_FALLBACK}`;
const INSTRUMENT = `"Instrument Sans Variable", "Instrument Sans", ${SANS_FALLBACK}`;
const GEIST = `"Geist Variable", Geist, ${SANS_FALLBACK}`;
const GEIST_MONO = `"Geist Mono Variable", "Geist Mono", ${MONO_FALLBACK}`;

/**
 * Every type candidate states all eight character values, so a theme reads the same whatever
 * the library's own defaults are. This is the sentence-case, semibold look most products start from.
 */
const SENTENCE_CASE_TYPE = {
  "weight-heading": "600",
  "tracking-heading": "normal",
  "scale-heading": "1",
  "weight-label": "500",
  "weight-strong": "600",
  "tracking-label": "normal",
  "case-label": "none",
  "scale-label": "1",
};

export const TYPES: Record<string, TypeSpec> = {
  inter: {
    fonts: { sans: INTER, display: INTER, label: INTER },
    scalars: SENTENCE_CASE_TYPE,
    google: ["Inter:wght@400..700"],
    fontsource: ["@fontsource-variable/inter"],
  },
  grotesk: {
    fonts: { sans: INTER_TIGHT, display: INTER_TIGHT, label: INTER_TIGHT },
    scalars: {
      "weight-heading": "700",
      "tracking-heading": "-0.035em",
      "scale-heading": "1.25",
      "weight-label": "600",
      "weight-strong": "700",
      "case-label": "uppercase",
      "tracking-label": "0.06em",
      "scale-label": "0.82",
    },
    google: ["Inter+Tight:wght@400..800"],
    fontsource: ["@fontsource-variable/inter-tight"],
  },
  serif: {
    fonts: { sans: PUBLIC_SANS, display: NEWSREADER, label: PUBLIC_SANS },
    scalars: {
      ...SENTENCE_CASE_TYPE,
      "weight-heading": "500",
      "tracking-heading": "-0.015em",
      "scale-heading": "1.45",
    },
    google: ["Newsreader:opsz,wght@6..72,400..700", "Public+Sans:wght@400..700"],
    fontsource: ["@fontsource-variable/newsreader", "@fontsource-variable/public-sans"],
  },
  mono: {
    fonts: {
      sans: PLEX_SANS,
      display: PLEX_MONO,
      label: PLEX_MONO,
      numeric: PLEX_MONO,
      mono: PLEX_MONO,
    },
    scalars: {
      ...SENTENCE_CASE_TYPE,
      "tracking-heading": "-0.01em",
      "scale-heading": "0.9",
      "scale-label": "0.9",
    },
    google: ["IBM+Plex+Sans:wght@400;500;600;700", "IBM+Plex+Mono:wght@400;500;600"],
    fontsource: ["@fontsource/ibm-plex-sans", "@fontsource/ibm-plex-mono"],
  },
  humanist: {
    fonts: { sans: INSTRUMENT, display: INSTRUMENT, label: INSTRUMENT },
    scalars: {
      ...SENTENCE_CASE_TYPE,
      "tracking-heading": "-0.02em",
      "scale-heading": "1.1",
      "weight-label": "600",
    },
    google: ["Instrument+Sans:wght@400..700"],
    fontsource: ["@fontsource-variable/instrument-sans"],
  },
  neutral: {
    fonts: { sans: GEIST, display: GEIST, label: GEIST, numeric: GEIST_MONO, mono: GEIST_MONO },
    scalars: {
      ...SENTENCE_CASE_TYPE,
      "tracking-heading": "-0.025em",
    },
    google: ["Geist:wght@400..700", "Geist+Mono:wght@400..600"],
    fontsource: ["@fontsource-variable/geist", "@fontsource-variable/geist-mono"],
  },
};

export const SHAPES: Record<string, Patch & { radius: string }> = {
  square: { radius: "0", scalars: { "radius-badge": "0" } },
  soft: { radius: "0.375rem", scalars: { "radius-badge": "var(--jp-radius-sm)" } },
  medium: { radius: "0.5rem", scalars: { "radius-badge": "var(--jp-radius-full)" } },
  round: {
    radius: "0.875rem",
    scalars: { "radius-button": "var(--jp-radius-full)", "radius-badge": "var(--jp-radius-full)" },
  },
};

export const DENSITIES: Record<string, number> = { dense: 0.8, standard: 1, airy: 1.2 };

/** `[hue, chroma multiplier]` of the accent ramp. The library default is 262, 1. */
export const ACCENTS: Record<string, { hue: number; chroma: number }> = {
  red: { hue: 27, chroma: 1 },
  orange: { hue: 48, chroma: 0.95 },
  green: { hue: 152, chroma: 0.8 },
  teal: { hue: 195, chroma: 0.8 },
  blue: { hue: 262, chroma: 1 },
  violet: { hue: 285, chroma: 0.9 },
};

type PatchFn = (palette: Palette) => Patch;

/**
 * How surfaces separate and how thick the lines are. Each candidate states the card fill and
 * shadow, so it does not depend on the library's own card defaults.
 */
export const STRUCTURES: Record<string, PatchFn> = {
  outline: (p) => ({
    colours: { "card-bg": p.surface },
    scalars: { "card-shadow": "none" },
  }),
  flat: (p) => ({
    colours: { "card-bg": p["bg-subtle"] },
    scalars: { "card-border-color": "transparent", "card-shadow": "none" },
  }),
  heavy: (p) => ({
    colours: { "border-strong": p.fg, "card-bg": p.surface },
    scalars: {
      "border-width-control": "2px",
      "card-border-width": "2px",
      "card-border-color": INK,
      "card-shadow": "none",
      "rule-width": "3px",
      "rule-color": INK,
      "indicator-width": "4px",
      "shadow-md": `0 0 0 2px ${INK}`,
      "shadow-lg": `0 0 0 2px ${INK}`,
    },
  }),
  layered: (p) => ({
    colours: { "card-bg": p["surface-raised"] },
    scalars: { "card-shadow": "var(--jp-shadow-md)" },
  }),
  ruled: (p) => ({
    colours: { "card-bg": p.surface },
    scalars: {
      "card-border-color": "var(--jp-color-border-strong)",
      "card-shadow": "none",
      "rule-color": "var(--jp-color-border-strong)",
      "rule-style": "dotted",
    },
  }),
};

/** The accent ramp as the primary colour: a coloured button, a tinted selection. */
const COLOURED_ACCENT: Record<string, Pair> = {
  accent: ["accent-600", "accent-500"],
  "accent-hover": ["accent-700", "accent-400"],
  "accent-fg": ["neutral-0", "neutral-950"],
  "accent-subtle": ["accent-100", "accent-900"],
  "accent-subtle-fg": ["accent-800", "accent-200"],
  "accent-text": ["accent-700", "accent-300"],
  "selected-bg": ["@accent-subtle", "@accent-subtle"],
  "selected-fg": ["@accent-subtle-fg", "@accent-subtle-fg"],
  "selected-indicator": ["@accent", "@accent"],
};

/** How loudly the accent speaks. Each candidate states every accent colour it uses. */
export const USES: Record<string, PatchFn> = {
  quiet: () => ({ colours: COLOURED_ACCENT }),
  bold: () => ({
    colours: {
      ...COLOURED_ACCENT,
      "card-bg": ["accent-100", "accent-900"],
      "panel-header-bg": ["@accent", "@accent"],
      "panel-header-fg": ["@accent-fg", "@accent-fg"],
      "panel-header-muted": ["@accent-fg", "@accent-fg"],
      "selected-bg": ["@accent", "@accent"],
      "selected-fg": ["@accent-fg", "@accent-fg"],
    },
    scalars: { "panel-header-pad-end": "var(--jp-space-4)" },
  }),
  signal: (p) => ({
    colours: {
      accent: p.fg,
      "accent-hover": p["fg-muted"],
      "accent-fg": p.bg,
      "accent-subtle": p["bg-muted"],
      "accent-subtle-fg": p.fg,
      "accent-text": p.fg,
      "selected-bg": p["bg-muted"],
      "selected-fg": ["accent-700", "accent-300"],
      "selected-indicator": ["accent-600", "accent-400"],
    },
  }),
};
