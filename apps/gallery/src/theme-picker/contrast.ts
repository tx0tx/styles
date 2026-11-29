import { hexLuminance, luminanceContrast, relativeLuminance } from "@styles-src/theme/color.ts";
import { type HueOverrides, resolveRamp } from "@styles-src/theme/resolve.ts";
import {
  CONTRAST_PAIRS,
  NON_TEXT_CONTRAST_PAIRS,
  SELECTION_CONTRAST_PAIRS,
  SELECTION_NON_TEXT_CONTRAST_PAIRS,
  SEMANTIC_COLORS,
} from "@styles-src/tokens/definitions.ts";
import type { Picks } from "./candidates.ts";
import { ACCENTS, type Pair } from "./character-specs.ts";
import { colourOverrides } from "./theme-spec.ts";

const TEXT_MINIMUM = 4.5;
const NON_TEXT_MINIMUM = 3;
const MAX_ALIAS_DEPTH = 4;

type Scheme = "light" | "dark";

export interface ContrastRow {
  id: string;
  foreground: string;
  background: string;
  kind: "text" | "non-text";
  required: number;
  light: number;
  dark: number;
  pass: boolean;
}

/** Defaults for the character colours a theme may leave alone, as aliases or ramp steps. */
const CHARACTER_DEFAULTS: Record<string, Pair> = {
  "card-bg": ["@surface-raised", "@surface-raised"],
  "selected-bg": ["@accent-subtle", "@accent-subtle"],
  "selected-fg": ["accent-700", "accent-300"],
  "selected-indicator": ["accent-600", "accent-400"],
};

/** Pairs this picker adds: what sits on cards and panel headers. Selection pairs come from the library. */
const CHARACTER_TEXT_PAIRS: ReadonlyArray<readonly [string, string]> = [
  ["fg", "card-bg"],
  ["fg-muted", "card-bg"],
  ["fg-subtle", "card-bg"],
  ["panel-header-fg", "panel-header-bg"],
  ["panel-header-muted", "panel-header-bg"],
  ...SELECTION_CONTRAST_PAIRS,
];
const CHARACTER_NON_TEXT_PAIRS: ReadonlyArray<readonly [string, string]> = [
  ["border-strong", "card-bg"],
  ...SELECTION_NON_TEXT_CONTRAST_PAIRS,
];

function hueOverrides(picks: Picks): HueOverrides {
  const accent = ACCENTS[picks.accent];
  return accent ? { accent } : {};
}

class Resolver {
  private readonly overrides: Record<string, Pair>;
  private readonly hues: HueOverrides;

  constructor(picks: Picks) {
    this.overrides = colourOverrides(picks);
    this.hues = hueOverrides(picks);
  }

  has(name: string): boolean {
    return name in this.overrides || name in SEMANTIC_COLORS || name in CHARACTER_DEFAULTS;
  }

  private pair(name: string): Pair {
    const pair = this.overrides[name] ?? SEMANTIC_COLORS[name]?.value ?? CHARACTER_DEFAULTS[name];
    if (!pair) throw new Error(`unknown colour "${name}"`);
    return pair;
  }

  luminance(name: string, scheme: Scheme, depth = 0): number {
    if (depth > MAX_ALIAS_DEPTH) throw new Error(`alias loop at "${name}"`);
    const value = this.pair(name)[scheme === "light" ? 0 : 1];
    if (value.startsWith("#")) {
      const luminance = hexLuminance(value);
      if (luminance === undefined) throw new Error(`"${value}" is not a hex colour`);
      return luminance;
    }
    if (value.startsWith("@")) return this.luminance(value.slice(1), scheme, depth + 1);
    return relativeLuminance(resolveRamp(value, this.hues));
  }
}

function row(
  resolver: Resolver,
  foreground: string,
  background: string,
  kind: ContrastRow["kind"],
): ContrastRow {
  const ratio = (scheme: Scheme) =>
    luminanceContrast(
      resolver.luminance(foreground, scheme),
      resolver.luminance(background, scheme),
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

/** Every required pair, plus the focus ring, control borders and this picker's character pairs. */
export function contrastReport(picks: Picks): ContrastRow[] {
  const resolver = new Resolver(picks);
  const present = ([foreground, background]: readonly [string, string]) =>
    resolver.has(foreground) && resolver.has(background);
  return [
    ...CONTRAST_PAIRS.map(([fg, bg]) => row(resolver, fg, bg, "text")),
    ...NON_TEXT_CONTRAST_PAIRS.map(([fg, bg]) => row(resolver, fg, bg, "non-text")),
    ...CHARACTER_TEXT_PAIRS.filter(present).map(([fg, bg]) => row(resolver, fg, bg, "text")),
    ...CHARACTER_NON_TEXT_PAIRS.filter(present).map(([fg, bg]) =>
      row(resolver, fg, bg, "non-text"),
    ),
  ];
}

export function failures(rows: readonly ContrastRow[]): ContrastRow[] {
  return rows.filter((entry) => !entry.pass);
}
