import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "Inline",
  category: "layout",
  description:
    "A horizontal flex row that wraps, with token-based gap, alignment and distribution. Use it for button groups, tag lists and toolbars.",
  parts: ["Inline"],
  a11y: [
    "Renders a plain <div>; DOM order is the reading and tab order, so don't rely on wrapping to reorder content.",
    'Add role="group" and an aria-label when the row is a set of related controls.',
  ],
  cssVars: {
    "--jp-inline-gap": "Space between children. Set by the `gap` prop.",
  },
  usage: {
    do: ['Use `justify="between"` to push a title and its actions to opposite ends.'],
    dont: ["Don't use Inline for equal-width columns; use Grid."],
  },
  related: ["Stack", "Grid"],
  playground: { children: "Inline content" },
});
