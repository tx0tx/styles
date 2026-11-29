import { CONTRAST_PAIRS, type HueName, PREFIX } from "../tokens/definitions.ts";
import type { TokenName } from "../tokens/tokens.generated.ts";
import { hexLuminance, luminanceContrast, relativeLuminance } from "./color.ts";
import { type HueOverrides, resolveSemantic, type Scheme } from "./resolve.ts";

const WCAG_AA_TEXT = 4.5;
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
  fonts?: { sans?: string; display?: string; serif?: string; mono?: string };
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
  /** Colour pairs that fail WCAG AA. Empty when the theme is accessible. Non-hex overrides are not scored. */
  contrastIssues: ContrastIssue[];
}

type TokenOverrides = Partial<Record<TokenName, TokenOverride>>;

/**
 * Luminance of a semantic colour under the given overrides, or `undefined`
 * when it was overridden with something other than a hex colour and so cannot
 * be scored here.
 */
function semanticLuminance(
  name: string,
  scheme: Scheme,
  hues: HueOverrides,
  tokens: TokenOverrides,
): number | undefined {
  const override = tokens[`color-${name}` as TokenName];
  if (override === undefined) return relativeLuminance(resolveSemantic(name, scheme, hues));
  return hexLuminance(typeof override === "string" ? override : override[scheme]);
}

/**
 * Scores every required foreground/background pair in both schemes.
 * Hue overrides keep each ramp's lightness, so they stay accessible by
 * construction; explicit hex token overrides are where failures come from.
 */
export function checkContrast(
  hues: HueOverrides = {},
  tokens: TokenOverrides = {},
): ContrastIssue[] {
  const issues: ContrastIssue[] = [];
  for (const scheme of SCHEMES) {
    for (const [foreground, background] of CONTRAST_PAIRS) {
      const foregroundLuminance = semanticLuminance(foreground, scheme, hues, tokens);
      const backgroundLuminance = semanticLuminance(background, scheme, hues, tokens);
      if (foregroundLuminance === undefined || backgroundLuminance === undefined) continue;
      const ratio = luminanceContrast(foregroundLuminance, backgroundLuminance);
      if (ratio < WCAG_AA_TEXT) {
        issues.push({ scheme, foreground, background, ratio, required: WCAG_AA_TEXT });
      }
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
