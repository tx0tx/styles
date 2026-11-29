import type { ThemeOptions } from "../theme/create-theme.ts";

/**
 * Ready-made themes as plain `createTheme` options. Pass one to `createTheme`, or spread it and
 * override what you want:
 *
 * @example
 * import { createTheme } from "@jplimack/styles/create-theme";
 * import { swiss } from "@jplimack/styles/themes";
 * const theme = createTheme({ ...swiss, name: "acme", radius: "0.25rem" });
 *
 * Each preset states every value it depends on (hues, radius, density, fonts, colours and
 * character tokens), so it keeps its look if the library's own defaults change. This module has
 * no runtime imports: it is safe in server code and does not load React or any optional peer.
 * Install the font packages listed in `fontPackages` and import their stylesheets.
 */

const SANS_FALLBACK = "ui-sans-serif, system-ui, -apple-system, sans-serif";
const SERIF_FALLBACK = "ui-serif, Georgia, Cambria, serif";
const MONO_FALLBACK = "ui-monospace, SFMono-Regular, Menlo, monospace";

/** Each stack names the `@fontsource` variable family first and the Google Fonts family second. */
const INTER = `"Inter Variable", Inter, ${SANS_FALLBACK}`;
const INTER_TIGHT = `"Inter Tight Variable", "Inter Tight", ${SANS_FALLBACK}`;
const NEWSREADER = `"Newsreader Variable", Newsreader, ${SERIF_FALLBACK}`;
const PUBLIC_SANS = `"Public Sans Variable", "Public Sans", ${SANS_FALLBACK}`;
const PLEX_SANS = `"IBM Plex Sans", ${SANS_FALLBACK}`;
const PLEX_MONO = `"IBM Plex Mono", ${MONO_FALLBACK}`;
const INSTRUMENT_SANS = `"Instrument Sans Variable", "Instrument Sans", ${SANS_FALLBACK}`;
const GEIST = `"Geist Variable", Geist, ${SANS_FALLBACK}`;
const GEIST_MONO = `"Geist Mono Variable", "Geist Mono", ${MONO_FALLBACK}`;

export const classic: ThemeOptions = {
  name: "classic",
  hues: {
    accent: { hue: 262, chroma: 1 },
  },
  radius: "0.5rem",
  density: 1,
  fonts: {
    sans: INTER,
    display: INTER,
    label: INTER,
  },
  tokens: {
    "color-bg": { light: "#ffffff", dark: "#111213" },
    "color-bg-subtle": { light: "#fafafb", dark: "#252629" },
    "color-bg-muted": { light: "#f2f3f5", dark: "#3b3d41" },
    "color-surface": { light: "#ffffff", dark: "#252629" },
    "color-surface-raised": { light: "#ffffff", dark: "#383a3e" },
    "color-fg": { light: "#111213", dark: "#fafafb" },
    "color-fg-muted": { light: "#6b6f75", dark: "#a7abb1" },
    "color-fg-subtle": { light: "#6b6f75", dark: "#a7abb1" },
    "color-border": { light: "#e3e5e7", dark: "#3b3d41" },
    "color-border-strong": "#888c93",
    "card-bg": { light: "#ffffff", dark: "#252629" },
    "color-accent": { light: "var(--jp-accent-600)", dark: "var(--jp-accent-500)" },
    "color-accent-hover": { light: "var(--jp-accent-700)", dark: "var(--jp-accent-400)" },
    "color-accent-fg": { light: "var(--jp-neutral-0)", dark: "var(--jp-neutral-950)" },
    "color-accent-subtle": { light: "var(--jp-accent-100)", dark: "var(--jp-accent-900)" },
    "color-accent-subtle-fg": { light: "var(--jp-accent-800)", dark: "var(--jp-accent-200)" },
    "color-accent-text": { light: "var(--jp-accent-700)", dark: "var(--jp-accent-300)" },
    "selected-bg": "var(--jp-color-accent-subtle)",
    "selected-fg": "var(--jp-color-accent-subtle-fg)",
    "selected-indicator": "var(--jp-color-accent)",
    "weight-heading": "600",
    "tracking-heading": "normal",
    "scale-heading": "1",
    "weight-label": "500",
    "weight-strong": "600",
    "tracking-label": "normal",
    "case-label": "none",
    "scale-label": "1",
    "radius-badge": "var(--jp-radius-full)",
    "card-shadow": "none",
  },
};

