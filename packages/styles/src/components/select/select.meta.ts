import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "Select",
  category: "forms",
  description:
    "Picks one option from a list that opens on demand. Data-driven: pass `items` and it renders the options, groups and selected label.",
  a11y: [
    "Needs a label: point a <label htmlFor> at the select's `id`, or pass `aria-label`.",
    "Arrow keys move through options, typing jumps to a match, Enter or Space selects and Escape closes.",
    "The trigger exposes its expanded state and the list uses listbox semantics.",
    "`invalid` sets aria-invalid; link the error text with aria-describedby.",
    "Pass `name` to submit the value with a native form.",
  ],
  cssVars: {
    "--jp-select-radius": "Corner radius of the trigger and popup. Defaults to --jp-radius-md.",
  },
  usage: {
    do: [
      "Use for five or more options, or when space is tight.",
      "Group long lists with `{ label, options }`.",
    ],
    dont: [
      "Don't use for navigation or actions; use a menu.",
      "Don't use for two or three options; use radios or a segmented control.",
    ],
  },
  related: ["Input"],
});
