import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "Combobox",
  category: "forms",
  description:
    "A text input joined to a list of options that filters as the user types. Reach for it instead of Select when there are too many options to scan. Takes the same `items` as Select.",
  parts: ["Combobox"],
  a11y: [
    "Needs a label: give the visible <label> an id and pass it as aria-labelledby (keep htmlFor so clicking the label focuses the input), or pass aria-label. Base UI hides everything outside the combobox from assistive technology while the list is open, so a label linked only by htmlFor loses its name then.",
    "Implements the ARIA combobox pattern: the input owns focus, Arrow keys move the highlight through the list, Enter selects and Escape closes.",
    "The empty-state text is announced politely when filtering leaves no match. Translate it with `emptyText`.",
    "`invalid` sets aria-invalid on the input; link the error text with aria-describedby.",
    "Only listed options can be chosen; free text is not accepted as a value.",
  ],
  cssVars: {
    "--jp-combobox-radius": "Corner radius of the input and popup. Defaults to --jp-radius-md.",
  },
  usage: {
    do: [
      "Use for long lists such as countries, people or time zones.",
      "Group long lists with `{ label, options }`.",
    ],
    dont: [
      "Don't use for fewer than about seven options; use Select or radios.",
      "Don't use when users need to enter values that are not in the list; use TagInput.",
    ],
  },
  related: ["Select", "MultiSelect", "TagInput"],
});