export const swiss: ThemeOptions = {
  name: "swiss",
  hues: {
    accent: { hue: 27, chroma: 1 },
  },
  radius: "0",
  density: 1,
  fonts: {
    sans: INTER_TIGHT,
    display: INTER_TIGHT,
    label: INTER_TIGHT,
  },
  tokens: {
    "color-bg": { light: "#ffffff", dark: "#0a0a0a" },
    "color-bg-subtle": { light: "#f5f5f5", dark: "#141414" },
    "color-bg-muted": { light: "#ebebeb", dark: "#1f1f1f" },
    "color-surface": { light: "#ffffff", dark: "#0a0a0a" },
    "color-surface-raised": { light: "#ffffff", dark: "#1a1a1a" },
    "color-fg": { light: "#0a0a0a", dark: "#f5f5f5" },
    "color-fg-muted": { light: "#4d4d4d", dark: "#a3a3a3" },
    "color-fg-subtle": { light: "#5c5c5c", dark: "#8f8f8f" },
    "color-border": { light: "#d9d9d9", dark: "#2a2a2a" },
    "color-border-strong": { light: "#0a0a0a", dark: "#f5f5f5" },
    "card-bg": { light: "#ffffff", dark: "#0a0a0a" },
    "color-accent": { light: "var(--jp-accent-600)", dark: "var(--jp-accent-500)" },
    "color-accent-hover": { light: "var(--jp-accent-700)", dark: "var(--jp-accent-400)" },
    "color-accent-fg": { light: "var(--jp-neutral-0)", dark: "var(--jp-neutral-950)" },
    "color-accent-subtle": { light: "var(--jp-accent-100)", dark: "var(--jp-accent-900)" },
    "color-accent-subtle-fg": { light: "var(--jp-accent-800)", dark: "var(--jp-accent-200)" },
    "color-accent-text": { light: "var(--jp-accent-700)", dark: "var(--jp-accent-300)" },
    "selected-bg": "var(--jp-color-accent-subtle)",
    "selected-fg": "var(--jp-color-accent-subtle-fg)",
    "selected-indicator": "var(--jp-color-accent)",
    "weight-heading": "700",
    "tracking-heading": "-0.035em",
    "scale-heading": "1.25",
    "weight-label": "600",
    "weight-strong": "700",
    "case-label": "uppercase",
    "tracking-label": "0.06em",
    "scale-label": "0.82",
    "radius-badge": "0",
    "border-width-control": "2px",
    "card-border-width": "2px",
    "card-border-color": "var(--jp-color-fg)",
    "card-shadow": "none",
    "rule-width": "3px",
    "rule-color": "var(--jp-color-fg)",
    "indicator-width": "4px",
    "shadow-md": "0 0 0 2px var(--jp-color-fg)",
    "shadow-lg": "0 0 0 2px var(--jp-color-fg)",
  },
};

