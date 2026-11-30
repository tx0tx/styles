import {
  defineBrand,
  jplimack,
  type LogoArtworkProps,
  THEME_PALETTE,
} from "@jplimack/styles/brand";

/** A second brand for previewing the gallery with someone else's identity. Test data only. */

const MARK_SIZE = 64;
const WORDMARK_WIDTH = 120;
const LOCKUP_GAP = 16;
const FONT = '"Inter Tight Variable", "Inter Tight", ui-sans-serif, system-ui, sans-serif';

function AcmeMark({ palette = THEME_PALETTE, ...props }: LogoArtworkProps) {
  return (
    // biome-ignore lint/a11y/noSvgWithoutTitle: named by the caller; <Logo> wraps the artwork in role="img" with a label
    <svg xmlns="http://www.w3.org/2000/svg" viewBox={`0 0 ${MARK_SIZE} ${MARK_SIZE}`} {...props}>
      <rect width={MARK_SIZE} height={MARK_SIZE} rx={8} fill={palette.accent} />
      <path d="M32 14 50 50H14Z" fill={palette.onAccent} />
    </svg>
  );
}

function AcmeWordmark({ palette = THEME_PALETTE, ...props }: LogoArtworkProps) {
  return (
    // biome-ignore lint/a11y/noSvgWithoutTitle: named by the caller; <Logo> wraps the artwork in role="img" with a label
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={`0 0 ${WORDMARK_WIDTH} ${MARK_SIZE}`}
      {...props}
    >
      <text x={0} y={45} fill={palette.ink} fontFamily={FONT} fontSize={40} fontWeight={700}>
        Acme
      </text>
    </svg>
  );
}

function AcmeLockup({ palette = THEME_PALETTE, ...props }: LogoArtworkProps) {
  const width = MARK_SIZE + LOCKUP_GAP + WORDMARK_WIDTH;
  return (
    // biome-ignore lint/a11y/noSvgWithoutTitle: named by the caller; <Logo> wraps the artwork in role="img" with a label
    <svg xmlns="http://www.w3.org/2000/svg" viewBox={`0 0 ${width} ${MARK_SIZE}`} {...props}>
      <AcmeMark palette={palette} width={MARK_SIZE} height={MARK_SIZE} />
      <AcmeWordmark
        palette={palette}
        x={MARK_SIZE + LOCKUP_GAP}
        width={WORDMARK_WIDTH}
        height={MARK_SIZE}
      />
    </svg>
  );
}

export default defineBrand({
  ...jplimack,
  name: "Acme",
  tagline: "Tools that fit the job.",
  placeholder: false,
  logos: [
    {
      variant: "primary",
      label: "Primary lockup",
      usage: "The default, wherever there is room.",
      minWidth: 120,
      Artwork: AcmeLockup,
    },
    {
      variant: "mark",
      label: "Mark",
      usage: "Favicons, app icons and small spaces.",
      minWidth: 24,
      Artwork: AcmeMark,
    },
    {
      variant: "wordmark",
      label: "Wordmark",
      usage: "Where the mark already appears nearby.",
      minWidth: 80,
      Artwork: AcmeWordmark,
    },
  ],
});
