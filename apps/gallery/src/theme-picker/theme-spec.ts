import { createTheme, type Theme, type ThemeOptions, type TokenOverride } from "@jplimack/styles";
import { HUES, SEMANTIC_COLORS, type TokenName } from "@jplimack/styles/tokens";
import type { CSSProperties } from "react";
import type { Picks } from "./candidates.ts";
import {
  ACCENTS,
  DENSITIES,
  MOODS,
  type Pair,
  SHAPES,
  STRUCTURES,
  TYPES,
  USES,
} from "./character-specs.ts";

export const THEME_NAME = "custom";
const DEFAULT_DENSITY = 1;
const SEMANTIC_PREFIX = "color-";
/** Every colour the picks override, keyed without the `color-` prefix. Later layers win. */
export function colourOverrides(picks: Picks): Record<string, Pair> {
  const palette = MOODS[picks.mood] ?? MOODS.paper;
  if (!palette) throw new Error(`unknown mood "${picks.mood}"`);
  return {
    ...palette,
    ...STRUCTURES[picks.structure]?.(palette).colours,
    ...USES[picks.accentUse]?.(palette).colours,
  };
}

function scalarOverrides(picks: Picks): Record<string, string> {
  const palette = MOODS[picks.mood] ?? MOODS.paper;
  if (!palette) throw new Error(`unknown mood "${picks.mood}"`);
  return {
    ...TYPES[picks.type]?.scalars,
    ...SHAPES[picks.shape]?.scalars,
    ...STRUCTURES[picks.structure]?.(palette).scalars,
    ...USES[picks.accentUse]?.(palette).scalars,
  };
}

/** `#hex` stays, `@name` aliases a semantic colour, anything else is a ramp step. */
function cssColour(value: string): string {
  if (value.startsWith("#")) return value;
  if (value.startsWith("@")) return `var(--jp-color-${value.slice(1)})`;
  return `var(--jp-${value})`;
}

function toOverride([light, dark]: Pair): TokenOverride {
  const a = cssColour(light);
  const b = cssColour(dark);
  return a === b ? a : { light: a, dark: b };
}

function tokenName(key: string): TokenName {
  return (key in SEMANTIC_COLORS ? `${SEMANTIC_PREFIX}${key}` : key) as TokenName;
}

/** The picks as `createTheme` options. Values equal to the library default are left out. */
export function buildThemeOptions(picks: Picks): ThemeOptions {
  const type = TYPES[picks.type];
  const shape = SHAPES[picks.shape];
  const density = DENSITIES[picks.density] ?? DEFAULT_DENSITY;
  const accent = ACCENTS[picks.accent];

  const tokens: NonNullable<ThemeOptions["tokens"]> = {};
  for (const [key, pair] of Object.entries(colourOverrides(picks))) {
    tokens[tokenName(key)] = toOverride(pair);
  }
  for (const [name, value] of Object.entries(scalarOverrides(picks))) {
    tokens[name as TokenName] = value;
  }

  const fonts = type?.fonts;
  return {
    name: THEME_NAME,
    ...(accent && (accent.hue !== HUES.accent.hue || accent.chroma !== HUES.accent.chroma)
      ? { hues: { accent } }
      : {}),
    ...(shape ? { radius: shape.radius } : {}),
    ...(density !== DEFAULT_DENSITY ? { density } : {}),
    ...(fonts ? { fonts } : {}),
    tokens,
  };
}

export function buildTheme(picks: Picks): Theme {
  return createTheme(buildThemeOptions(picks));
}

/**
 * Moods whose identity only shows in one scheme. Previews pin them with the library's `dark`
 * class so a mood round reads at a glance in either mode; the exported theme is unaffected.
 */
const PINNED_SCHEME: Record<string, string> = { midnight: "dark" };

export function previewScheme(picks: Picks): string {
  return PINNED_SCHEME[picks.mood] ?? "";
}

export interface ThemeScopeProps {
  className: string;
  style: CSSProperties;
}

/** What to put on an element (or `<html>`) so everything inside wears the picks. */
export function themeScopeProps(picks: Picks): ThemeScopeProps {
  const theme = buildTheme(picks);
  return { className: theme.className, style: theme.style as CSSProperties };
}

/** One Google Fonts request for the given type candidates, or `undefined` when none need loading. */
export function fontsHref(typeIds: readonly string[]): string | undefined {
  const families = new Set<string>();
  for (const id of typeIds) for (const family of TYPES[id]?.google ?? []) families.add(family);
  if (families.size === 0) return undefined;
  const query = [...families].map((family) => `family=${family}`).join("&");
  return `https://fonts.googleapis.com/css2?${query}&display=swap`;
}

export function exportTypeScript(picks: Picks): string {
  return `import { createTheme } from "@jplimack/styles";

export const theme = createTheme(${JSON.stringify(buildThemeOptions(picks), null, 2)});

// <html className={theme.className}> and add theme.css to your stylesheet.
`;
}

export function exportCss(picks: Picks): string {
  return buildTheme(picks).css;
}

/** `@fontsource` packages to install for the typeface pick. */
export function fontPackages(picks: Picks): readonly string[] {
  return TYPES[picks.type]?.fontsource ?? [];
}
