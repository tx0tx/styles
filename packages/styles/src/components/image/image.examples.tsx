import { Image } from "./image.tsx";

const PLACEHOLDER_SIZE = { width: 640, height: 400 };

/** Builds a small gradient scene as a data URL so examples never hit the network. */
function artwork(hue: number): string {
  const { width, height } = PLACEHOLDER_SIZE;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="oklch(0.78 0.12 ${hue})"/><stop offset="1" stop-color="oklch(0.45 0.14 ${hue + 50})"/></linearGradient></defs><rect width="${width}" height="${height}" fill="url(#g)"/><circle cx="470" cy="120" r="48" fill="oklch(0.95 0.05 ${hue})"/><path d="M0 400 150 220 270 330 400 190 640 400Z" fill="oklch(0.3 0.08 ${hue + 50})"/></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

const MOUNTAIN_HUE = 230;
const DUSK_HUE = 20;
const BROKEN_SRC = "data:image/png;base64,broken";

export function Basic() {
  return (
    <div style={{ maxInlineSize: "28rem" }}>
      <Image
        src={artwork(MOUNTAIN_HUE)}
        alt="Snow-capped ridge under a pale sun"
        ratio={16 / 10}
        radius="md"
      />
    </div>
  );
}

export function Ratios() {
  return (
    <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap", alignItems: "start" }}>
      <div style={{ inlineSize: "12rem" }}>
        <Image src={artwork(MOUNTAIN_HUE)} alt="Ridge, square crop" ratio={1} radius="lg" />
      </div>
      <div style={{ inlineSize: "12rem" }}>
        <Image src={artwork(DUSK_HUE)} alt="Dusk ridge, portrait crop" ratio={3 / 4} radius="lg" />
      </div>
      <div style={{ inlineSize: "8rem" }}>
        <Image src={artwork(DUSK_HUE)} alt="Dusk ridge, circular crop" ratio={1} radius="full" />
      </div>
    </div>
  );
}

export function Decorative() {
  return (
    <div style={{ maxInlineSize: "24rem" }}>
      <Image src={artwork(DUSK_HUE)} alt="" ratio={3} fit="cover" />
      <p>
        The banner above is decoration, so it has an empty alt and is skipped by screen readers.
      </p>
    </div>
  );
}

export function ErrorFallback() {
  return (
    <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap" }}>
      <div style={{ inlineSize: "14rem" }}>
        <Image src={BROKEN_SRC} alt="Team photo from the 2024 offsite" ratio={4 / 3} radius="md" />
      </div>
      <div style={{ inlineSize: "14rem" }}>
        <Image
          src={BROKEN_SRC}
          alt="Team photo from the 2025 offsite"
          ratio={4 / 3}
          radius="md"
          fallback={
            <p role="img" aria-label="Photo unavailable">
              Photo unavailable
            </p>
          }
        />
      </div>
    </div>
  );
}
