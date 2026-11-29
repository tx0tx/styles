import { AspectRatio } from "./aspect-ratio.tsx";

const MOUNTAIN =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 90"><rect width="160" height="90" fill="#cbd5e1"/><path d="M0 90 50 30 80 60 110 20 160 90Z" fill="#64748b"/></svg>',
  );

export function Widescreen() {
  return (
    <AspectRatio ratio={16 / 9} style={{ maxWidth: "24rem" }}>
      <img src={MOUNTAIN} alt="Snow-capped mountain range at dusk" />
    </AspectRatio>
  );
}

export function Square() {
  return (
    <AspectRatio ratio={1} style={{ maxWidth: "12rem" }}>
      <img src={MOUNTAIN} alt="Avatar placeholder showing a mountain" />
    </AspectRatio>
  );
}

export function Video() {
  return (
    <AspectRatio ratio={16 / 9} style={{ maxWidth: "24rem" }}>
      <video controls aria-label="Product walkthrough" poster={MOUNTAIN}>
        <track kind="captions" />
      </video>
    </AspectRatio>
  );
}
