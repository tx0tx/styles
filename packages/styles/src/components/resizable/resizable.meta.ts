import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "ResizablePanels",
  category: "layout",
  description:
    "Two or more panels separated by draggable, keyboard-operable handles. Use it for editors, inspectors and side panels where users decide how much space each region gets.",
  parts: ["ResizablePanels", "ResizablePanel", "ResizableHandle"],
  a11y: [
    'Each ResizableHandle is a focusable role="separator" with aria-valuenow, aria-valuemin and aria-valuemax (the size of the panel before it, as a percentage) and aria-controls pointing at that panel.',
    "Arrow keys along the layout axis move the handle by `keyboardStep`; Home and End jump to the smallest and largest size the neighbouring panels allow. Left and right swap in right-to-left layouts.",
    'Give every handle an `aria-label` that says what it resizes, such as "Resize sidebar".',
    "Minimum and maximum sizes are enforced for pointer and keyboard alike, so no panel can be resized out of reach.",
  ],
  cssVars: {
    "--jp-resizable-handle-color": "Handle colour at rest. Defaults to --jp-color-border.",
    "--jp-resizable-size": "Flex ratio of a panel. Set from the group's sizes.",
  },
  usage: {
    do: [
      "Give ResizablePanels a definite size (height for vertical, width and height for horizontal).",
      "Set `minSize` on panels that must stay usable, such as a navigation tree.",
      "Pass `sizes` and `onSizesChange` to persist the layout between visits.",
    ],
    dont: [
      "Don't wrap panels or handles in extra elements; they must be direct children.",
      "Don't use it for fixed layouts; Split or Grid are lighter.",
    ],
  },
  related: ["Split", "ScrollArea"],
});
