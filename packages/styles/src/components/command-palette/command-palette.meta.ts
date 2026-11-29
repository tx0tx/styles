import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "CommandPalette",
  category: "navigation",
  description:
    "A searchable list of commands in a dialog, opened with Cmd+K or Ctrl+K. Typing filters the items, the arrow keys move the selection and Enter runs it. Built on cmdk, shown in the Dialog component.",
  parts: [
    "CommandPalette",
    "CommandPaletteInput",
    "CommandPaletteList",
    "CommandPaletteGroup",
    "CommandPaletteItem",
    "CommandPaletteEmpty",
    "CommandPaletteLoading",
  ],
  a11y: [
    "The palette is a modal dialog named by `label`; focus moves to the search field when it opens, is trapped while open and returns to the opener on close.",
    "The search field is a combobox controlling a listbox of options. Arrow keys move the active option without leaving the field, Home and End jump, Enter runs it and Escape closes the palette.",
    "Disabled items are announced as disabled and cannot be chosen.",
    "The empty and loading messages are announced; loading uses a progressbar named by `label`.",
    "Shortcut hints on items are visual only and do not bind the keys.",
    "`useCommandPaletteShortcut` binds Cmd+K and Ctrl+K and calls preventDefault, so the browser's own shortcut does not fire. Also provide a visible button that opens the palette.",
    "Translate `label`, the placeholder, and the empty and loading text through their props.",
  ],
  usage: {
    do: [
      "Add `keywords` for synonyms people might type, such as `theme` for Toggle dark mode.",
      "Group commands with CommandPaletteGroup and give each group a short heading.",
      "Offer a visible button that opens the palette too.",
    ],
    dont: [
      "Don't use it as a form field for picking a value; use Combobox.",
      "Don't put long forms or confirmation steps in it; an item should run or navigate.",
      "Don't give two items the same value; pass `value` when labels repeat.",
    ],
  },
  related: ["Dialog", "Menu", "Combobox", "Kbd"],
});
