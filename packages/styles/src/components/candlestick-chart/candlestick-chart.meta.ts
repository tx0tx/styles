import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "CandlestickChart",
  category: "charts",
  entry: "charts/financial",
  description:
    "Open-high-low-close candles with an optional volume histogram, a crosshair and a pannable time scale, drawn on canvas with lightweight-charts. Import it from the financial entry point.",
  parts: ["CandlestickChart"],
  a11y: [
    "The canvas is aria-hidden. A visually hidden table lists the open, high, low, close and volume of the candles in the visible range and updates as the user pans or zooms; `summary` states the takeaway.",
    "Up candles are hollow and down candles are filled, so direction does not rely on telling the success and danger colours apart.",
    "The hover readout repeats the table values for sighted pointer users only.",
  ],
  usage: {
    do: [
      "Import from `@jplimack/styles/charts/financial` so apps that never chart never load lightweight-charts.",
      "Give a fixed `width` or a container with a width; the chart fills it and follows resizes.",
    ],
    dont: [
      "Don't render it on the server for content; the canvas draws after mount, so rely on `summary` for first paint.",
    ],
  },
  related: ["LineChart", "BarChart", "ChartContainer"],
  playground: {
    props: {
      title: "ACME daily price",
      summary: "ACME rose over three sessions.",
      width: 420,
      height: 240,
      data: [
        { time: "2025-03-03", open: 182.4, high: 185.9, low: 181.2, close: 184.7 },
        { time: "2025-03-04", open: 184.7, high: 186.3, low: 183.1, close: 183.6 },
        { time: "2025-03-05", open: 183.6, high: 188.8, low: 183.2, close: 188.1 },
      ],
    },
  },
});
