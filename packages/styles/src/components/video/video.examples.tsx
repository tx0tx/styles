import { Video } from "./video.tsx";

const POSTER_WIDTH = 640;
const POSTER_HEIGHT = 360;
// An empty WebVTT file: a real deployment points at the captions for the video.
const CAPTIONS_SRC = "data:text/vtt;charset=utf-8,WEBVTT%0A";

/** Builds a poster frame as a data URL so examples never hit the network. */
function poster(hue: number): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${POSTER_WIDTH} ${POSTER_HEIGHT}"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="oklch(0.7 0.13 ${hue})"/><stop offset="1" stop-color="oklch(0.38 0.12 ${hue + 60})"/></linearGradient></defs><rect width="${POSTER_WIDTH}" height="${POSTER_HEIGHT}" fill="url(#g)"/></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

const CAPTIONS = [
  { src: CAPTIONS_SRC, kind: "captions", srcLang: "en", label: "English", default: true },
] as const;

export function Basic() {
  return (
    <div style={{ maxInlineSize: "36rem" }}>
      <Video
        poster={poster(250)}
        tracks={[...CAPTIONS]}
        aria-label="Product tour"
        playLabel="Play product tour"
      />
    </div>
  );
}

export function SquareRatio() {
  return (
    <div style={{ maxInlineSize: "20rem" }}>
      <Video
        poster={poster(20)}
        tracks={[...CAPTIONS]}
        ratio={1}
        aria-label="Team introduction"
        playLabel="Play team introduction"
      />
    </div>
  );
}

export function NativeControlsOnly() {
  return (
    <div style={{ maxInlineSize: "36rem" }}>
      <Video
        poster={poster(150)}
        tracks={[...CAPTIONS]}
        overlay={false}
        aria-label="Release walkthrough"
      />
    </div>
  );
}
