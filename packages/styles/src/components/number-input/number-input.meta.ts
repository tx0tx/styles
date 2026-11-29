import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "NumberInput",
  category: "forms",
  description:
    "A numeric field with minus and plus buttons, arrow-key stepping, bounds and locale-aware formatting for percentages, currency and units.",
  a11y: [
    'The field is a text input with aria-roledescription "Number field", so formatted text like "$1,200" stays editable and is announced as typed.',
    "Arrow Up and Down step by `step`; Shift + arrows by `largeStep`; Alt + arrows by `smallStep`; Home and End jump to `min` and `max` when they are set.",
    'The stepper buttons are named by `decrementLabel` and `incrementLabel` ("Decrease" and "Increase"); translate them. They are disabled at the bounds.',
    "Typed values are clamped into [min, max] when the field loses focus.",
    "Needs a label: a <label htmlFor>, a Field with FieldLabel, or `aria-label`.",
  ],
  cssVars: {
    "--jp-number-input-radius": "Corner radius. Defaults to --jp-radius-md.",
  },
  usage: {
    do: [
      "Set `min` and `max` whenever the domain has real bounds.",
      "Use `format` for currency and percentages instead of formatting strings yourself.",
    ],
    dont: [
      "Don't use it for identifiers such as phone or card numbers; use Input with inputMode=numeric.",
      "Don't use it when users drag to approximate; use Slider.",
    ],
  },
  related: ["Input", "Slider", "Field"],
  playground: { props: { defaultValue: 5, min: 0, max: 10, "aria-label": "Quantity" } },
});
