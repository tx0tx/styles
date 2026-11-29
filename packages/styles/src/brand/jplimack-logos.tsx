import { type LogoArtworkProps, type LogoPalette, THEME_PALETTE } from "./define.ts";

/**
 * Placeholder artwork for the JPlimack brand: a "JP" monogram in a rounded
 * tile, and the name set in the display typeface. Replace these components
 * with final artwork; everything downstream (brand book, exports, favicons)
 * regenerates from them.
 */

const MARK_SIZE = 64;
const LOCKUP_GAP = 16;
const WORDMARK_WIDTH = 190;
const WORDMARK_FONT = '"Inter Tight Variable", "Inter Tight", ui-sans-serif, system-ui, sans-serif';

function Monogram({ palette }: { palette: LogoPalette }) {
  return (
    <>
      <rect width={MARK_SIZE} height={MARK_SIZE} rx={15} fill={palette.accent} />
      <g
        fill="none"
        stroke={palette.onAccent}
        strokeWidth={6}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M27 18v20a7.5 7.5 0 0 1-15 0" />
        <path d="M36 46V18h8a9 9 0 0 1 0 18h-8" />
      </g>
    </>
  );
}

function Wordmark({ palette, x = 0 }: { palette: LogoPalette; x?: number }) {
  return (
    <text
      x={x}
      y={45}
      fill={palette.ink}
      fontFamily={WORDMARK_FONT}
      fontSize={40}
      fontWeight={700}
      letterSpacing="-0.03em"
    >
      JPlimack
    </text>
  );
}

export function JPlimackMark({ palette = THEME_PALETTE, ...props }: LogoArtworkProps) {
  return (
    // biome-ignore lint/a11y/noSvgWithoutTitle: named by the caller; <Logo> wraps the artwork in role="img" with a label
    <svg xmlns="http://www.w3.org/2000/svg" viewBox={`0 0 ${MARK_SIZE} ${MARK_SIZE}`} {...props}>
      <Monogram palette={palette} />
    </svg>
  );
}

export function JPlimackWordmark({ palette = THEME_PALETTE, ...props }: LogoArtworkProps) {
  return (
    // biome-ignore lint/a11y/noSvgWithoutTitle: named by the caller; <Logo> wraps the artwork in role="img" with a label
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={`0 0 ${WORDMARK_WIDTH} ${MARK_SIZE}`}
      {...props}
    >
      <Wordmark palette={palette} />
    </svg>
  );
}

export function JPlimackLockup({ palette = THEME_PALETTE, ...props }: LogoArtworkProps) {
  const wordmarkX = MARK_SIZE + LOCKUP_GAP;
  return (
    // biome-ignore lint/a11y/noSvgWithoutTitle: named by the caller; <Logo> wraps the artwork in role="img" with a label
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={`0 0 ${wordmarkX + WORDMARK_WIDTH} ${MARK_SIZE}`}
      {...props}
    >
      <Monogram palette={palette} />
      <Wordmark palette={palette} x={wordmarkX} />
    </svg>
  );
}
