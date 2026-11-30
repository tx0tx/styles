import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "RadioGroup",
  category: "forms",
  description:
    "Picks exactly one of a few options that are all visible at once. RadioGroup owns the value; each Radio is one option with its label.",
  parts: ["RadioGroup", "Radio"],
  a11y: [
    "RadioGroup renders role=radiogroup; each Radio is role=radio with aria-checked. Label the group with a Fieldset legend, a Field label or `aria-label`.",
    "The group is one tab stop. Arrow keys move the selection between radios (Down and Right forward, Up and Left back, wrapping), and Space selects the focused one.",
    "Pass each label as Radio children so it shares one <label> with the dot: clicking the text selects the option.",
    "`invalid` sets aria-invalid on the group; link error text with aria-describedby, or put the group in a Field to do both.",
  ],
  cssVars: {},
  usage: {
    do: [
      "Preselect the safest or most common option when there is a sensible default.",
      'Use `orientation="horizontal"` for two or three short options.',
    ],
    dont: [
      "Don't use radios for more than about five options; use Select.",
      "Don't use radios for yes/no settings that apply immediately; use Switch.",
    ],
  },
  related: ["Checkbox", "Switch", "Select", "Fieldset"],
  playground: {
    props: { "aria-label": "Billing period", orientation: "horizontal", defaultValue: "monthly" },
  },
});
