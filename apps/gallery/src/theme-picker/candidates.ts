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
        detail: "Ivory and umber. Room for colour fields.",
      },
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
        detail: "Inter Tight. Tight, bold, uppercase labels.",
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
    ],
  },
  {
    id: "shape",
    title: "Shape",
    question: "Which shape?",
    candidates: [
      { id: "square", label: "Square", detail: "No rounding anywhere." },
      { id: "soft", label: "Soft", detail: "6 px corners. Crisp but kind." },
      { id: "round", label: "Round", detail: "14 px corners, pill buttons and badges." },
    ],
  },
  {
    id: "structure",
    title: "Structure",
    question: "How do surfaces separate?",
    candidates: [
      { id: "flat", label: "Flat", detail: "Tonal fills, no borders, no shadows." },
      { id: "heavy", label: "Heavy rules", detail: "2 px ink borders and 3 px rules." },
      { id: "layered", label: "Layered", detail: "Raised cards with a hairline and a shadow." },
      { id: "ruled", label: "Ruled", detail: "Strong 1 px borders and dotted row dividers." },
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
        detail: "Buttons are ink. The accent marks state: focus and selection.",
      },
    ],
  },
  {
    id: "density",
    title: "Density",
    question: "How much room?",
    candidates: [
      { id: "dense", label: "Dense", detail: "Controls 20% shorter, tight rows and cards." },
      { id: "standard", label: "Standard", detail: "The library default." },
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
      { id: "teal", label: "Teal", detail: "Blue-green, sea rather than sky." },
      { id: "blue", label: "Blue", detail: "The library default." },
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
  "swiss",
  "midnight",
  "editorial",
  "terminal",
  "signal",
  "studio",
] as const;
export type PresetId = (typeof PRESET_IDS)[number];
export type BaseId = typeof BASE_ID | PresetId;

/** The plain starting point: a sensible combination, not any one personality. */
export const BASE_PICKS: Picks = {
  mood: "paper",
  type: "neutral",
  shape: "soft",
  structure: "layered",
  accentUse: "quiet",
  density: "standard",
  accent: "blue",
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
  swiss: {
    id: "swiss",
    name: "Swiss",
    tagline: "White, black ink, one red. Heavy type and thick rules.",
    rationale:
      "Inter Tight in bold with tight tracking and small uppercase labels gives the page a poster voice. Square corners, 2 px ink borders and 3 px rules do the structuring; red appears only on the main action and the current item.",
    picks: {
      mood: "paper",
      type: "grotesk",
      shape: "square",
      structure: "heavy",
      accentUse: "quiet",
      density: "standard",
      accent: "red",
    },
  },
  midnight: {
    id: "midnight",
    name: "Midnight",
    tagline: "Blue-black product UI. Layered panels, one violet.",
    rationale:
      "Geist is exact and recedes, which suits a tool that lives on screen all day. Raised panels with hairlines read as depth without effects, and the violet is the only chroma in a blue-black field.",
    picks: {
      mood: "midnight",
      type: "neutral",
      shape: "soft",
      structure: "layered",
      accentUse: "quiet",
      density: "standard",
      accent: "violet",
    },
  },
  editorial: {
    id: "editorial",
    name: "Editorial",
    tagline: "Ivory page, large serif headings, quiet flat surfaces.",
    rationale:
      "Newsreader at a 1.45 scale puts the weight in the headline while Public Sans keeps controls plain. Flat tonal panels, square corners and roomy spacing leave the words as the only loud thing on the page.",
    picks: {
      mood: "warm",
      type: "serif",
      shape: "square",
      structure: "flat",
      accentUse: "quiet",
      density: "airy",
      accent: "blue",
    },
  },
  terminal: {
    id: "terminal",
    name: "Terminal",
    tagline: "Dense, mono-forward, square. Ink and one green signal.",
    rationale:
      "IBM Plex Mono carries headings, labels and every figure, so columns align without effort. Strong 1 px borders, dotted dividers and short controls pack in information; green marks only focus and selection.",
    picks: {
      mood: "mono",
      type: "mono",
      shape: "square",
      structure: "ruled",
      accentUse: "signal",
      density: "dense",
      accent: "green",
    },
  },
  signal: {
    id: "signal",
    name: "Signal",
    tagline: "White, grey panels, black pills. Orange only for state.",
    rationale:
      "Ink buttons on tonal flat panels keep the screen almost colourless, so the one orange that appears on focus and selection is read as meaning. Geist Mono figures and pill controls give it an instrument feel.",
    picks: {
      mood: "paper",
      type: "neutral",
      shape: "round",
      structure: "flat",
      accentUse: "signal",
      density: "airy",
      accent: "orange",
    },
  },
  studio: {
    id: "studio",
    name: "Studio",
    tagline: "Warm paper, teal colour fields, soft shapes.",
    rationale:
      "Instrument Sans is friendly without turning childish. Tinted cards and a solid teal header band give the page confident blocks of colour, and round shapes with raised panels keep it approachable.",
    picks: {
      mood: "warm",
      type: "humanist",
      shape: "round",
      structure: "layered",
      accentUse: "bold",
      density: "standard",
      accent: "teal",
    },
  },
};

export function isBaseId(value: string): value is BaseId {
  return value === BASE_ID || (PRESET_IDS as readonly string[]).includes(value);
}

export function picksFor(base: BaseId): Picks {
  return base === BASE_ID ? BASE_PICKS : PRESETS[base].picks;
}
