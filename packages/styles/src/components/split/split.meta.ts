import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "Split",
  category: "layout",
  description:
    "A two-pane layout with a main pane and an aside. The panes stack when the Split's own width drops below a threshold, so it adapts inside sidebars and dialogs as well as full pages.",
  parts: ["Split", "SplitMain", "SplitAside"],
  a11y: [
    'Main comes first in the DOM, so it is read and tabbed first; `asidePosition="start"` only changes the visual order.',
    'SplitAside is a plain <div>. Render complementary content as <aside> by wrapping it, or add role="complementary" and a label.',
  ],
  cssVars: {
    "--jp-split-gap": "Space between the panes. Set by the `gap` prop.",
  },
  usage: {
    do: ["Put the main content in SplitMain even when the aside is visually first."],
    dont: [
      "Don't use Split for more than two panes; use Grid, or ResizablePanels for user-sized panes.",
    ],
  },
  related: ["Grid", "Stack", "ResizablePanels"],
});
