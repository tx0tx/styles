import type { TokenName } from "@jplimack/styles/tokens";

/** A ramp reference such as `neutral-100`; resolved per scheme into a `light-dark()` pair. */
export type RampRef =
  `${"neutral" | "accent" | "success" | "warning" | "danger" | "info"}-${number}`;
export type SchemePair = readonly [light: RampRef, dark: RampRef];
export type ColourOverrides = Partial<Record<TokenName, SchemePair>>;
export type ScalarOverrides = Partial<Record<TokenName, string>>;

export const AXIS_IDS = [
  "pairing",
  "neutral",
  "accent",
  "radius",
  "density",
  "elevation",
  "surface",
] as const;
export type AxisId = (typeof AXIS_IDS)[number];

/** One choice per axis. Every theme the picker can express is a `Picks`. */
export type Picks = Record<AxisId, string>;

export interface Candidate {
  id: string;
  label: string;
  detail: string;
}

export interface Axis {
  id: AxisId;
  /** Short name used in the progress list and the summary. */
  title: string;
  /** The question each match asks. */
  question: string;
  candidates: readonly Candidate[];
}

export const AXES: readonly Axis[] = [
  {
    id: "pairing",
    title: "Typeface",
    question: "Which typeface reads better?",
    candidates: [
      { id: "inter", label: "Inter", detail: "The library default. Neutral and very legible." },
      { id: "geist", label: "Geist", detail: "Geist with Geist Mono. Exact, a little technical." },
      {
        id: "plex",
        label: "IBM Plex Sans",
        detail: "Plex Sans with Plex Mono. Figures set in mono.",
      },
      {
        id: "source-serif",
        label: "Source Serif 4",
        detail: "Serif headings over Public Sans. Editorial.",
      },
      {
        id: "instrument",
        label: "Instrument Sans",
        detail: "Humanist and slightly narrow. Friendly without being soft.",
      },
    ],
  },
  {
    id: "neutral",
    title: "Neutrals",
    question: "Which temperature of grey?",
    candidates: [
      { id: "cool", label: "Cool", detail: "Slate-blue greys." },
      { id: "neutral", label: "Neutral", detail: "Almost no tint." },
      { id: "warm", label: "Warm", detail: "Stone greys with a trace of yellow." },
    ],
  },
  {
    id: "accent",
    title: "Accent",
    question: "Which accent?",
    candidates: [
      { id: "blue", label: "Blue", detail: "The library default." },
      { id: "indigo", label: "Indigo", detail: "Violet-leaning, held back." },
      { id: "green", label: "Green", detail: "A deep, calm green." },
      { id: "ink", label: "Ink", detail: "No hue. Colour is left to status." },
    ],
  },
  {
    id: "radius",
    title: "Corners",
    question: "Which corners?",
    candidates: [
      { id: "square", label: "Square", detail: "2 px base radius." },
      { id: "crisp", label: "Crisp", detail: "6 px base radius." },
      { id: "medium", label: "Medium", detail: "8 px base radius. The default." },
      { id: "round", label: "Round", detail: "14 px base radius." },
    ],
  },
  {
    id: "density",
    title: "Density",
    question: "How much room?",
    candidates: [
      { id: "dense", label: "Dense", detail: "Controls 15% shorter, tighter cards." },
      { id: "regular", label: "Regular", detail: "The default." },
      { id: "roomy", label: "Roomy", detail: "Controls 10% taller, looser cards." },
    ],
  },
  {
    id: "elevation",
    title: "Elevation",
    question: "How do surfaces separate?",
    candidates: [
      { id: "hairline", label: "Hairlines", detail: "1 px borders, no blur." },
      { id: "soft", label: "Soft shadows", detail: "Borderless cards lifted by a shadow." },
      { id: "flat", label: "Flat", detail: "Tonal fills, no borders, no shadows." },
    ],
  },
  {
    id: "surface",
    title: "Surface",
    question: "Which page surface?",
    candidates: [
      { id: "white", label: "White", detail: "Page and cards share one colour." },
      { id: "paper", label: "Paper", detail: "A tinted page with lighter cards." },
      { id: "tinted", label: "Tinted", detail: "A darker page and recessed panels." },
    ],
  },
];

export function findAxis(id: AxisId): Axis {
  const axis = AXES.find((candidate) => candidate.id === id);
  if (!axis) throw new Error(`unknown axis "${id}"`);
  return axis;
}

