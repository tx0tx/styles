import type { ReactElement, SVGProps } from "react";
import { type Brand, type LogoPalette, THEME_PALETTE } from "./define.ts";

/** Width of the Open Graph card, in pixels. */
export const SOCIAL_CARD_WIDTH = 1200;
/** Height of the Open Graph card, in pixels. */
export const SOCIAL_CARD_HEIGHT = 630;

const CARD_MARGIN = 80;
const LOCKUP_Y = 72;
const LOCKUP_HEIGHT = 64;
const EYEBROW_Y = 300;
const EYEBROW_SIZE = 28;
const TITLE_SIZE = 72;
const TITLE_LINE_HEIGHT = 84;
const TITLE_TOP_WITH_EYEBROW = 380;
const TITLE_TOP = 340;
const RULE_Y = 560;
const ACCENT_BAR_WIDTH = 96;
const ACCENT_BAR_HEIGHT = 8;
const MAX_TITLE_CHARS = 26;
const MAX_TITLE_LINES = 3;
const MAX_ICON_PADDING = 0.4;
const ELLIPSIS = "…";
const PRECISION = 100;

/** Recommended `AppIcon` padding: the fraction of `size` left empty on each side. */
export const ICON_PADDING = {
  /** iOS touch icons. */
  touch: 0.12,
  /** Android maskable icons: keeps the mark inside the 80% safe circle. */
  maskable: 0.22,
} as const;

/** Colours a card is drawn with: the logo palette plus the surface and quiet text colours. */
export interface TemplatePalette extends LogoPalette {
  /** Card background. */
  paper: string;
  /** Eyebrow text. */
  muted: string;
  /** The rule along the foot of the card. */
  line: string;
}

/** Palette that tracks the active theme. */
export const THEME_TEMPLATE_PALETTE: TemplatePalette = {
  ...THEME_PALETTE,
  paper: "var(--jp-color-bg)",
  muted: "var(--jp-color-fg-muted)",
  line: "var(--jp-color-border)",
};

export interface SocialCardProps extends Omit<SVGProps<SVGSVGElement>, "children"> {
  /** The brand whose logo and tagline are drawn. */
  brand: Brand;
  /** Headline. Defaults to `brand.tagline`. */
  title?: string;
  /** Small label above the headline. */
  eyebrow?: string;
  /** Defaults to the live theme palette. Pass concrete hex values to rasterise. */
  palette?: TemplatePalette;
  /** Font stack for the text. Defaults to the display font token. */
  fontFamily?: string;
}

export interface AppIconProps extends Omit<SVGProps<SVGSVGElement>, "children"> {
  /** The brand whose mark is drawn. */
  brand: Brand;
  /** Edge length of the square icon, in pixels. */
  size: number;
  /** Fraction of `size` left empty on each side, from 0 to 0.4. Defaults to 0. */
  padding?: number;
  /** Fill behind the mark. Transparent when omitted. */
  background?: string;
  /** Defaults to the live theme palette. */
  palette?: LogoPalette;
}

function wrapTitle(text: string): string[] {
  const lines: string[] = [];
  let line = "";
  for (const word of text.split(/\s+/).filter((part) => part !== "")) {
    if (line === "") line = word;
    else if (line.length + 1 + word.length <= MAX_TITLE_CHARS) line = `${line} ${word}`;
    else {
      lines.push(line);
      line = word;
    }
  }
  if (line !== "") lines.push(line);
  if (lines.length <= MAX_TITLE_LINES) return lines;
  const kept = lines.slice(0, MAX_TITLE_LINES);
  const last = kept[MAX_TITLE_LINES - 1] ?? "";
  kept[MAX_TITLE_LINES - 1] = `${last.slice(0, MAX_TITLE_CHARS - 1).trimEnd()}${ELLIPSIS}`;
  return kept;
}

/** A 1200 × 630 Open Graph card: the brand lockup, an optional eyebrow and a wrapped headline. */
export function SocialCard({
  brand,
  title = brand.tagline,
  eyebrow,
  palette = THEME_TEMPLATE_PALETTE,
  fontFamily = "var(--jp-font-display)",
  ...rest
}: SocialCardProps): ReactElement {
  const logo =
    brand.logos.find((l) => l.variant === "primary") ??
    brand.logos.find((l) => l.variant === "mark");
  if (!logo) throw new Error(`brand "${brand.name}" has no "mark" logo`);
  const top = eyebrow === undefined ? TITLE_TOP : TITLE_TOP_WITH_EYEBROW;
  return (
    // biome-ignore lint/a11y/noSvgWithoutTitle: named by the caller
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 1200 630"
      width={SOCIAL_CARD_WIDTH}
      height={SOCIAL_CARD_HEIGHT}
      {...rest}
    >
      <rect width={SOCIAL_CARD_WIDTH} height={SOCIAL_CARD_HEIGHT} fill={palette.paper} />
      <logo.Artwork
        x={CARD_MARGIN}
        y={LOCKUP_Y}
        width={SOCIAL_CARD_WIDTH - 2 * CARD_MARGIN}
        height={LOCKUP_HEIGHT}
        preserveAspectRatio="xMinYMid meet"
        palette={palette}
      />
      {eyebrow === undefined ? null : (
        <text
          x={CARD_MARGIN}
          y={EYEBROW_Y}
          fill={palette.muted}
          fontFamily={fontFamily}
          fontSize={EYEBROW_SIZE}
          fontWeight={600}
          letterSpacing="0.06em"
        >
          {eyebrow}
        </text>
      )}
      <text
        x={CARD_MARGIN}
        y={top}
        fill={palette.ink}
        fontFamily={fontFamily}
        fontSize={TITLE_SIZE}
        fontWeight={700}
        letterSpacing="-0.03em"
      >
        {wrapTitle(title).map((line, index) => (
          <tspan key={`${index}-${line}`} x={CARD_MARGIN} dy={index === 0 ? 0 : TITLE_LINE_HEIGHT}>
            {line}
          </tspan>
        ))}
      </text>
      <line
        x1={CARD_MARGIN}
        x2={SOCIAL_CARD_WIDTH - CARD_MARGIN}
        y1={RULE_Y}
        y2={RULE_Y}
        stroke={palette.line}
        strokeWidth={2}
      />
      <rect
        x={CARD_MARGIN}
        y={RULE_Y - ACCENT_BAR_HEIGHT / 2}
        width={ACCENT_BAR_WIDTH}
        height={ACCENT_BAR_HEIGHT}
        fill={palette.accent}
      />
    </svg>
  );
}

/** A square app icon: the brand mark inset by `size × padding` on every side. */
export function AppIcon({
  brand,
  size,
  padding = 0,
  background,
  palette = THEME_PALETTE,
  ...rest
}: AppIconProps): ReactElement {
  if (padding < 0 || padding > MAX_ICON_PADDING) {
    throw new RangeError("AppIcon padding must be between 0 and 0.4");
  }
  const mark = brand.logos.find((logo) => logo.variant === "mark");
  if (!mark) throw new Error(`brand "${brand.name}" has no "mark" logo`);
  const inset = Math.round(size * padding * PRECISION) / PRECISION;
  const inner = Math.round((size - 2 * inset) * PRECISION) / PRECISION;
  return (
    // biome-ignore lint/a11y/noSvgWithoutTitle: named by the caller
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={`0 0 ${size} ${size}`}
      width={size}
      height={size}
      {...rest}
    >
      {background === undefined ? null : <rect width={size} height={size} fill={background} />}
      <mark.Artwork x={inset} y={inset} width={inner} height={inner} palette={palette} />
    </svg>
  );
}
