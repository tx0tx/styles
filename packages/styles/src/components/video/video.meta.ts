import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "Video",
  category: "media",
  description:
    "A native video player with a poster, caption tracks, a fixed aspect ratio and a styled play button. After the first play the browser's own controls take over, so scrubbing, volume and fullscreen stay native and accessible.",
  parts: ["Video"],
  a11y: [
    'Before the first play the only control is a real button named by `playLabel`; translate it and name the video, e.g. "Play product tour". It is removed on play and focus moves to the video, where the native controls are keyboard operable.',
    'Provide captions for any video with speech: pass `tracks` with `kind: "captions"`. Add a `descriptions` track or a transcript when the picture carries information the audio does not.',
    "Video never autoplays on its own. If you pass `autoPlay`, keep it muted and short, and respect reduced motion.",
    "Give the video an accessible name with `aria-label` or `aria-labelledby` when the surrounding text does not already name it.",
    "The poster is not announced; do not rely on it to carry meaning.",
  ],
  cssVars: {
    "--jp-video-radius": "Corner radius. Defaults to --jp-radius-md.",
    "--jp-video-ratio": "Width divided by height. Set by the `ratio` prop.",
  },
  usage: {
    do: [
      "Ship a captions track with every video that has speech.",
      "Set `ratio` to the video's real ratio so the page does not shift.",
    ],
    dont: [
      "Don't autoplay with sound.",
      "Don't rebuild playback controls; the native ones come with Video.",
    ],
  },
  related: ["Image", "AspectRatio", "Lightbox"],
});