export function findCandidate(axis: AxisId, id: string): Candidate {
  const candidate = findAxis(axis).candidates.find((entry) => entry.id === id);
  if (!candidate) throw new Error(`unknown ${axis} candidate "${id}"`);
  return candidate;
}

export interface PairingSpec {
  fonts: { sans?: string; display?: string; mono?: string };
  /** Google Fonts `family=` values, loaded only by the picker. */
  google: readonly string[];
  /** Figures are set in the mono face. */
  monoFigures: boolean;
  /** `@fontsource` packages a consumer would install. */
  fontsource: readonly string[];
}

const SANS_FALLBACK = "ui-sans-serif, system-ui, -apple-system, sans-serif";
const MONO_FALLBACK = "ui-monospace, SFMono-Regular, Menlo, monospace";
const SERIF_FALLBACK = "ui-serif, Georgia, Cambria, serif";

export const PAIRINGS: Record<string, PairingSpec> = {
  inter: { fonts: {}, google: [], monoFigures: false, fontsource: [] },
  geist: {
    fonts: {
      sans: `'Geist', ${SANS_FALLBACK}`,
      mono: `'Geist Mono', ${MONO_FALLBACK}`,
    },
    google: ["Geist:wght@400..700", "Geist+Mono:wght@400..600"],
    monoFigures: false,
    fontsource: ["@fontsource-variable/geist", "@fontsource-variable/geist-mono"],
  },
  plex: {
    fonts: {
      sans: `'IBM Plex Sans', ${SANS_FALLBACK}`,
      mono: `'IBM Plex Mono', ${MONO_FALLBACK}`,
    },
    google: ["IBM+Plex+Sans:wght@400;500;600;700", "IBM+Plex+Mono:wght@400;500;600"],
    monoFigures: true,
    fontsource: ["@fontsource/ibm-plex-sans", "@fontsource/ibm-plex-mono"],
  },
  "source-serif": {
    fonts: {
      sans: `'Public Sans', ${SANS_FALLBACK}`,
      display: `'Source Serif 4', ${SERIF_FALLBACK}`,
    },
    google: ["Source+Serif+4:opsz,wght@8..60,400..700", "Public+Sans:wght@400..700"],
    monoFigures: false,
    fontsource: ["@fontsource-variable/source-serif-4", "@fontsource-variable/public-sans"],
  },
  instrument: {
    fonts: { sans: `'Instrument Sans', ${SANS_FALLBACK}` },
    google: ["Instrument+Sans:wght@400..700"],
    monoFigures: false,
    fontsource: ["@fontsource-variable/instrument-sans"],
  },
};

export interface HueSpec {
  hue: number;
  chroma: number;
}

/** Neutral hue and chroma multiplier. The library default is hue 260, chroma 0.06. */
export const NEUTRALS: Record<string, HueSpec> = {
  cool: { hue: 252, chroma: 0.18 },
  neutral: { hue: 260, chroma: 0.06 },
  warm: { hue: 78, chroma: 0.17 },
};

export interface AccentSpec {
  hue: HueSpec;
  /** Extra token overrides, for an accent that is not a hue. */
  tokens: ColourOverrides;
}

export const ACCENTS: Record<string, AccentSpec> = {
  blue: { hue: { hue: 262, chroma: 1 }, tokens: {} },
  indigo: { hue: { hue: 280, chroma: 0.85 }, tokens: {} },
  green: { hue: { hue: 160, chroma: 0.72 }, tokens: {} },
  ink: {
    hue: { hue: 262, chroma: 1 },
    tokens: {
      "color-accent": ["neutral-900", "neutral-50"],
      "color-accent-hover": ["neutral-700", "neutral-200"],
      "color-accent-fg": ["neutral-0", "neutral-950"],
      "color-accent-subtle": ["neutral-100", "neutral-800"],
      "color-accent-subtle-fg": ["neutral-800", "neutral-100"],
      "color-accent-text": ["neutral-900", "neutral-100"],
      "color-ring": ["neutral-700", "neutral-300"],
    },
  },
};

export const RADII: Record<string, string> = {
  square: "0.125rem",
  crisp: "0.375rem",
  medium: "0.5rem",
  round: "0.875rem",
};

export const DENSITIES: Record<string, number> = { dense: 0.85, regular: 1, roomy: 1.1 };

