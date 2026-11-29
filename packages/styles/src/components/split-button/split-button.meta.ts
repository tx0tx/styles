import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "SplitButton",
  category: "actions",
  description:
    'A primary action with a small menu of related alternatives attached to it, such as "Merge" with "Squash and merge". Built on Base UI Menu.',
  a11y: [
    'The two halves are a role="group" named by the required `aria-label`.',
    "The menu trigger has its own accessible name (`menuLabel`) and announces expanded state to screen readers.",
    "Enter, Space or ArrowDown on the trigger opens the menu; arrow keys move between items, Home and End jump, and Escape closes and returns focus to the trigger.",
    "Type-ahead jumps to the item whose text starts with the typed letters.",
    "Disabled items are skipped by keyboard navigation but stay in the menu.",
  ],
  cssVars: {
    "--jp-split-button-radius": "Corner radius of the menu popup. Defaults to --jp-radius-md.",
  },
  usage: {
    do: [
      "Make the primary action the one most people want; the menu holds variations of it.",
      "Pass `container` when rendering inside a themed subtree.",
    ],
    dont: [
      "Don't put unrelated or destructive actions in the menu; use a separate Button.",
      "Don't nest further menus inside the items.",
    ],
  },
  related: ["Button", "ButtonGroup", "IconButton"],
  parts: ["SplitButton"],
});
