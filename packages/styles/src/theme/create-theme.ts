import {
  CHARACTER,
  CONTRAST_PAIRS,
  type HueName,
  NON_TEXT_CONTRAST_PAIRS,
  PREFIX,
  SELECTION_CONTRAST_PAIRS,
  SELECTION_NON_TEXT_CONTRAST_PAIRS,
  SEMANTIC_COLORS,
} from "../tokens/definitions.ts";
import type { TokenName } from "../tokens/tokens.generated.ts";
import { hexLuminance, luminanceContrast, relativeLuminance } from "./color.ts";
import { type HueOverrides, resolveRamp, resolveSemantic, type Scheme } from "./resolve.ts";

const WCAG_AA_TEXT = 4.5;
const WCAG_NON_TEXT = 3;
const SCHEMES: readonly Scheme[] = ["light", "dark"];

export type TokenOverride = string | { light: string; dark: string };

export interface ThemeOptions {
  /** Used in the generated class name: `jp-theme-<name>`. */
  name: string;
  /** Recolour a ramp by hue angle (0-360) and chroma multiplier. `accent` is the brand colour. */
  hues?: HueOverrides;
  /** Base corner radius, e.g. `"0.25rem"` for sharp or `"1rem"` for soft. */
  radius?: string;
  /** Control height multiplier. `0.85` is compact, `1.15` is comfortable. */
  density?: number;
  fonts?: {
    sans?: string;
    display?: string;
    serif?: string;
    mono?: string;
    /** Headings; follows `display` when omitted. */
    heading?: string;
    /** Buttons, badges, tabs and table heads; follows `sans` when omitted. */
    label?: string;
    /** Figures in stats and tables; inherits the surrounding font when omitted. */
    numeric?: string;
  };
  /** Override any token. A `{ light, dark }` pair becomes `light-dark()`. Hex colours are contrast-checked. */
  tokens?: Partial<Record<TokenName, TokenOverride>>;
  /** Component-tier or custom variables, e.g. `{ "--jp-button-radius": "9999px" }`. */
  vars?: Record<`--${string}`, string>;
  /** Throw instead of reporting when a colour pair fails WCAG AA. */
  strict?: boolean;
}

export interface ContrastIssue {
  scheme: Scheme;
  foreground: string;
  background: string;
  ratio: number;
  required: number;
}

export interface Theme {
  name: string;
  /**
   * Apply to `<html>` or any subtree to activate the theme. Popups and dialogs
   * render in `document.body` unless given a `container` inside that subtree.
   */
  className: string;
  /** The same variables as an inline `style` object, for scoping without a stylesheet. */
  style: Record<string, string>;
  /** A complete stylesheet for the theme class and any scheme scopes nested inside it. */
  css: string;
  /** Colour pairs that fail WCAG (AA text, 3:1 borders and focus ring). Empty when the theme is accessible. Hex colours, light-dark() pairs, colour aliases and ramp references are scored; other values are not. */
  contrastIssues: ContrastIssue[];
}

type TokenOverrides = Partial<Record<TokenName, TokenOverride>>;

const MAX_ALIAS_DEPTH = 6;
const LIGHT_DARK = /^light-dark\((.*)\)$/s;
const COLOUR_ALIAS = /^var\(--jp-color-([a-z0-9-]+)\)$/;
const RAMP_REFERENCE = /^var\(--jp-([a-z]+-\d+)\)$/;

/** Splits `a, b` at the one comma that is not inside parentheses. */
function splitPair(value: string): [string, string] | undefined {
  let depth = 0;
  for (let index = 0; index < value.length; index++) {
    const char = value[index];
    if (char === "(") depth++;
    else if (char === ")") depth--;
    else if (char === "," && depth === 0) {
      return [value.slice(0, index).trim(), value.slice(index + 1).trim()];
    }
  }
  return undefined;
}

/**
 * Luminance of a colour value for one scheme: a hex, a `light-dark()` pair, an alias to another
 * colour token or a reference to a ramp step. `undefined` for anything else (`color-mix()`,
 * named colours), which cannot be scored here.
 */
function valueLuminance(
  value: string,
  scheme: Scheme,
  hues: HueOverrides,
  tokens: TokenOverrides,
  depth: number,
): number | undefined {
  if (depth > MAX_ALIAS_DEPTH) return undefined;
  const text = value.trim();
  const hex = hexLuminance(text);
  if (hex !== undefined) return hex;
  const pair = LIGHT_DARK.exec(text)?.[1];
  if (pair !== undefined) {
    const sides = splitPair(pair);
    if (!sides) return undefined;
    return valueLuminance(sides[scheme === "light" ? 0 : 1], scheme, hues, tokens, depth + 1);
  }
  const alias = COLOUR_ALIAS.exec(text)?.[1];
  if (alias) return colourLuminance(alias, scheme, hues, tokens, depth + 1);
  const ramp = RAMP_REFERENCE.exec(text)?.[1];
  if (ramp) return relativeLuminance(resolveRamp(ramp, hues));
  return undefined;
}

/**
 * Luminance of a semantic or character colour under the given overrides, or `undefined` when it
 * was overridden with something that cannot be scored here.
 */
