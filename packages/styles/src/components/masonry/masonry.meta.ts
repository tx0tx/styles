import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "Masonry",
  category: "media",
  description:
    "A multi-column layout for items of different heights, such as photos or cards, that packs them tightly with no row gaps. Pure CSS, so it also renders in server components.",
  parts: ["Masonry"],
  a11y: [
    'Masonry adds no roles. Give it `role="list"` with `role="listitem"` children, or render a real list, when the items are a set.',
    "Default flow uses CSS columns: items fill the first column top to bottom, then the next. DOM order, tab order and screen reader order all follow that, so they agree with each other, but a sighted person scanning across rows sees 1, 4, 7 instead of 1, 2, 3.",
    "`preserveOrder` deals items across the columns so rows read 1, 2, 3 visually. The trade-off is that the DOM is now grouped by column, so tab and screen reader order (1, 4, 7, 2, 5, 8) no longer matches the visual reading order. Prefer the default flow for content where order is incidental, and GalleryGrid when sequence matters to keyboard users.",
    "`preserveOrder` needs an exact column count and does not reflow to fewer columns on narrow screens; change `columns` yourself with a media query.",
  ],
  cssVars: {
    "--jp-masonry-column-width": "Minimum column width in the default flow. Defaults to 14rem.",
    "--jp-masonry-columns": "Column count. Set by the `columns` prop.",
  },
  usage: {
    do: [
      "Give images a `ratio` or intrinsic size so columns do not reflow while they load.",
      "Use the default flow when order is not meaningful, such as a mood board.",
    ],
    dont: [
      "Don't use Masonry for ranked or chronological results where keyboard order matters; use GalleryGrid.",
      "Don't pass wrapper fragments as children with `preserveOrder`; each direct child is one item.",
    ],
  },
  related: ["GalleryGrid", "Image"],
});
