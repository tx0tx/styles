import { useState } from "react";
import { Carousel, CarouselContent, CarouselSlide } from "../carousel/carousel.tsx";
import { ThumbnailStrip, ThumbnailStripItem } from "./thumbnail-strip.tsx";

const SCENE_WIDTH = 640;
const SCENE_HEIGHT = 400;

/** Builds a small gradient scene as a data URL so examples never hit the network. */
function scene(hue: number): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${SCENE_WIDTH} ${SCENE_HEIGHT}"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="oklch(0.78 0.12 ${hue})"/><stop offset="1" stop-color="oklch(0.45 0.14 ${hue + 50})"/></linearGradient></defs><rect width="${SCENE_WIDTH}" height="${SCENE_HEIGHT}" fill="url(#g)"/><circle cx="470" cy="120" r="48" fill="oklch(0.95 0.05 ${hue})"/><path d="M0 400 150 220 270 330 400 190 640 400Z" fill="oklch(0.3 0.08 ${hue + 50})"/></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

const HUE_STEP = 47;
const PHOTOS = [
  { id: "ridge", alt: "Ridge at first light" },
  { id: "valley", alt: "Valley under low cloud" },
  { id: "pass", alt: "Mountain pass in autumn" },
  { id: "lake", alt: "Still lake at noon" },
  { id: "glacier", alt: "Glacier tongue" },
  { id: "ridge-night", alt: "Ridge under stars" },
  { id: "meadow", alt: "Meadow in bloom" },
  { id: "hut", alt: "Alpine hut at dusk" },
].map((photo, index) => ({ ...photo, src: scene(200 + index * HUE_STEP) }));

export function Basic() {
  return (
    <ThumbnailStrip aria-label="Choose photo">
      {PHOTOS.map((photo) => (
        <ThumbnailStripItem key={photo.id}>
          <img src={photo.src} alt={photo.alt} />
        </ThumbnailStripItem>
      ))}
    </ThumbnailStrip>
  );
}

export function WithCarousel() {
  const [index, setIndex] = useState(0);
  return (
    <div style={{ display: "grid", gap: "0.75rem", maxInlineSize: "32rem" }}>
      <Carousel aria-label="Mountain photos" value={index} onValueChange={setIndex}>
        <CarouselContent>
          {PHOTOS.map((photo) => (
            <CarouselSlide key={photo.id}>
              <img
                src={photo.src}
                alt={photo.alt}
                style={{ display: "block", inlineSize: "100%", borderRadius: "0.5rem" }}
              />
            </CarouselSlide>
          ))}
        </CarouselContent>
      </Carousel>
      <ThumbnailStrip aria-label="Choose photo" value={index} onValueChange={setIndex}>
        {PHOTOS.map((photo) => (
          <ThumbnailStripItem key={photo.id}>
            <img src={photo.src} alt={photo.alt} />
          </ThumbnailStripItem>
        ))}
      </ThumbnailStrip>
    </div>
  );
}

export function Sizes() {
  return (
    <div style={{ display: "grid", gap: "1rem" }}>
      {(["sm", "lg"] as const).map((size) => (
        <ThumbnailStrip key={size} size={size} aria-label={`Choose photo, ${size} thumbnails`}>
          {PHOTOS.slice(0, 4).map((photo) => (
            <ThumbnailStripItem key={photo.id}>
              <img src={photo.src} alt={photo.alt} />
            </ThumbnailStripItem>
          ))}
        </ThumbnailStrip>
      ))}
    </div>
  );
}
