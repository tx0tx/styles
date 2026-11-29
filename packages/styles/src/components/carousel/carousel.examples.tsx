import {
  Carousel,
  CarouselContent,
  CarouselDots,
  CarouselNext,
  CarouselPrevious,
  CarouselSlide,
} from "./carousel.tsx";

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
].map((photo, index) => ({ ...photo, src: scene(200 + index * HUE_STEP) }));

const imageStyle = { display: "block", inlineSize: "100%", borderRadius: "0.5rem" } as const;

function Slides() {
  return (
    <CarouselContent>
      {PHOTOS.map((photo) => (
        <CarouselSlide key={photo.id}>
          <img src={photo.src} alt={photo.alt} style={imageStyle} />
        </CarouselSlide>
      ))}
    </CarouselContent>
  );
}

export function Basic() {
  return (
    <div style={{ maxInlineSize: "32rem" }}>
      <Carousel aria-label="Mountain photos">
        <Slides />
        <CarouselPrevious />
        <CarouselNext />
        <CarouselDots />
      </Carousel>
    </div>
  );
}

export function Looping() {
  return (
    <div style={{ maxInlineSize: "32rem" }}>
      <Carousel aria-label="Looping mountain photos" loop>
        <Slides />
        <CarouselPrevious />
        <CarouselNext />
      </Carousel>
    </div>
  );
}

export function ThreePerView() {
  return (
    <Carousel aria-label="Mountain photo reel" slidesPerView={3}>
      <Slides />
      <CarouselPrevious />
      <CarouselNext />
      <CarouselDots />
    </Carousel>
  );
}

export function Autoplay() {
  return (
    <div style={{ maxInlineSize: "32rem" }}>
      <Carousel aria-label="Featured photos" autoplay autoplayInterval={6000} loop>
        <Slides />
        <CarouselDots />
      </Carousel>
    </div>
  );
}

export function Translated() {
  return (
    <div style={{ maxInlineSize: "32rem" }}>
      <Carousel
        aria-label="Fotos de montana"
        roleDescription="carrusel"
        slideRoleDescription="diapositiva"
        slideLabel={(position, total) => `${position} de ${total}`}
      >
        <Slides />
        <CarouselPrevious label="Diapositiva anterior" />
        <CarouselNext label="Diapositiva siguiente" />
        <CarouselDots
          label="Elegir diapositiva"
          dotLabel={(position, total) => `Ir a la diapositiva ${position} de ${total}`}
        />
      </Carousel>
    </div>
  );
}