export const midnight: ThemeOptions = {
  name: "midnight",
  hues: {
    accent: { hue: 285, chroma: 0.9 },
  },
  radius: "0.375rem",
  density: 1,
  fonts: {
    sans: GEIST,
    display: GEIST,
    label: GEIST,
    numeric: GEIST_MONO,
    mono: GEIST_MONO,
  },
  tokens: {
    "color-bg": { light: "#f6f8fc", dark: "#080c14" },
    "color-bg-subtle": { light: "#ecf0f8", dark: "#0e1420" },
    "color-bg-muted": { light: "#e0e6f2", dark: "#172033" },
    "color-surface": { light: "#ffffff", dark: "#0e1524" },
    "color-surface-raised": { light: "#ffffff", dark: "#182138" },
    "color-fg": { light: "#0b1220", dark: "#e8edf7" },
    "color-fg-muted": { light: "#434d66", dark: "#9ca8c2" },
    "color-fg-subtle": { light: "#566079", dark: "#8592ae" },
    "color-border": { light: "#d3dbea", dark: "#1f2a42" },
    "color-border-strong": { light: "#677390", dark: "#62719a" },
    "card-bg": { light: "#ffffff", dark: "#182138" },
    "color-accent": { light: "var(--jp-accent-600)", dark: "var(--jp-accent-500)" },
    "color-accent-hover": { light: "var(--jp-accent-700)", dark: "var(--jp-accent-400)" },
    "color-accent-fg": { light: "var(--jp-neutral-0)", dark: "var(--jp-neutral-950)" },
    "color-accent-subtle": { light: "var(--jp-accent-100)", dark: "var(--jp-accent-900)" },
    "color-accent-subtle-fg": { light: "var(--jp-accent-800)", dark: "var(--jp-accent-200)" },
    "color-accent-text": { light: "var(--jp-accent-700)", dark: "var(--jp-accent-300)" },
    "selected-bg": "var(--jp-color-accent-subtle)",
    "selected-fg": "var(--jp-color-accent-subtle-fg)",
    "selected-indicator": "var(--jp-color-accent)",
    "weight-heading": "600",
    "tracking-heading": "-0.025em",
    "scale-heading": "1",
    "weight-label": "500",
    "weight-strong": "600",
    "tracking-label": "normal",
    "case-label": "none",
    "scale-label": "1",
    "radius-badge": "var(--jp-radius-sm)",
    "card-shadow": "var(--jp-shadow-md)",
  },
};

export const editorial: ThemeOptions = {
  name: "editorial",
  hues: {
    accent: { hue: 262, chroma: 1 },
  },
  radius: "0",
  density: 1.2,
  fonts: {
    sans: PUBLIC_SANS,
    display: NEWSREADER,
    label: PUBLIC_SANS,
  },
  tokens: {
    "color-bg": { light: "#faf6ee", dark: "#1b1612" },
    "color-bg-subtle": { light: "#f2ebdd", dark: "#231d17" },
    "color-bg-muted": { light: "#e8dcc8", dark: "#2e261e" },
    "color-surface": { light: "#fffdf8", dark: "#241e18" },
    "color-surface-raised": { light: "#ffffff", dark: "#2f271f" },
    "color-fg": { light: "#231c14", dark: "#f4ecde" },
    "color-fg-muted": { light: "#554a3b", dark: "#bcaf9a" },
    "color-fg-subtle": { light: "#65584a", dark: "#a09480" },
    "color-border": { light: "#dccfb8", dark: "#3a3026" },
    "color-border-strong": { light: "#7f7050", dark: "#8d7e69" },
    "card-bg": { light: "#f2ebdd", dark: "#231d17" },
    "color-accent": { light: "var(--jp-accent-600)", dark: "var(--jp-accent-500)" },
    "color-accent-hover": { light: "var(--jp-accent-700)", dark: "var(--jp-accent-400)" },
    "color-accent-fg": { light: "var(--jp-neutral-0)", dark: "var(--jp-neutral-950)" },
    "color-accent-subtle": { light: "var(--jp-accent-100)", dark: "var(--jp-accent-900)" },
    "color-accent-subtle-fg": { light: "var(--jp-accent-800)", dark: "var(--jp-accent-200)" },
    "color-accent-text": { light: "var(--jp-accent-700)", dark: "var(--jp-accent-300)" },
    "selected-bg": "var(--jp-color-accent-subtle)",
    "selected-fg": "var(--jp-color-accent-subtle-fg)",
    "selected-indicator": "var(--jp-color-accent)",
    "weight-heading": "500",
    "tracking-heading": "-0.015em",
    "scale-heading": "1.45",
    "weight-label": "500",
    "weight-strong": "600",
    "tracking-label": "normal",
    "case-label": "none",
    "scale-label": "1",
    "radius-badge": "0",
    "card-border-color": "transparent",
    "card-shadow": "none",
  },
};

