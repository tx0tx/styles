import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "PieChart",
  category: "charts",
  entry: "charts",
  description:
    "Shows how a few categories divide a whole, as a pie or a donut with a centre label. Prefer BarChart when there are more than five categories or the values are close.",
  parts: ["PieChart"],
  a11y: [
    "Rendered as a labelled <figure>; the plot is aria-hidden and the summary plus a visually hidden table (value and share per slice) expose every number.",
    "The legend toggles slices with aria-pressed; a slice keeps its colour when others are hidden.",
    "The centre label sits in the aria-hidden plot, so repeat its content in `summary`.",
  ],
  usage: {
    do: ['Keep to five slices or fewer and fold the rest into "Other".'],
    dont: ["Don't use a pie to compare values across charts or time; use bars."],
  },
  related: ["BarChart", "Gauge", "ChartContainer"],
  playground: {
    props: {
      title: "Plan mix",
      summary: "Team is the most common plan.",
      width: 360,
      donut: true,
      data: [
        { name: "Starter", value: 40 },
        { name: "Team", value: 45 },
        { name: "Enterprise", value: 15 },
      ],
    },
  },
});
