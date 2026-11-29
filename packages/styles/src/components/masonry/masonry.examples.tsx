import { Masonry } from "./masonry.tsx";

const HEIGHTS = [9, 13, 7, 11, 15, 8, 12, 10, 14];
const HUE_STEP = 37;
const TALL_FROM = 11;

const SWATCHES = HEIGHTS.map((height, index) => ({
  id: `swatch-${index + 1}`,
  number: index + 1,
  height,
  hue: (index * HUE_STEP) % 360,
}));

/** Builds a tinted tile as a data URL so examples never hit the network. */
function tile(height: number, hue: number): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 12 ${height}"><rect width="12" height="${height}" fill="oklch(0.75 0.1 ${hue})"/><circle cx="6" cy="${height / 2}" r="3" fill="oklch(0.92 0.05 ${hue})"/></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

const imageStyle = { display: "block", inlineSize: "100%", borderRadius: "0.5rem" } as const;

export function Basic() {
  return (
    <Masonry columns={3}>
      {SWATCHES.map((swatch) => (
        <img
          key={swatch.id}
          src={tile(swatch.height, swatch.hue)}
          alt={`Swatch ${swatch.number}, ${swatch.height >= TALL_FROM ? "tall" : "short"} tile`}
          style={imageStyle}
        />
      ))}
    </Masonry>
  );
}

export function TightGap() {
  return (
    <Masonry columns={4} gap="2">
      {SWATCHES.map((swatch) => (
        <img
          key={swatch.id}
          src={tile(swatch.height, swatch.hue)}
          alt={`Colour study ${swatch.number}`}
          style={imageStyle}
        />
      ))}
    </Masonry>
  );
}

export function PreserveReadingOrder() {
  return (
    <Masonry columns={3} preserveOrder>
      {SWATCHES.map((swatch) => (
        <img
          key={swatch.id}
          src={tile(swatch.height, swatch.hue)}
          alt={`Release ${swatch.number}, newest first`}
          style={imageStyle}
        />
      ))}
    </Masonry>
  );
}
