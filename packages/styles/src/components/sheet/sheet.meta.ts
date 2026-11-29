import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "Sheet",
  category: "overlays",
  description:
    "A bottom sheet for small screens: it rises from the bottom edge with a drag handle, can rest at several snap heights and is dragged down to dismiss. Drawer is the edge-anchored slide-out for any side; Sheet is the touch-first bottom preset.",
  parts: [
    "Sheet",
    "SheetTrigger",
    "SheetContent",
    "SheetHeader",
    "SheetTitle",
    "SheetDescription",
    "SheetBody",
    "SheetFooter",
    "SheetClose",
  ],
  a11y: [
    "A sheet behaves as a modal dialog: focus moves in when it opens, is trapped, and returns to the trigger when it closes; the page behind is inert.",
    "Escape and a click on the backdrop close it. Dragging is a pointer and touch convenience only, so every sheet also needs a keyboard route to dismiss: Escape always works, and `showClose` adds a visible button.",
    "The drag handle is decorative and hidden from assistive technology.",
    "SheetTitle is required: it names the sheet.",
    "The close button's name comes from `closeLabel`; translate it with the rest of the UI.",
    "Changing snap points is a drag gesture. Do not hide controls that are only reachable at the tallest snap point.",
  ],
  cssVars: {
    "--jp-sheet-radius": "Corner radius of the top edge. Defaults to --jp-radius-xl.",
  },
  usage: {
    do: [
      "Use a sheet on phones for pickers, share menus and short forms that sit within thumb reach.",
      "Give snap points a compact peek first and a tall state last, e.g. `[0.4, 1]`.",
      "Use Drawer instead when the panel must slide from the start, end or top edge, or on wide screens.",
    ],
    dont: [
      "Don't use a sheet for a decision that must be answered; use AlertDialog.",
      "Don't put controls only reachable through a drag gesture.",
    ],
  },
  related: ["Drawer", "Dialog", "Popover"],
});
