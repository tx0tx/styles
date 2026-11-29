import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "MultiSelect",
  category: "forms",
  description:
    "Picks several options from a filterable list and shows each choice as a removable chip in the field. Takes the same `items` as Select and Combobox.",
  parts: ["MultiSelect"],
  a11y: [
    "Needs a label: point a <label htmlFor> at the control's `id`, or pass `aria-label`.",
    "The input owns focus and implements the ARIA combobox pattern. From the start of the input, ArrowLeft moves focus onto the chips; Backspace or Delete on a chip removes it.",
    "Each chip's remove button is named by `removeLabel`; translate it with the rest of the UI.",
    'Chips beyond `maxVisibleChips` collapse into a visible "+N" count but stay selected and submitted.',
    "`invalid` sets aria-invalid on the input; link the error text with aria-describedby.",
  ],
  cssVars: {
    "--jp-multi-select-radius": "Corner radius of the field and popup. Defaults to --jp-radius-md.",
  },
  usage: {
    do: [
      "Use when people pick a handful of values from a known list, such as labels or teammates.",
      "Keep `maxVisibleChips` low in narrow layouts.",
    ],
    dont: [
      "Don't use for a single choice; use Combobox or Select.",
      "Don't use when people need to type values that are not in the list; use TagInput.",
    ],
  },
  related: ["Combobox", "Select", "TagInput"],
});
