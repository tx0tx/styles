import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "AreaChart",
  category: "charts",
  entry: "charts",
  description:
    "A line chart with the area below filled, stacked to show how parts add up or overlapping to compare series. Use it when volume matters as much as direction.",
  parts: ["AreaChart"],
  a11y: [
    "Rendered as a labelled <figure>; the plot is aria-hidden and the summary plus a visually hidden table expose every value.",
    "The legend is a group of toggle buttons with aria-pressed; hidden series stay in the table.",
    "Fills are gradients of the series colour, and each area also has a solid outline, so the edge stays visible against the surface in both colour schemes.",
  ],
  usage: {
    do: ["Use `stacked` only when the series sum to a meaningful total."],
    dont: ["Don't overlap more than three series; the lower ones become unreadable."],
  },
  related: ["LineChart", "BarChart", "Sparkline", "ChartContainer"],
  playground: {
    props: {
      title: "Weekly signups",
      summary: "Signups rose through the week.",
      xKey: "day",
      width: 420,
      series: [{ key: "signups", label: "Signups" }],
      data: [
        { day: "Mon", signups: 120 },
        { day: "Tue", signups: 150 },
        { day: "Wed", signups: 170 },
        { day: "Thu", signups: 160 },
        { day: "Fri", signups: 210 },
      ],
    },
  },
});
