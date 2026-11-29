import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "GalleryGrid",
  category: "media",
  description:
    "A responsive grid of equally sized media tiles with captions. Items can open a Lightbox. Reach for it when order matters or tiles should line up; use Masonry for mixed heights.",
  parts: ["GalleryGrid", "GalleryItem"],
  a11y: [
    "Renders a list (`ul`) of figures, so screen readers announce the item count and each caption is tied to its media.",
    "When an item has `onOpen`, the media becomes a real button named by the image's alt text and marked `aria-haspopup=\"dialog\"`. Write alt text that identifies the picture, because it is also the button's name.",
    "DOM, tab and visual reading order are the same: row by row.",
    "The caption is plain text under the media; it is not the image's alt text, so describe the image in `alt` and add context in the caption.",
  ],
  cssVars: {
    "--jp-gallery-grid-radius": "Tile corner radius. Defaults to --jp-radius-md.",
    "--jp-gallery-grid-hover-scale":
      "Zoom of a tile that opens a Lightbox while hovered. Defaults to 1.04; use 1 to disable.",
    "--jp-gallery-grid-ratio": "Tile width divided by height. Set by the `ratio` prop.",
  },
  usage: {
    do: [
      "Pair `onOpen` with a Lightbox and keep the open index in state.",
      "Use `ratio` to keep rows even instead of cropping with your own CSS.",
    ],
    dont: [
      "Don't make tiles open a Lightbox when the full image adds nothing over the tile.",
      "Don't leave `alt` empty on tiles that open the Lightbox; the button would have no name.",
    ],
  },
  related: ["Lightbox", "Masonry", "Image"],
});