export const terminal: ThemeOptions = {
  name: "terminal",
  hues: {
    accent: { hue: 152, chroma: 0.8 },
  },
  radius: "0",
  density: 0.8,
  fonts: {
    sans: PLEX_SANS,
    display: PLEX_MONO,
    label: PLEX_MONO,
    numeric: PLEX_MONO,
    mono: PLEX_MONO,
  },
  tokens: {
    "color-bg": { light: "#f1f1ef", dark: "#000000" },
    "color-bg-subtle": { light: "#e8e8e5", dark: "#0b0b0b" },
    "color-bg-muted": { light: "#dcdcd8", dark: "#181818" },
    "color-surface": { light: "#f9f9f7", dark: "#0d0d0d" },
    "color-surface-raised": { light: "#ffffff", dark: "#171717" },
    "color-fg": { light: "#0c0c0c", dark: "#f2f2f0" },
    "color-fg-muted": { light: "#474745", dark: "#a1a19d" },
    "color-fg-subtle": { light: "#575755", dark: "#9b9b97" },
    "color-border": { light: "#c8c8c3", dark: "#2b2b29" },
    "color-border-strong": { light: "#686864", dark: "#7d7d79" },
    "card-bg": { light: "#f9f9f7", dark: "#0d0d0d" },
    "color-accent": { light: "#0c0c0c", dark: "#f2f2f0" },
    "color-accent-hover": { light: "#474745", dark: "#a1a19d" },
    "color-accent-fg": { light: "#f1f1ef", dark: "#000000" },
    "color-accent-subtle": { light: "#dcdcd8", dark: "#181818" },
    "color-accent-subtle-fg": { light: "#0c0c0c", dark: "#f2f2f0" },
    "color-accent-text": { light: "#0c0c0c", dark: "#f2f2f0" },
    "selected-bg": { light: "#dcdcd8", dark: "#181818" },
    "selected-fg": { light: "var(--jp-accent-700)", dark: "var(--jp-accent-300)" },
    "selected-indicator": { light: "var(--jp-accent-600)", dark: "var(--jp-accent-400)" },
    "weight-heading": "600",
    "tracking-heading": "-0.01em",
    "scale-heading": "0.9",
    "weight-label": "500",
    "weight-strong": "600",
    "tracking-label": "normal",
    "case-label": "none",
    "scale-label": "0.9",
    "radius-badge": "0",
    "card-border-color": "var(--jp-color-border-strong)",
    "card-shadow": "none",
    "rule-color": "var(--jp-color-border-strong)",
    "rule-style": "dotted",
  },
};

