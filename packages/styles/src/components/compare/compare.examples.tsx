import { useState } from "react";
import { Image } from "../image/image.tsx";
import { Compare } from "./compare.tsx";

const SCENE_WIDTH = 640;
const SCENE_HEIGHT = 400;
const HUE = 230;

/** Builds the same scene twice, plain or with a warm grade, as data URLs so examples never hit the network. */
function scene(graded: boolean): string {
  const hue = graded ? 40 : HUE;
  const chroma = graded ? 0.16 : 0.03;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${SCENE_WIDTH} ${SCENE_HEIGHT}"><rect width="${SCENE_WIDTH}" height="${SCENE_HEIGHT}" fill="oklch(0.8 ${chroma} ${hue})"/><circle cx="470" cy="120" r="48" fill="oklch(0.95 ${chroma} ${hue})"/><path d="M0 400 150 220 270 330 400 190 640 400Z" fill="oklch(0.35 ${chroma} ${hue})"/></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

const before = <Image src={scene(false)} alt="Mountain ridge, ungraded" />;
const after = <Image src={scene(true)} alt="Mountain ridge, warm colour grade" />;

export function Basic() {
  return (
    <div style={{ maxInlineSize: "36rem" }}>
      <Compare before={before} after={after} label="Colour grade before and after" />
    </div>
  );
}

export function Vertical() {
  return (
    <div style={{ maxInlineSize: "24rem" }}>
      <Compare
        before={before}
        after={after}
        orientation="vertical"
        ratio={1}
        defaultValue={35}
        label="Colour grade, top before and bottom after"
      />
    </div>
  );
}

export function Controlled() {
  const [value, setValue] = useState(70);
  return (
    <div style={{ maxInlineSize: "36rem" }}>
      <Compare
        before={before}
        after={after}
        value={value}
        onValueChange={setValue}
        label="Colour grade before and after"
        beforeLabel="original"
        afterLabel="graded"
      />
      <p>Showing {value}% of the original.</p>
    </div>
  );
}
