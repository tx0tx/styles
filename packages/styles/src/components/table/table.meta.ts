import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "Table",
  category: "data-display",
  description:
    "A styled semantic HTML table for records such as invoices, team members or deployments. Server-safe, with density, striping, row hover, a sticky header and numeric alignment. For sorting, filtering, paging and selection use DataTable.",
  parts: [
    "Table",
    "TableCaption",
    "TableHeader",
    "TableBody",
    "TableFooter",
    "TableRow",
    "TableHead",
    "TableCell",
  ],
  a11y: [
    "Renders native table elements, so screen readers announce rows, columns and header associations with no ARIA.",
    "Table wraps the <table> in a focusable region (tabindex 0) named by `scrollLabel`, so keyboard users can scroll wide tables with the arrow keys.",
    'Name the table with a TableCaption or `aria-label`. TableHead defaults to scope="col"; use scope="row" for a header cell at the start of a body row.',
    "Selection tint is not an accessible state on its own: pair `selected` rows with a checkbox that carries the state, and set `aria-sort` on sortable TableHead cells.",
  ],
  cssVars: {
    "--jp-table-radius": "Corner radius of the wrapper. Defaults to --jp-radius-md.",
    "--jp-table-cell-padding-block":
      "Vertical cell padding. Defaults to the value set by `density`.",
    "--jp-table-cell-padding-inline":
      "Horizontal cell padding. Defaults to the value set by `density`.",
  },
  usage: {
    do: [
      "Use `numeric` on amounts, counts and durations so digits line up.",
      "Give the wrapper a height through `wrapperProps` when you use `stickyHeader`.",
    ],
    dont: [
      "Don't use a table for layout; use Grid or Stack.",
      "Don't hide the caption and the label both: a table with no name is hard to find with a screen reader.",
    ],
  },
  related: ["DataTable", "Card", "ScrollArea"],
});
