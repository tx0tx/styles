import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "Fieldset",
  category: "forms",
  description:
    "Groups related fields under a legend, such as an address or a set of radios. It is a native <fieldset>, so assistive tech announces the legend before each control inside.",
  parts: ["Fieldset", "FieldsetLegend"],
  a11y: [
    "A native <fieldset> and <legend>: screen readers announce the legend as the group name when focus enters it.",
    "Put FieldsetLegend first inside the Fieldset. Use `visuallyHidden` when the group is obvious visually but still needs a name.",
    "The native `disabled` attribute disables every native control inside, but not custom controls such as Checkbox or Slider; disable those individually.",
  ],
  cssVars: {
    "--jp-fieldset-radius": "Corner radius of the `boxed` variant. Defaults to --jp-radius-md.",
  },
  usage: {
    do: [
      "Use it for radios and checkbox groups, where the legend is the question.",
      "Use it for blocks of fields that belong together, such as an address.",
    ],
    dont: ["Don't use it around a single field; a Field with a label is enough."],
  },
  related: ["Field", "RadioGroup", "CheckboxGroup", "Form"],
  playground: { children: "Contents" },
});
