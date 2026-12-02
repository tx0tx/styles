import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "Meter",
  category: "data-display",
  description:
    'A small inline bar showing how large one value is within a range, for table cells and lists. Use `scale="log"` when amounts span orders of magnitude. For a task in progress use Progress; for a labelled dial use Gauge.',
  parts: ["Meter"],
  a11y: [
    'Renders role="meter" with aria-valuemin, aria-valuemax and aria-valuenow; the value is clamped to the range as the ARIA meter pattern requires.',
    "`label` is the accessible name and is required: the bar has no visible text.",
    'Pass `valueText` (for example "$1.2M") when the number alone is not meaningful to a listener. The bar never carries the value by colour alone, so show the number beside it.',
    "The fill is not animated, so there is no motion to reduce. Under forced colours the track gets a border and the fill uses the system highlight colour.",
  ],
  cssVars: {
    "--jp-meter-width": "Width of the bar. Defaults to 6rem.",
  },
  usage: {
    do: [
      "Put the formatted number next to the bar; the bar shows relative size, not the exact amount.",
      "Use one shared min and max across a column so the bars compare.",
    ],
    dont: [
      "Don't use it for progress of a task; use Progress.",
      'Don\'t use `scale="log"` with a min at or below 0; the bar then stays empty.',
    ],
  },
  related: ["Progress", "Gauge", "Sparkline"],
  playground: { props: { label: "Purchase size", value: 0.6 } },
});
