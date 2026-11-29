import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "FunnelChart",
  category: "charts",
  entry: "charts",
  description:
    "Shows how many items survive each stage of a process, labelled with the conversion from the first stage. Use it for sign-up, checkout and pipeline analysis.",
  parts: ["FunnelChart"],
  a11y: [
    "Rendered as a labelled <figure>; the plot is aria-hidden and a visually hidden table lists each stage with its value, share of the first stage and conversion from the previous stage.",
    "Stages are identified by their labels, not by colour: all stages share one hue and fade with depth.",
    "Labels carry a halo in the surface colour for legibility in both colour schemes.",
  ],
  usage: {
    do: ['Order stages from widest to narrowest and name each as an event ("Added payment").'],
    dont: ["Don't use it for stages that are not strictly sequential; use BarChart."],
  },
  related: ["BarChart", "PieChart", "ChartContainer"],
  playground: {
    props: {
      title: "Trial funnel",
      summary: "Most visitors drop before subscribing.",
      width: 420,
      height: 220,
      data: [
        { name: "Visited", value: 1000 },
        { name: "Trial", value: 400 },
        { name: "Subscribed", value: 120 },
      ],
    },
  },
});
