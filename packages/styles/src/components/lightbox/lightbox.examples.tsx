import { useState } from "react";
import { Button } from "../button/button.tsx";
import { DialogTrigger } from "../dialog/dialog.tsx";
import { Lightbox } from "./lightbox.tsx";

const SCENE_WIDTH = 640;
const SCENE_HEIGHT = 400;

/** Builds a small gradient scene as a data URL so examples never hit the network. */
function scene(hue: number): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${SCENE_WIDTH} ${SCENE_HEIGHT}"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="oklch(0.78 0.12 ${hue})"/><stop offset="1" stop-color="oklch(0.45 0.14 ${hue + 50})"/></linearGradient></defs><rect width="${SCENE_WIDTH}" height="${SCENE_HEIGHT}" fill="url(#g)"/><circle cx="470" cy="120" r="48" fill="oklch(0.95 0.05 ${hue})"/><path d="M0 400 150 220 270 330 400 190 640 400Z" fill="oklch(0.3 0.08 ${hue + 50})"/></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

const HUE_STEP = 47;
const SLIDES = [
  { alt: "Ridge at first light", caption: "Ridge at first light, 06:12" },
  { alt: "Valley under low cloud", caption: "Valley under low cloud" },
  { alt: "Mountain pass in autumn", caption: "Mountain pass in autumn" },
  { alt: "Still lake at noon", caption: "Still lake at noon" },
].map((slide, index) => ({ ...slide, src: scene(200 + index * HUE_STEP) }));

export function Basic() {
  return (
    <Lightbox items={SLIDES}>
      <DialogTrigger render={<Button variant="outline" />}>View photos</DialogTrigger>
    </Lightbox>
  );
}

export function Looping() {
  return (
    <Lightbox items={SLIDES} loop defaultIndex={1}>
      <DialogTrigger render={<Button variant="outline" />}>Open looping viewer</DialogTrigger>
    </Lightbox>
  );
}

export function Controlled() {
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(2);
  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>
        Open at photo {index + 1}
      </Button>
      <Lightbox
        items={SLIDES}
        open={open}
        onOpenChange={setOpen}
        index={index}
        onIndexChange={setIndex}
        counterLabel={(position, total) => `Photo ${position} / ${total}`}
      />
    </>
  );
}
