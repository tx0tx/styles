import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "BarChart",
  category: "charts",
  entry: "charts",
  description:
    "Compares discrete amounts across categories. Group series side by side, stack them to show a total, or lay the bars out horizontally for long labels.",
  parts: ["BarChart"],
  a11y: [
    "Rendered as a labelled <figure>; the plot is aria-hidden and the summary plus a visually hidden table expose every value.",
    "The legend is a group of toggle buttons with aria-pressed; hidden series stay in the table.",
    "Bars are separated by a ring of the surface colour rather than relying on hue differences alone.",
  ],
  usage: {
    do: [
      'Use `orientation="horizontal"` for long category names or ranked lists.',
      "Sort ranked bars by value before passing them in.",
    ],
    dont: ["Don't truncate the value axis; bar length encodes magnitude from zero."],
  },
  related: ["LineChart", "AreaChart", "ChartContainer"],
  playground: {
    props: {
      title: "Orders by day",
      summary: "Friday is the busiest day.",
      categoryKey: "day",
      width: 420,
      series: [{ key: "orders", label: "Orders" }],
      data: [
        { day: "Mon", orders: 120 },
        { day: "Tue", orders: 150 },
        { day: "Wed", orders: 170 },
        { day: "Thu", orders: 160 },
        { day: "Fri", orders: 210 },
      ],
    },
  },
});