export const ELEVATIONS: Record<string, ScalarOverrides> = {
  hairline: {
    "shadow-sm": "none",
    "shadow-md": "0 0 0 1px var(--jp-color-border-strong)",
    "shadow-lg": "0 0 0 1px var(--jp-color-border-strong)",
  },
  soft: {},
  flat: {
    "shadow-sm": "none",
    "shadow-md": "0 0 0 1px var(--jp-color-border)",
    "shadow-lg": "0 0 0 1px var(--jp-color-border)",
  },
};

export const SURFACES: Record<string, ColourOverrides> = {
  white: {},
  paper: {
    "color-bg": ["neutral-50", "neutral-950"],
    "color-bg-subtle": ["neutral-100", "neutral-900"],
  },
  tinted: {
    "color-bg": ["neutral-100", "neutral-900"],
    "color-bg-subtle": ["neutral-200", "neutral-950"],
    "color-bg-muted": ["neutral-200", "neutral-700"],
    "color-surface": ["neutral-50", "neutral-800"],
    "color-fg-muted": ["neutral-700", "neutral-300"],
    "color-border": ["neutral-300", "neutral-700"],
  },
};

/**
 * Applied to every theme. The default `border-strong` (neutral-400) is 2.3:1 on white, short of
 * the 3:1 WCAG asks of a control boundary, and the default focus ring is 3.4:1 on white and
 * dips below 3:1 on tinted pages.
 */
export const BASELINE_TOKENS: ColourOverrides = {
  "color-border-strong": ["neutral-500", "neutral-500"],
  "color-ring": ["accent-600", "accent-400"],
};

export const BASE_ID = "base";
export const PRESET_IDS = ["precise", "editorial", "instrument", "warm"] as const;
export type PresetId = (typeof PRESET_IDS)[number];
export type BaseId = typeof BASE_ID | PresetId;

export const BASE_PICKS: Picks = {
  pairing: "inter",
  neutral: "neutral",
  accent: "blue",
  radius: "medium",
  density: "regular",
  elevation: "hairline",
  surface: "white",
};

export interface Preset {
  id: PresetId;
  name: string;
  tagline: string;
  /** Why this preset's choices belong together. */
  rationale: string;
  picks: Picks;
}

export const PRESETS: Record<PresetId, Preset> = {
  precise: {
    id: "precise",
    name: "Precise",
    tagline: "Quiet and exact. Cool greys, hairlines, one indigo.",
    rationale:
      "Geist has the even colour and tight metrics of a tool built by engineers. Cool greys and a held-back indigo stay out of the way, and hairlines separate surfaces without adding weight.",
    picks: {
      pairing: "geist",
      neutral: "cool",
      accent: "indigo",
      radius: "crisp",
      density: "regular",
      elevation: "hairline",
      surface: "white",
    },
  },
  editorial: {
    id: "editorial",
    name: "Editorial",
    tagline: "Typographic. Serif headings, wide margins, flat surfaces.",
    rationale:
      "Source Serif 4 gives headings an authored voice while Public Sans keeps controls plain. Roomy spacing and flat tonal surfaces let the type do the work, so nothing competes with the words.",
    picks: {
      pairing: "source-serif",
      neutral: "neutral",
      accent: "blue",
      radius: "medium",
      density: "roomy",
      elevation: "flat",
      surface: "paper",
    },
  },
  instrument: {
    id: "instrument",
    name: "Instrument",
    tagline: "Dense and tonal. Mono figures, colour only for status.",
    rationale:
      "IBM Plex Sans with Plex Mono figures reads like a gauge. Square corners, short controls and recessed panels pack information in, and an ink accent leaves colour free to mean success, warning or failure.",
    picks: {
      pairing: "plex",
      neutral: "neutral",
      accent: "ink",
      radius: "square",
      density: "dense",
      elevation: "hairline",
      surface: "tinted",
    },
  },
  warm: {
    id: "warm",
    name: "Warm",
    tagline: "Crafted and friendly. Paper tones, round corners, deep green.",
    rationale:
      "Instrument Sans has a humanist warmth without turning childish. Stone greys on a paper page, generous corners, soft shadows and a deep green accent feel hand-finished rather than engineered.",
    picks: {
      pairing: "instrument",
      neutral: "warm",
      accent: "green",
      radius: "round",
      density: "roomy",
      elevation: "soft",
      surface: "paper",
    },
  },
};

export function isBaseId(value: string): value is BaseId {
  return value === BASE_ID || (PRESET_IDS as readonly string[]).includes(value);
}

export function picksFor(base: BaseId): Picks {
  return base === BASE_ID ? BASE_PICKS : PRESETS[base].picks;
}
