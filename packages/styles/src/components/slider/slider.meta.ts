import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "Slider",
  category: "forms",
  description:
    "Picks one number from a range by dragging a thumb or pressing keys. Best for approximate values where the exact number matters less than the feel, such as volume or opacity.",
  parts: ["Slider"],
  a11y: [
    "The thumb is a native <input type=range>, so it has role=slider with aria-valuemin, aria-valuemax and aria-valuenow, and works with every assistive technology.",
    "Arrow keys change the value by `step`; Page Up, Page Down and Shift + arrows by `largeStep`; Home and End jump to `min` and `max`. Vertical sliders use the same keys.",
    "Give it a name: the visible `label`, a Field's FieldLabel, or `aria-label`.",
    "`format` shapes both the visible value and the announced value text (for example percent or currency).",
    "Marks are decorative and hidden from screen readers; the announced value is the thumb's own.",
  ],
  cssVars: {
    "--jp-slider-length": "Height of a vertical slider. Defaults to 8rem.",
  },
  usage: {
    do: [
      "Show the value (`showValue`) when users need to know the exact number.",
      "Set `step` so every reachable value is meaningful.",
    ],
    dont: [
      "Don't use a slider for precise entry; use NumberInput, or pair them.",
      "Don't use it for a span between two values; use RangeSlider.",
    ],
  },
  related: ["RangeSlider", "NumberInput"],
  playground: { props: { label: "Volume", showValue: true, defaultValue: 40 } },
});
