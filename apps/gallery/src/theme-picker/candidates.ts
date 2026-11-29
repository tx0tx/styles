import { themePresets } from "@jplimack/styles/themes";

export const AXIS_IDS = [
  "mood",
  "type",
  "shape",
  "structure",
  "accentUse",
  "density",
  "accent",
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
    id: "mood",
    title: "Mood",
    question: "Which mood?",
    candidates: [
      { id: "paper", label: "Ink on paper", detail: "White page, black ink. Nothing else." },
      { id: "midnight", label: "Midnight", detail: "Blue-black product UI with crisp lines." },
      { id: "mono", label: "Monochrome", detail: "Grey-black and off-white. Colour is rationed." },
      {
        id: "warm",
        label: "Warm colour field",
        detail: "Ivory and umber. Room for colour fields. The library default.",
      },
      { id: "cool", label: "Cool grey", detail: "White and graphite with a faint blue cast." },
    ],
  },
  {
    id: "type",
    title: "Type",
    question: "Which type personality?",
    candidates: [
      {
        id: "grotesk",
        label: "Heavy grotesk",
        detail: "Inter Tight. Tight, bold, uppercase labels. The library default.",
      },
      {
        id: "serif",
        label: "Editorial serif",
        detail: "Newsreader headings, large scale, Public Sans controls.",
      },
      {
        id: "mono",
        label: "Mono-forward",
        detail: "IBM Plex Mono for headings, labels and figures.",
      },
      {
        id: "humanist",
        label: "Humanist sans",
        detail: "Instrument Sans. Friendly, slightly narrow.",
      },
      {
        id: "neutral",
        label: "Neutral sans",
        detail: "Geist with Geist Mono figures. Exact and quiet.",
      },
      {
        id: "inter",
        label: "Inter",
        detail: "Inter in sentence case, semibold headings. The pre-1.0 default.",
      },
    ],
  },
  {
    id: "shape",
    title: "Shape",
    question: "Which shape?",
    candidates: [
      { id: "square", label: "Square", detail: "No rounding anywhere." },
      { id: "soft", label: "Soft", detail: "6 px corners. Crisp but kind. The library default." },
      { id: "round", label: "Round", detail: "14 px corners, pill buttons and badges." },
      { id: "medium", label: "Medium", detail: "8 px corners with pill badges." },
    ],
  },
  {
    id: "structure",
    title: "Structure",
    question: "How do surfaces separate?",
    candidates: [
      { id: "flat", label: "Flat", detail: "Tonal fills, no borders, no shadows." },
      { id: "heavy", label: "Heavy rules", detail: "2 px ink borders and 3 px rules." },
      {
        id: "layered",
        label: "Layered",
        detail: "Raised cards with a hairline and a shadow. The library default.",
      },
      { id: "ruled", label: "Ruled", detail: "Strong 1 px borders and dotted row dividers." },
      { id: "outline", label: "Outlined", detail: "Hairline borders on plain cards, no shadow." },
    ],
  },
  {
    id: "accentUse",
    title: "Accent use",
    question: "How loud is the accent?",
    candidates: [
      {
        id: "quiet",
        label: "Quiet",
        detail: "Solid on the main action, tint on selection, nothing else.",
      },
      {
        id: "bold",
        label: "Colour fields",
        detail: "Tinted cards, solid header bands, solid selection.",
      },
      {
        id: "signal",
        label: "Signal only",
        detail:
          "Buttons are ink. The accent marks state: focus and selection. The library default.",
      },
    ],
  },
  {
    id: "density",
    title: "Density",
    question: "How much room?",
    candidates: [
      {
        id: "dense",
        label: "Dense",
        detail: "Controls 20% shorter (2 rem), tight rows and cards. The library default.",
      },
      { id: "standard", label: "Standard", detail: "Controls 2.5 rem tall, the pre-1.0 size." },
      { id: "airy", label: "Airy", detail: "Controls 20% taller, loose rows and cards." },
    ],
  },
  {
    id: "accent",
    title: "Accent colour",
    question: "Which accent colour?",
    candidates: [
      { id: "red", label: "Red", detail: "A clear signal red." },
      { id: "orange", label: "Orange", detail: "Vermilion, burnt in light mode." },
      { id: "green", label: "Green", detail: "A deep, calm green." },
      {
        id: "teal",
        label: "Teal",
        detail: "Blue-green, sea rather than sky. The library default.",
      },
      { id: "blue", label: "Blue", detail: "A confident mid blue." },
      { id: "violet", label: "Violet", detail: "Blue-leaning purple." },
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

export const BASE_ID = "base";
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
export type BaseId = typeof BASE_ID | PresetId;

/** The library's default look expressed in the picker's seven choices. */
export const BASE_PICKS: Picks = {
  mood: "warm",
  type: "grotesk",
  shape: "soft",
  structure: "layered",
  accentUse: "signal",
  density: "dense",
  accent: "teal",
};

/**
 * Each library preset in the picker's vocabulary: how to reach it, so a round can start from it.
 * The presets themselves live in `@jplimack/styles/themes`; a test keeps these in step.
 */
export const PRESET_PICKS: Record<PresetId, Picks> = {
  classic: {
    mood: "cool",
    type: "inter",
    shape: "medium",
    structure: "outline",
    accentUse: "quiet",
    density: "standard",
    accent: "blue",
  },
  swiss: {
    mood: "paper",
    type: "grotesk",
    shape: "square",
    structure: "heavy",
    accentUse: "quiet",
    density: "standard",
    accent: "red",
  },
  midnight: {
    mood: "midnight",
    type: "neutral",
    shape: "soft",
    structure: "layered",
    accentUse: "quiet",
    density: "standard",
    accent: "violet",
  },
  editorial: {
    mood: "warm",
    type: "serif",
    shape: "square",
    structure: "flat",
    accentUse: "quiet",
    density: "airy",
    accent: "blue",
  },
  terminal: {
    mood: "mono",
    type: "mono",
    shape: "square",
    structure: "ruled",
    accentUse: "signal",
    density: "dense",
    accent: "green",
  },
  signal: {
    mood: "paper",
    type: "neutral",
    shape: "round",
    structure: "flat",
    accentUse: "signal",
    density: "airy",
    accent: "orange",
  },
  studio: {
    mood: "warm",
    type: "humanist",
    shape: "round",
    structure: "layered",
    accentUse: "bold",
    density: "standard",
    accent: "teal",
  },
};

export interface Preset {
  id: PresetId;
  name: string;
  tagline: string;
  /** Why this preset's choices belong together. */
  rationale: string;
  picks: Picks;
}

export const PRESETS: Record<PresetId, Preset> = Object.fromEntries(
  PRESET_IDS.map((id) => {
    const { name, tagline, rationale } = themePresets[id];
    return [id, { id, name, tagline, rationale, picks: PRESET_PICKS[id] }];
  }),
) as Record<PresetId, Preset>;

export function isBaseId(value: string): value is BaseId {
  return value === BASE_ID || (PRESET_IDS as readonly string[]).includes(value);
}

export function picksFor(base: BaseId): Picks {
  return base === BASE_ID ? BASE_PICKS : PRESETS[base].picks;
}
