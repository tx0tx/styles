import { createTheme, type Theme, type ThemeOptions, type TokenOverride } from "@jplimack/styles";
import { HUES } from "@jplimack/styles/tokens";
import type { CSSProperties } from "react";
import {
  ACCENTS,
  BASELINE_TOKENS,
  type ColourOverrides,
  DENSITIES,
  ELEVATIONS,
  NEUTRALS,
  PAIRINGS,
  type Picks,
  RADII,
  SURFACES,
} from "./candidates.ts";

export const THEME_NAME = "custom";
const DEFAULT_RADIUS = "0.5rem";
const DEFAULT_DENSITY = 1;
const CARD_PADDING_REM = 1.5;

/** Every colour override the picks imply, as ramp references, in the order they apply. */
export function colourOverrides(picks: Picks): ColourOverrides {
  return {
    ...BASELINE_TOKENS,
    ...ACCENTS[picks.accent]?.tokens,
    ...SURFACES[picks.surface],
  };
}

function toOverride([light, dark]: readonly [string, string]): TokenOverride {
  return { light: `var(--jp-${light})`, dark: `var(--jp-${dark})` };
}

/** The picks as `createTheme` options. Values equal to the library default are left out. */
export function buildThemeOptions(picks: Picks): ThemeOptions {
  const pairing = PAIRINGS[picks.pairing];
  const neutral = NEUTRALS[picks.neutral];
  const accent = ACCENTS[picks.accent]?.hue;
  const radius = RADII[picks.radius];
  const density = DENSITIES[picks.density];

  const hues: NonNullable<ThemeOptions["hues"]> = {};
  if (neutral && (neutral.hue !== HUES.neutral.hue || neutral.chroma !== HUES.neutral.chroma)) {
    hues.neutral = neutral;
  }
  if (accent && (accent.hue !== HUES.accent.hue || accent.chroma !== HUES.accent.chroma)) {
    hues.accent = accent;
  }

  const tokens: NonNullable<ThemeOptions["tokens"]> = {
    ...ELEVATIONS[picks.elevation],
  };
  for (const [name, pair] of Object.entries(colourOverrides(picks))) {
    if (pair) tokens[name as keyof typeof tokens] = toOverride(pair);
  }

  const vars: NonNullable<ThemeOptions["vars"]> = {};
  if (density !== undefined && density !== DEFAULT_DENSITY) {
    vars["--jp-card-padding"] = `calc(${CARD_PADDING_REM}rem * var(--jp-density))`;
  }

  const fonts = pairing?.fonts ?? {};
  return {
    name: THEME_NAME,
    ...(Object.keys(hues).length > 0 ? { hues } : {}),
    ...(radius && radius !== DEFAULT_RADIUS ? { radius } : {}),
    ...(density !== undefined && density !== DEFAULT_DENSITY ? { density } : {}),
    ...(Object.keys(fonts).length > 0 ? { fonts } : {}),
    tokens,
    ...(Object.keys(vars).length > 0 ? { vars } : {}),
  };
}

export function buildTheme(picks: Picks): Theme {
  return createTheme(buildThemeOptions(picks));
}

/**
 * Variables only the picker reads. They are not part of the exported theme: the library has no
 * token for them yet (see the report in the results view).
 */
export function labVars(picks: Picks): Record<`--${string}`, string> {
  return {
    "--pk-figures": PAIRINGS[picks.pairing]?.monoFigures
      ? "var(--jp-font-mono)"
      : "var(--jp-font-sans)",
    "--pk-card-fill":
      picks.surface === "white" ? "var(--jp-color-bg-subtle)" : "var(--jp-color-surface)",
  };
}

export interface ThemeScopeProps {
  className: string;
  style: CSSProperties;
  "data-elevation": string;
}

/** What to put on an element (or `<html>`) so everything inside wears the picks. */
export function themeScopeProps(picks: Picks): ThemeScopeProps {
  const theme = buildTheme(picks);
  return {
    className: theme.className,
    style: { ...theme.style, ...labVars(picks) } as CSSProperties,
    "data-elevation": picks.elevation,
  };
}

/** One Google Fonts request for the given pairings, or `undefined` when none need loading. */
export function fontsHref(pairingIds: readonly string[]): string | undefined {
  const families = new Set<string>();
  for (const id of pairingIds)
    for (const family of PAIRINGS[id]?.google ?? []) families.add(family);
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

/** What the preview adds on top of the exported theme, for the results view. */
export function labNotes(picks: Picks): string[] {
  const notes: string[] = [];
  if (PAIRINGS[picks.pairing]?.monoFigures) {
    notes.push(
      "Figures in stat cards and lists use the mono face through --pk-figures. The library has no numeric font token.",
    );
  }
  if (picks.elevation === "soft") {
    notes.push(
      "Outline cards drop their border and take --jp-shadow-md (lab-overrides.css). The library has no card border or shadow token.",
    );
  }
  if (picks.elevation === "flat") {
    notes.push(
      "Outline cards drop their border and take a tonal fill through --pk-card-fill (lab-overrides.css). The library has no card border or fill token.",
    );
  }
  if (DENSITIES[picks.density] !== DEFAULT_DENSITY) {
    notes.push(
      "Row spacing in the stage and deploy list follows --jp-density in picker.css. In the library, density only scales control heights; card padding follows it through the exported --jp-card-padding.",
    );
  }
  return notes;
}