export const signal: ThemeOptions = {
  name: "signal",
  hues: {
    accent: { hue: 48, chroma: 0.95 },
  },
  radius: "0.875rem",
  density: 1.2,
  fonts: {
    sans: GEIST,
    display: GEIST,
    label: GEIST,
    numeric: GEIST_MONO,
    mono: GEIST_MONO,
  },
  tokens: {
    "color-bg": { light: "#ffffff", dark: "#0a0a0a" },
    "color-bg-subtle": { light: "#f5f5f5", dark: "#141414" },
    "color-bg-muted": { light: "#ebebeb", dark: "#1f1f1f" },
    "color-surface": { light: "#ffffff", dark: "#0a0a0a" },
    "color-surface-raised": { light: "#ffffff", dark: "#1a1a1a" },
    "color-fg": { light: "#0a0a0a", dark: "#f5f5f5" },
    "color-fg-muted": { light: "#4d4d4d", dark: "#a3a3a3" },
    "color-fg-subtle": { light: "#5c5c5c", dark: "#8f8f8f" },
    "color-border": { light: "#d9d9d9", dark: "#2a2a2a" },
    "color-border-strong": { light: "#757575", dark: "#737373" },
    "card-bg": { light: "#f5f5f5", dark: "#141414" },
    "color-accent": { light: "#0a0a0a", dark: "#f5f5f5" },
    "color-accent-hover": { light: "#4d4d4d", dark: "#a3a3a3" },
    "color-accent-fg": { light: "#ffffff", dark: "#0a0a0a" },
    "color-accent-subtle": { light: "#ebebeb", dark: "#1f1f1f" },
    "color-accent-subtle-fg": { light: "#0a0a0a", dark: "#f5f5f5" },
    "color-accent-text": { light: "#0a0a0a", dark: "#f5f5f5" },
    "selected-bg": { light: "#ebebeb", dark: "#1f1f1f" },
    "selected-fg": { light: "var(--jp-accent-700)", dark: "var(--jp-accent-300)" },
    "selected-indicator": { light: "var(--jp-accent-600)", dark: "var(--jp-accent-400)" },
    "weight-heading": "600",
    "tracking-heading": "-0.025em",
    "scale-heading": "1",
    "weight-label": "500",
    "weight-strong": "600",
    "tracking-label": "normal",
    "case-label": "none",
    "scale-label": "1",
    "radius-button": "var(--jp-radius-full)",
    "radius-badge": "var(--jp-radius-full)",
    "card-border-color": "transparent",
    "card-shadow": "none",
  },
};

export const studio: ThemeOptions = {
  name: "studio",
  hues: {
    accent: { hue: 195, chroma: 0.8 },
  },
  radius: "0.875rem",
  density: 1,
  fonts: {
    sans: INSTRUMENT_SANS,
    display: INSTRUMENT_SANS,
    label: INSTRUMENT_SANS,
  },
  tokens: {
    "color-bg": { light: "#faf6ee", dark: "#1b1612" },
    "color-bg-subtle": { light: "#f2ebdd", dark: "#231d17" },
    "color-bg-muted": { light: "#e8dcc8", dark: "#2e261e" },
    "color-surface": { light: "#fffdf8", dark: "#241e18" },
    "color-surface-raised": { light: "#ffffff", dark: "#2f271f" },
    "color-fg": { light: "#231c14", dark: "#f4ecde" },
    "color-fg-muted": { light: "#554a3b", dark: "#bcaf9a" },
    "color-fg-subtle": { light: "#65584a", dark: "#a09480" },
    "color-border": { light: "#dccfb8", dark: "#3a3026" },
    "color-border-strong": { light: "#7f7050", dark: "#8d7e69" },
    "card-bg": { light: "var(--jp-accent-100)", dark: "var(--jp-accent-900)" },
    "color-accent": { light: "var(--jp-accent-600)", dark: "var(--jp-accent-500)" },
    "color-accent-hover": { light: "var(--jp-accent-700)", dark: "var(--jp-accent-400)" },
    "color-accent-fg": { light: "var(--jp-neutral-0)", dark: "var(--jp-neutral-950)" },
    "color-accent-subtle": { light: "var(--jp-accent-100)", dark: "var(--jp-accent-900)" },
    "color-accent-subtle-fg": { light: "var(--jp-accent-800)", dark: "var(--jp-accent-200)" },
    "color-accent-text": { light: "var(--jp-accent-700)", dark: "var(--jp-accent-300)" },
    "selected-bg": "var(--jp-color-accent)",
    "selected-fg": "var(--jp-color-accent-fg)",
    "selected-indicator": "var(--jp-color-accent)",
    "panel-header-bg": "var(--jp-color-accent)",
    "panel-header-fg": "var(--jp-color-accent-fg)",
    "panel-header-muted": "var(--jp-color-accent-fg)",
    "weight-heading": "600",
    "tracking-heading": "-0.02em",
    "scale-heading": "1.1",
    "weight-label": "600",
    "weight-strong": "600",
    "tracking-label": "normal",
    "case-label": "none",
    "scale-label": "1",
    "radius-button": "var(--jp-radius-full)",
    "radius-badge": "var(--jp-radius-full)",
    "card-shadow": "var(--jp-shadow-md)",
    "panel-header-pad-end": "var(--jp-space-4)",
  },
};

