import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "FocusTrap",
  category: "utilities",
  description:
    "Keeps keyboard focus inside a region while it is active, then returns focus to where it was. For custom overlays; Dialog already does this.",
  a11y: [
    "On activation focus moves to the first tabbable child, or to the container when there is none.",
    "Tab on the last child wraps to the first, and Shift+Tab on the first wraps to the last.",
    "On deactivation or unmount focus returns to the previously focused element if it is still in the document.",
    "Only the Tab key is intercepted. Pointer clicks outside, and content portalled out of the trap, can still take focus.",
    "A trap needs an escape route: give the region a close control and handle Escape.",
  ],
  usage: {
    do: [
      "Wrap the content of a custom modal-like region such as a command palette or inline editor.",
      "Pair it with an obvious way to close the region.",
    ],
    dont: [
      "Don't use it around Dialog, Select or Menu content; they manage focus themselves.",
      "Don't leave it active on regions the user can't dismiss.",
    ],
  },
  related: ["Portal", "Dialog"],
  playground: { children: "Trapped content" },
});
