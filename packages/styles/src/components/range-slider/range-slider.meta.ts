import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "RangeSlider",
  category: "forms",
  description:
    "Picks a span between two numbers with a low and a high thumb, such as a price range or a time window. The thumbs can be kept a minimum distance apart.",
  a11y: [
    'Each thumb is a native <input type=range> (role=slider) named by `thumbLabels`, "Minimum" and "Maximum" by default; translate them. The group is named by the visible `label` or `aria-label`.',
    "Arrow keys move the focused thumb by `step`; Page Up, Page Down and Shift + arrows by a larger step; Home and End jump to its limits.",
    "A thumb cannot pass the other, and `minDistance` keeps them apart: the keys simply stop at the limit.",
    "`format` shapes both the visible range and the announced value text.",
    "Uses the Slider stylesheet; it has no CSS of its own.",
  ],
  cssVars: {
    "--jp-slider-length": "Height of a vertical slider. Defaults to 8rem.",
  },
  usage: {
    do: [
      "Show the value (`showValue`) so both ends are readable at once.",
      "Use `minDistance` when the two values must not collapse into one.",
    ],
    dont: ["Don't use it to pick one value; use Slider."],
  },
  related: ["Slider", "NumberInput"],
  playground: { props: { label: "Price range", showValue: true } },
});
