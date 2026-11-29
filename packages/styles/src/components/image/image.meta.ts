import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "Image",
  category: "media",
  description:
    "An image with a reserved aspect ratio, lazy loading, a skeleton while it loads and a fallback when it fails. Use it for any content image that should not shift the layout.",
  parts: ["Image"],
  a11y: [
    "`alt` is required by the type. Describe what the image shows, or pass an empty string when it is decorative so assistive technology skips it.",
    "The skeleton is hidden from assistive technology; the image keeps its text alternative the whole time.",
    "The default error fallback is an image role named by `alt` (or hidden when `alt` is empty). A custom `fallback` must carry its own text alternative.",
    "Setting `ratio` reserves space before load, which prevents layout shift for people who magnify or zoom.",
  ],
  cssVars: {
    "--jp-image-radius": "Corner radius. Set by the `radius` prop; override to use any length.",
    "--jp-image-ratio": "Width divided by height. Set by the `ratio` prop.",
  },
  usage: {
    do: [
      "Set `ratio` for images whose size you know so the page does not jump.",
      'Use `loading="eager"` for the one image visible on first paint.',
      "Write alt text that conveys purpose, not just appearance.",
    ],
    dont: [
      'Don\'t put "image of" in alt text; screen readers already announce an image.',
      "Don't drop `alt`; use an empty string for decorative images.",
    ],
  },
  related: ["AspectRatio", "Skeleton", "GalleryGrid"],
});
