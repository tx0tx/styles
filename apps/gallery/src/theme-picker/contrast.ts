import { contrastRatio } from "@styles-src/theme/color.ts";
import { type HueOverrides, resolveRamp } from "@styles-src/theme/resolve.ts";
import { CONTRAST_PAIRS, SEMANTIC_COLORS } from "@styles-src/tokens/definitions.ts";
import type { Picks } from "./candidates.ts";
import { ACCENTS, NEUTRALS } from "./candidates.ts";
import { colourOverrides } from "./theme-spec.ts";

const TEXT_MINIMUM = 4.5;
const NON_TEXT_MINIMUM = 3;

type Scheme = "light" | "dark";

export interface ContrastRow {
  id: string;
  foreground: string;
  background: string;
  kind: "text" | "non-text" | "advisory";
  required: number;
  light: number;
  dark: number;
  pass: boolean;
}

/** Pairs beyond the library's own list: control boundaries and the focus ring need 3:1. */
const NON_TEXT_PAIRS: ReadonlyArray<readonly [string, string]> = [
  ["ring", "bg"],
  ["ring", "surface"],
  ["border-strong", "bg"],
  ["border-strong", "surface"],
  ["border-strong", "surface-raised"],
];

/** Informational: placeholder text is not in the library's required list but should be legible. */
const ADVISORY_PAIRS: ReadonlyArray<readonly [string, string]> = [["fg-subtle", "bg"]];

function hueOverrides(picks: Picks): HueOverrides {
  const neutral = NEUTRALS[picks.neutral];
  const accent = ACCENTS[picks.accent]?.hue;
  return { ...(neutral ? { neutral } : {}), ...(accent ? { accent } : {}) };
}

function colour(name: string, scheme: Scheme, picks: Picks, overrides: HueOverrides) {
  const replaced: Record<string, readonly [string, string] | undefined> = colourOverrides(picks);
  const pair = replaced[`color-${name}`] ?? SEMANTIC_COLORS[name]?.value;
  if (!pair) throw new Error(`unknown colour "${name}"`);
  return resolveRamp(pair[scheme === "light" ? 0 : 1], overrides);
}

function row(
  foreground: string,
  background: string,
  kind: ContrastRow["kind"],
  picks: Picks,
): ContrastRow {
  const overrides = hueOverrides(picks);
  const ratio = (scheme: Scheme) =>
    contrastRatio(
      colour(foreground, scheme, picks, overrides),
      colour(background, scheme, picks, overrides),
    );
  const required = kind === "non-text" ? NON_TEXT_MINIMUM : TEXT_MINIMUM;
  const light = ratio("light");
  const dark = ratio("dark");
  return {
    id: `${foreground}-on-${background}`,
    foreground,
    background,
    kind,
    required,
    light,
    dark,
    pass: light >= required && dark >= required,
  };
}

/** Every required pair, plus focus ring and control borders, scored in both schemes. */
export function contrastReport(picks: Picks): ContrastRow[] {
  return [
    ...CONTRAST_PAIRS.map(([foreground, background]) => row(foreground, background, "text", picks)),
    ...NON_TEXT_PAIRS.map(([foreground, background]) =>
      row(foreground, background, "non-text", picks),
    ),
    ...ADVISORY_PAIRS.map(([foreground, background]) =>
      row(foreground, background, "advisory", picks),
    ),
  ];
}

/** Rows that must pass. Advisory rows never fail a theme. */
export function failures(rows: readonly ContrastRow[]): ContrastRow[] {
  return rows.filter((entry) => entry.kind !== "advisory" && !entry.pass);
}
