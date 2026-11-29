import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "Treemap",
  category: "charts",
  entry: "charts",
  description:
    "Nested rectangles sized by value, for comparing many parts of a whole across one or two levels of hierarchy, such as spend by service.",
  parts: ["Treemap"],
  a11y: [
    "Rendered as a labelled <figure>; the plot is aria-hidden and a visually hidden table lists group, item, value and share.",
    "The legend lists the top-level groups as toggle buttons with aria-pressed; a group keeps its colour when others are hidden.",
    "Tile labels carry a halo in the surface colour, so they stay readable on every tile colour in both schemes.",
  ],
  usage: {
    do: ["Group items so the top level has eight or fewer groups; each gets a chart colour."],
    dont: [
      "Don't use a treemap to compare close values; area is hard to read precisely. Use BarChart.",
    ],
  },
  related: ["PieChart", "BarChart", "ChartContainer"],
  playground: {
    props: {
      title: "Repository size",
      summary: "The web app is largest.",
      width: 420,
      height: 220,
      data: [
        { name: "web-app", value: 420 },
        { name: "mobile-app", value: 310 },
        { name: "api", value: 240 },
        { name: "docs", value: 60 },
      ],
    },
  },
});
