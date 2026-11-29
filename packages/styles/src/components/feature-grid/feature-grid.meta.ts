import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "FeatureGrid",
  category: "marketing",
  description:
    "A section that presents product features in two, three or four columns, each with an icon tile, title, description and optional link. Columns collapse with the grid's own width.",
  parts: ["FeatureGrid", "Feature"],
  a11y: [
    "Features render as a list, so screen readers announce the count.",
    "The icon tile is hidden from assistive technology; the title must carry the meaning on its own.",
    "Set `level` on FeatureGrid and on each Feature so the headings fit the page outline.",
    'Give each Feature link a label that names the feature, not just "Learn more".',
  ],
  cssVars: {
    "--jp-feature-grid-padding": "Vertical padding of the section.",
    "--jp-feature-grid-gap": "Row and column gap between features.",
    "--jp-feature-icon-size": "Width and height of the icon tile. Defaults to --jp-control-lg.",
    "--jp-feature-icon-radius": "Corner radius of the icon tile. Defaults to --jp-radius-lg.",
  },
  usage: {
    do: [
      "Keep to one idea per feature, with a title of four words or fewer.",
      "Use 3 columns for six features and 4 for eight.",
    ],
    dont: [
      "Don't mix features with and without icons in one grid.",
      "Don't use it for unrelated content; use BentoGrid when items differ in weight.",
    ],
  },
  related: ["BentoGrid", "Grid", "Card"],
});
