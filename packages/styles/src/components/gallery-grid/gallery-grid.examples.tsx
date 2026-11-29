import { useState } from "react";
import { Lightbox } from "../lightbox/lightbox.tsx";
import { GalleryGrid, GalleryItem } from "./gallery-grid.tsx";

const SCENE_WIDTH = 640;
const SCENE_HEIGHT = 400;

/** Builds a small gradient scene as a data URL so examples never hit the network. */
function scene(hue: number): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${SCENE_WIDTH} ${SCENE_HEIGHT}"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="oklch(0.78 0.12 ${hue})"/><stop offset="1" stop-color="oklch(0.45 0.14 ${hue + 50})"/></linearGradient></defs><rect width="${SCENE_WIDTH}" height="${SCENE_HEIGHT}" fill="url(#g)"/><circle cx="470" cy="120" r="48" fill="oklch(0.95 0.05 ${hue})"/><path d="M0 400 150 220 270 330 400 190 640 400Z" fill="oklch(0.3 0.08 ${hue + 50})"/></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

const HUE_STEP = 47;
const PHOTOS = [
  { id: "ridge", alt: "Snow-capped ridge lit orange by the sun", caption: "Ridge, 06:12" },
  { id: "valley", alt: "Valley filled with low cloud", caption: "Lower valley, day 2" },
  { id: "pass", alt: "Mountain pass with golden larches", caption: "North pass, October" },
  { id: "lake", alt: "Still lake mirroring the peaks", caption: "Lake camp, noon" },
  { id: "glacier", alt: "Blue ice at the foot of a glacier", caption: "Glacier tongue" },
  { id: "ridge-night", alt: "Ridgeline against a field of stars", caption: "Last night out" },
].map((photo, index) => ({ ...photo, src: scene(200 + index * HUE_STEP) }));

export function Basic() {
  return (
    <GalleryGrid>
      {PHOTOS.map((photo) => (
        <GalleryItem key={photo.id} caption={photo.caption}>
          <img src={photo.src} alt={photo.alt} />
        </GalleryItem>
      ))}
    </GalleryGrid>
  );
}

export function WithLightbox() {
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);
  return (
    <>
      <GalleryGrid>
        {PHOTOS.map((photo, position) => (
          <GalleryItem
            key={photo.id}
            caption={photo.caption}
            onOpen={() => {
              setIndex(position);
              setOpen(true);
            }}
          >
            <img src={photo.src} alt={photo.alt} />
          </GalleryItem>
        ))}
      </GalleryGrid>
      <Lightbox
        items={PHOTOS}
        open={open}
        onOpenChange={setOpen}
        index={index}
        onIndexChange={setIndex}
      />
    </>
  );
}

export function SmallSquareTiles() {
  return (
    <GalleryGrid size="sm" ratio={1} gap="sm">
      {PHOTOS.map((photo) => (
        <GalleryItem key={photo.id}>
          <img src={photo.src} alt={photo.alt} />
        </GalleryItem>
      ))}
    </GalleryGrid>
  );
}

export function WideTiles() {
  return (
    <GalleryGrid size="lg" ratio={16 / 9} gap="lg">
      {PHOTOS.slice(0, 4).map((photo) => (
        <GalleryItem key={photo.id} caption={photo.caption}>
          <img src={photo.src} alt={photo.alt} />
        </GalleryItem>
      ))}
    </GalleryGrid>
  );
}
