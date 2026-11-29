import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "ThumbnailStrip",
  category: "media",
  description:
    "A scrollable row of thumbnails where one is selected. Drive a Carousel or Lightbox by sharing the selected index through `value` and `onValueChange`.",
  parts: ["ThumbnailStrip", "ThumbnailStripItem"],
  a11y: [
    'Radio-group semantics were chosen over a listbox: selecting a thumbnail changes the main view straight away, exactly like choosing one radio, and a radio group gives screen readers "1 of 6, selected" with no extra ARIA. A listbox would add a composite widget with virtual focus for no gain.',
    "The strip is a `radiogroup` and each thumbnail a `radio` button. One thumbnail is in the tab order; Arrow keys move to and select the neighbour (swapped in right-to-left layouts).",
    "Each thumbnail's name comes from its image's alt text. Give every image real alt text, matching the item it represents; a name like \"image 3\" is not enough.",
    'Name the group with `aria-label` (for example "Choose photo") and translate it.',
    "Selection is shown by a thicker border and full opacity, not colour alone, and by `Highlight` in forced-colors mode. The selected thumbnail is scrolled into view when the index changes elsewhere.",
  ],
  cssVars: {
    "--jp-thumbnail-strip-radius": "Thumbnail corner radius. Defaults to --jp-radius-md.",
    "--jp-thumbnail-strip-ratio": "Thumbnail width divided by height. Defaults to 1.",
  },
  usage: {
    do: [
      "Keep the strip and the main view on one shared index in your component state.",
      "Use the same alt text in the strip and in the main view.",
    ],
    dont: [
      "Don't use it for navigation between pages; use Tabs or links.",
      "Don't put anything but one image in an item.",
    ],
  },
  related: ["Carousel", "Lightbox", "GalleryGrid"],
});
