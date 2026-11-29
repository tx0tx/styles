import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "RadarChart",
  category: "charts",
  entry: "charts",
  description:
    "Compares one or more profiles across several measures on the same scale, one spoke per measure. Use it for scorecards with four to eight axes.",
  parts: ["RadarChart"],
  a11y: [
    "Rendered as a labelled <figure>; the plot is aria-hidden and the visually hidden table has one row per axis and one column per series.",
    "The legend toggles series with aria-pressed.",
    "Polygons are outlined as well as filled, so overlapping series stay distinguishable.",
  ],
  usage: {
    do: ["Keep every axis on the same scale and unit."],
    dont: ["Don't use a radar for time series or for more than three series."],
  },
  related: ["BarChart", "LineChart", "ChartContainer"],
  playground: {
    props: {
      title: "Team health",
      summary: "Delivery is strongest.",
      axisKey: "area",
      width: 360,
      series: [{ key: "team", label: "Team" }],
      data: [
        { area: "Delivery", team: 88 },
        { area: "Quality", team: 84 },
        { area: "Morale", team: 61 },
        { area: "Learning", team: 72 },
      ],
    },
  },
});