export interface ThemePreset {
  id: PresetId;
  name: string;
  tagline: string;
  /** Why the choices in this preset belong together. */
  rationale: string;
  /** Pass to `createTheme`. */
  options: ThemeOptions;
  /** npm packages whose fonts the preset names. Install them and import their stylesheets. */
  fontPackages: readonly string[];
}

export const PRESET_IDS = [
  "classic",
  "swiss",
  "midnight",
  "editorial",
  "terminal",
  "signal",
  "studio",
] as const;
export type PresetId = (typeof PRESET_IDS)[number];

export const themePresets: Record<PresetId, ThemePreset> = {
  classic: {
    id: "classic",
    name: "Classic",
    tagline: "The pre-1.0 default: white and graphite, a blue accent, Inter.",
    rationale:
      "Cool neutrals, 8 px corners, hairline outlined cards with no shadow, and a solid blue main action. Sentence-case Inter at semibold keeps it neutral enough for most products; the accent is also the primary colour, so the button, links and selection all share one blue.",
    options: classic,
    fontPackages: ["@fontsource-variable/inter"],
  },
  swiss: {
    id: "swiss",
    name: "Swiss",
    tagline: "White, black ink, one red. Heavy type and thick rules.",
    rationale:
      "Inter Tight in bold with tight tracking and small uppercase labels gives the page a poster voice. Square corners, 2 px ink borders and 3 px rules do the structuring; red appears only on the main action and the current item.",
    options: swiss,
    fontPackages: ["@fontsource-variable/inter-tight"],
  },
  midnight: {
    id: "midnight",
    name: "Midnight",
    tagline: "Blue-black product UI. Layered panels, one violet.",
    rationale:
      "Geist is exact and recedes, which suits a tool that lives on screen all day. Raised panels with hairlines read as depth without effects, and the violet is the only chroma in a blue-black field.",
    options: midnight,
    fontPackages: ["@fontsource-variable/geist", "@fontsource-variable/geist-mono"],
  },
  editorial: {
    id: "editorial",
    name: "Editorial",
    tagline: "Ivory page, large serif headings, quiet flat surfaces.",
    rationale:
      "Newsreader at a 1.45 scale puts the weight in the headline while Public Sans keeps controls plain. Flat tonal panels, square corners and roomy spacing leave the words as the only loud thing on the page.",
    options: editorial,
    fontPackages: ["@fontsource-variable/newsreader", "@fontsource-variable/public-sans"],
  },
  terminal: {
    id: "terminal",
    name: "Terminal",
    tagline: "Dense, mono-forward, square. Ink and one green signal.",
    rationale:
      "IBM Plex Mono carries headings, labels and every figure, so columns align without effort. Strong 1 px borders, dotted dividers and short controls pack in information; green marks only focus and selection.",
    options: terminal,
    fontPackages: ["@fontsource/ibm-plex-sans", "@fontsource/ibm-plex-mono"],
  },
  signal: {
    id: "signal",
    name: "Signal",
    tagline: "White, grey panels, black pills. Orange only for state.",
    rationale:
      "Ink buttons on tonal flat panels keep the screen almost colourless, so the one orange that appears on focus and selection is read as meaning. Geist Mono figures and pill controls give it an instrument feel.",
    options: signal,
    fontPackages: ["@fontsource-variable/geist", "@fontsource-variable/geist-mono"],
  },
  studio: {
    id: "studio",
    name: "Studio",
    tagline: "Warm paper, teal colour fields, soft shapes.",
    rationale:
      "Instrument Sans is friendly without turning childish. Tinted cards and a solid teal header band give the page confident blocks of colour, and round shapes with raised panels keep it approachable.",
    options: studio,
    fontPackages: ["@fontsource-variable/instrument-sans"],
  },
};
