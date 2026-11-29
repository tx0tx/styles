export const DIRECTION_IDS = ["forge", "aurora", "machined", "brutal"] as const;
export type DirectionId = (typeof DIRECTION_IDS)[number];

export interface Direction {
  id: DirectionId;
  name: string;
  tagline: string;
  /** Scope class carrying the direction's tokens and component treatments. */
  className: string;
}

export const DIRECTIONS: readonly Direction[] = [
  {
    id: "forge",
    name: "Forge",
    tagline: "Molten and dark-first. Ember lights only what you can act on.",
    className: "jp-style-forge",
  },
  {
    id: "aurora",
    name: "Aurora glass",
    tagline: "Frosted panes floating over a slow, luminous mesh.",
    className: "jp-style-aurora",
  },
  {
    id: "machined",
    name: "Machined",
    tagline: "Tactile hardware: bevels, recessed fields, controls that sink.",
    className: "jp-style-machined",
  },
  {
    id: "brutal",
    name: "Neo-brutal pop",
    tagline: "Thick ink, hard shadows and flat colour at full volume.",
    className: "jp-style-brutal",
  },
];

export function findDirection(id: string | undefined): Direction | undefined {
  return DIRECTIONS.find((direction) => direction.id === id);
}

/** One request for every display and body face, loaded only while the Style lab is open. */
export const FONTS_HREF =
  "https://fonts.googleapis.com/css2?family=Unbounded:wght@500;600;700" +
  "&family=Onest:wght@400;500;600;700" +
  "&family=Bricolage+Grotesque:opsz,wght@12..96,500..800" +
  "&family=Big+Shoulders+Display:wght@600;700;800" +
  "&family=Barlow:wght@400;500;600" +
  "&family=Martian+Mono:wght@400;500;600" +
  "&family=Familjen+Grotesk:wght@400;500;600;700&display=swap";
