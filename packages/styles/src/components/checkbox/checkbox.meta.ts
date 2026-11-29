import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "Checkbox",
  category: "forms",
  description:
    "A box that is checked, unchecked or mixed. Use it for independent yes/no choices and for picking several options from a list; CheckboxGroup keeps the list's values together.",
  parts: ["Checkbox", "CheckboxGroup"],
  a11y: [
    "The box has role=checkbox and aria-checked (true, false or mixed when `indeterminate`). Space toggles it.",
    "Pass the label as children: it shares one <label> with the box, so clicking the text toggles it and the text is the accessible name. Without children, set `aria-label`.",
    "Label a CheckboxGroup with a Fieldset legend or `aria-labelledby`; it renders role=group.",
    "A `parent` checkbox shows the mixed state when only some of its group's boxes are checked and checks or clears them all.",
    "`invalid` sets aria-invalid; link error text with aria-describedby, or put the box in a Field to do both.",
  ],
  cssVars: {
    "--jp-checkbox-radius": "Corner radius of the box. Defaults to --jp-radius-sm.",
  },
  usage: {
    do: [
      "Use a checkbox for choices applied on submit; use Switch for settings that apply immediately.",
      'Write labels that read true when checked: "Email me product updates".',
    ],
    dont: [
      "Don't use checkboxes for mutually exclusive options; use RadioGroup.",
      "Don't use `indeterminate` as a third value of your own; it only shows partial selection.",
    ],
  },
  related: ["RadioGroup", "Switch", "Fieldset", "Field"],
  playground: { children: "Email me product updates" },
});