function colourLuminance(
  name: string,
  scheme: Scheme,
  hues: HueOverrides,
  tokens: TokenOverrides,
  depth = 0,
): number | undefined {
  const isSemantic = name in SEMANTIC_COLORS;
  const override = tokens[(isSemantic ? `color-${name}` : name) as TokenName];
  if (override !== undefined) {
    const value = typeof override === "string" ? override : override[scheme];
    return valueLuminance(value, scheme, hues, tokens, depth);
  }
  if (isSemantic) return relativeLuminance(resolveSemantic(name, scheme, hues));
  const fallback = CHARACTER[name]?.value;
  return fallback === undefined ? undefined : valueLuminance(fallback, scheme, hues, tokens, depth);
}

/**
 * Scores every required foreground/background pair in both schemes: text at 4.5:1, control
 * borders, the focus ring, status fills and the selection mark at 3:1.
 * Hue overrides keep each ramp's lightness, so they stay accessible by
 * construction; explicit hex token overrides are where failures come from.
 */
export function checkContrast(
  hues: HueOverrides = {},
  tokens: TokenOverrides = {},
): ContrastIssue[] {
  const issues: ContrastIssue[] = [];
  const checks = [
    ...CONTRAST_PAIRS.map((pair) => [...pair, WCAG_AA_TEXT] as const),
    ...SELECTION_CONTRAST_PAIRS.map((pair) => [...pair, WCAG_AA_TEXT] as const),
    ...NON_TEXT_CONTRAST_PAIRS.map((pair) => [...pair, WCAG_NON_TEXT] as const),
    ...SELECTION_NON_TEXT_CONTRAST_PAIRS.map((pair) => [...pair, WCAG_NON_TEXT] as const),
  ];
  for (const scheme of SCHEMES) {
    for (const [foreground, background, required] of checks) {
      const foregroundLuminance = colourLuminance(foreground, scheme, hues, tokens);
      const backgroundLuminance = colourLuminance(background, scheme, hues, tokens);
      if (foregroundLuminance === undefined || backgroundLuminance === undefined) continue;
      const ratio = luminanceContrast(foregroundLuminance, backgroundLuminance);
      if (ratio < required) issues.push({ scheme, foreground, background, ratio, required });
    }
  }
  return issues;
}

const VARIABLE_NAME = /^--[a-z0-9-]+$/i;
/** Characters that could end the declaration or the rule a value is written into. */
const UNSAFE_CSS_VALUE = /[;{}<>\\]|\/\*/;

function assertSafeDeclaration(name: string, value: string): void {
  if (!VARIABLE_NAME.test(name)) {
    throw new Error(`"${name}" is not a valid custom property name`);
  }
  if (UNSAFE_CSS_VALUE.test(value)) {
    throw new Error(`value for ${name} contains characters that cannot appear in a declaration`);
  }
}

function formatOverride(value: TokenOverride): string {
  return typeof value === "string" ? value : `light-dark(${value.light}, ${value.dark})`;
}

/**
 * Builds a theme from brand seeds and token overrides.
 *
 * @example
 * const theme = createTheme({ name: "acme", hues: { accent: { hue: 150 } }, radius: "0.75rem" });
 * // <html className={theme.className}> plus theme.css in a stylesheet
 */
export function createTheme(options: ThemeOptions): Theme {
  if (!/^[a-z][a-z0-9-]*$/.test(options.name)) {
    throw new Error(`theme name "${options.name}" must be lowercase letters, digits and dashes`);
  }
  const style: Record<string, string> = {};
  const set = (name: string, value: string | number | undefined) => {
    if (value !== undefined) style[`--${PREFIX}-${name}`] = String(value);
  };

  for (const [name, override] of Object.entries(options.hues ?? {}) as [
    HueName,
    HueOverrides[HueName],
  ][]) {
    set(`${name}-hue`, override?.hue);
    set(`${name}-chroma`, override?.chroma);
  }
  set("radius", options.radius);
  set("density", options.density);
  set("font-sans", options.fonts?.sans);
  set("font-display", options.fonts?.display);
  set("font-serif", options.fonts?.serif);
  set("font-mono", options.fonts?.mono);
  set("font-heading", options.fonts?.heading);
  set("font-label", options.fonts?.label);
  set("font-numeric", options.fonts?.numeric);
  for (const [name, value] of Object.entries(options.tokens ?? {})) {
    if (value !== undefined) set(name, formatOverride(value));
  }
  Object.assign(style, options.vars);
  for (const [name, value] of Object.entries(style)) assertSafeDeclaration(name, value);

  const contrastIssues = checkContrast(options.hues, options.tokens);
  if (options.strict && contrastIssues.length > 0) {
    const summary = contrastIssues
      .map(
        (issue) =>
          `${issue.foreground} on ${issue.background} (${issue.scheme}): ${issue.ratio.toFixed(2)}`,
      )
      .join("; ");
    throw new Error(`theme "${options.name}" fails WCAG AA: ${summary}`);
  }

  const className = `${PREFIX}-theme-${options.name}`;
  const declarations = Object.entries(style)
    .map(([name, value]) => `  ${name}: ${value};`)
    .join("\n");
  return {
    name: options.name,
    className,
    style,
    // Nested scheme scopes re-derive tokens, so the theme's values are restated there.
    css: `.${className},\n.${className} :where([data-theme], .light, .dark) {\n${declarations}\n}\n`,
    contrastIssues,
  };
}
