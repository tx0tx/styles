import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "ScatterChart",
  category: "charts",
  entry: "charts",
  description:
    "Shows the relationship between two numeric measures, one dot per item, with an optional third measure encoded as dot area. Use it to spot correlation and outliers.",
  parts: ["ScatterChart"],
  a11y: [
    "Rendered as a labelled <figure>; the plot is aria-hidden and a visually hidden table lists every point with its group, x, y and size.",
    "The legend toggles groups with aria-pressed.",
    "Size is a secondary encoding: the table and tooltip always give the exact number.",
  ],
  usage: {
    do: ["Name both axes with units; they double as the table column headings."],
    dont: [
      "Don't encode more than one extra dimension; use size or colour groups, not both for the same fact.",
    ],
  },
  related: ["LineChart", "BarChart", "ChartContainer"],
  playground: {
    props: {
      title: "Latency against load",
      summary: "Latency rises with load.",
      xLabel: "Requests per second",
      yLabel: "Latency (ms)",
      width: 420,
      groups: [
        {
          key: "api",
          label: "API",
          points: [
            { x: 100, y: 40 },
            { x: 200, y: 55 },
            { x: 300, y: 80 },
            { x: 400, y: 120 },
          ],
        },
      ],
    },
  },
});
