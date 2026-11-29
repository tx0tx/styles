import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "Heatmap",
  category: "charts",
  entry: "charts",
  description:
    "A grid of cells whose colour encodes a value, for patterns across two categories such as day by hour or cohort by week. Drawn in plain SVG with a sequential scale between two tokens.",
  parts: ["Heatmap"],
  a11y: [
    'The SVG is a role="grid" with rows and gridcells; each cell\'s aria-label reads "row, column: value" (or the empty label), so values are announced on focus.',
    "One tab stop: Tab enters the grid on the active cell, arrow keys move by cell, Home and End jump to the row ends.",
    "Colour is a secondary encoding: every value is available as the cell label, and `showValues` prints it.",
    "Focused cells get a ring from --jp-color-ring; in forced-colors mode the scale is preserved and the ring uses Highlight.",
  ],
  cssVars: {
    "--jp-heatmap-low": "Colour at the low end of the scale. Defaults to --jp-color-accent-subtle.",
    "--jp-heatmap-high": "Colour at the high end of the scale. Defaults to --jp-chart-1.",
  },
  usage: {
    do: [
      "Set `min` and `max` explicitly when comparing several heatmaps so their scales match.",
      "Use `showValues` for small grids where exact numbers matter.",
    ],
    dont: ["Don't use it for more than a few dozen cells per axis; the labels will not fit."],
  },
  related: ["BarChart", "LineChart", "ChartContainer"],
  playground: {
    props: {
      title: "Deploys per day",
      summary: "Deploys cluster on Tuesday and Thursday.",
      width: 360,
      rows: ["Week 1", "Week 2"],
      columns: ["Mon", "Tue", "Wed", "Thu", "Fri"],
      values: [
        [2, 6, 3, 7, 1],
        [3, 7, 2, 8, 2],
      ],
    },
  },
});
