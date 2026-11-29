import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "ChartContainer",
  category: "charts",
  entry: "charts",
  description:
    "The frame every chart sits in: title, description, interactive legend, and a visually hidden data table. Use it directly to build a chart the library does not ship; ChartLegend, ChartTooltipContent and ChartDataTable are exported for the same purpose.",
  parts: ["ChartContainer", "ChartLegend", "ChartTooltipContent", "ChartDataTable"],
  a11y: [
    "Renders a <figure> labelled by the title and described by the description and summary.",
    "The plot itself is aria-hidden: the summary and the visually hidden data table carry the numbers for screen-reader and keyboard users.",
    "Legend items are real buttons with aria-pressed (true = series shown); hidden series are also struck through, so state is not colour-only.",
    "Series colours come from --jp-chart-1 to --jp-chart-8 and never carry meaning alone: the legend, tooltip and table name every series.",
  ],
  cssVars: {
    "--jp-chart-tooltip-radius": "Tooltip corner radius. Defaults to --jp-radius-lg.",
  },
  usage: {
    do: [
      'Write `summary` as the takeaway ("Revenue grew 18% over the quarter"), not a restatement of the title.',
      "Give a fixed `width` for server-rendered or tested output; omit it to fill the container.",
    ],
    dont: [
      "Don't rely on hover for information that is not also in the data table.",
      'Don\'t use more than eight series; fold the rest into "Other" or split into small multiples.',
    ],
  },
  related: ["LineChart", "BarChart", "Card"],
});
