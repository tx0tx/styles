import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "Sparkline",
  category: "charts",
  entry: "charts",
  description:
    "A tiny line, area or bar chart without axes, for showing the shape of a trend beside a number in a table cell, stat tile or list row.",
  parts: ["Sparkline"],
  a11y: [
    'Renders an <svg role="img"> whose aria-label is generated from `label` and the trend, e.g. "Daily signups, up from 12 to 48". Pass `describe` to translate or reword it.',
    "A sparkline shows shape only; put the current value in text next to it.",
    "Colour is decorative: direction is stated in the accessible name.",
  ],
  usage: {
    do: ["Place the latest value as text beside the sparkline."],
    dont: ["Don't use a sparkline when the reader needs exact values; use LineChart."],
  },
  related: ["LineChart", "AreaChart", "BarChart"],
  playground: {
    props: { label: "Daily signups", data: [12, 15, 14, 19, 24, 22, 31, 36, 41, 48] },
  },
});
