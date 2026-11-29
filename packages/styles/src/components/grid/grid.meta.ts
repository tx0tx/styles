import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "Grid",
  category: "layout",
  description:
    "A CSS grid with a fixed column count or an auto-fit mode driven by a minimum item width. Use it for card galleries, dashboards and form columns.",
  parts: ["Grid"],
  a11y: [
    "Renders a plain <div>; items keep DOM order, which is the reading and tab order.",
    "Grid does not reorder items. Don't rely on column count to change meaning.",
  ],
  cssVars: {
    "--jp-grid-gap": "Space between rows and columns. Set by the `gap` prop.",
    "--jp-grid-columns": "Column count in fixed mode. Set by the `columns` prop.",
    "--jp-grid-min-item": "Minimum item width in auto mode. Set by the `minItemWidth` prop.",
  },
  usage: {
    do: [
      "Use `minItemWidth` for card galleries so the column count follows the available width.",
      "Use `columns` when the design needs an exact count, such as a 12-column layout.",
    ],
    dont: ["Don't set both `columns` and `minItemWidth`; `minItemWidth` wins."],
  },
  related: ["Stack", "Inline", "Split"],
  playground: { props: { columns: 3 }, children: "Grid item" },
});
