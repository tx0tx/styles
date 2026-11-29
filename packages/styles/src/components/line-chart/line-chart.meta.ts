import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "LineChart",
  category: "charts",
  entry: "charts",
  description:
    "Plots how one or more measures change across an ordered axis such as time. Use it for trends; use BarChart to compare discrete amounts.",
  parts: ["LineChart"],
  a11y: [
    "Rendered as a labelled <figure>; the plot is aria-hidden and the summary plus a visually hidden table expose every value.",
    "The legend is a group of toggle buttons with aria-pressed; hidden series stay in the table.",
    "Hover tooltips are an enhancement only: nothing is available there that is not in the table.",
  ],
  usage: {
    do: [
      "Use a reference line for a target or SLO and a reference area for an acceptable band.",
      "Pass `categoryFormatter` built on Intl.DateTimeFormat for date axes.",
    ],
    dont: ["Don't plot two measures with different units on one axis; use two charts."],
  },
  related: ["AreaChart", "BarChart", "Sparkline", "ChartContainer"],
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
