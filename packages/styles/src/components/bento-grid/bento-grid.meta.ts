import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "BentoGrid",
  category: "marketing",
  description:
    "An asymmetric grid of feature tiles where some span several columns or rows. It uses its full layout when wide, two columns in the middle and one column when narrow.",
  parts: ["BentoGrid", "BentoItem"],
  a11y: [
    "Tiles render as a list in source order, which is also the reading and tab order; the visual arrangement never reorders the content, so put the most important tile first.",
    "Each tile's title is a real heading; set `level` to fit the page outline.",
    "Media inside a tile needs its own text alternative unless it is decorative.",
    "Tiles with the `accent` tone use the accent foreground token for text, and fall back to the system canvas under forced colours.",
  ],
  cssVars: {
    "--jp-bento-gap": "Gap between tiles. Defaults to --jp-space-4.",
    "--jp-bento-row-height": "Minimum height of one grid row. Defaults to 11rem.",
    "--jp-bento-radius": "Corner radius of a tile. Defaults to --jp-radius-xl.",
  },
  usage: {
    do: [
      "Give the most important feature the largest span, and let two or three others span two columns.",
      "Plan spans so rows fill completely in the four-column layout; sum of column spans per row should equal the column count.",
    ],
    dont: [
      "Don't use it for more than about eight tiles; use FeatureGrid for long lists.",
      "Don't rely on tile position to carry meaning; the narrow layout stacks them in source order.",
    ],
  },
  related: ["FeatureGrid", "Grid", "Card"],
  playground: { props: { columns: 4 } },
});
