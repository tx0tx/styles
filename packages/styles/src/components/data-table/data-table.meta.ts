import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "DataTable",
  category: "data-display",
  description:
    "A data grid for records with sorting, search, per-column filters, paging, row selection, loading and empty states, and optional row virtualisation. Describe columns with a plain list; no TanStack knowledge needed.",
  parts: ["DataTable"],
  a11y: [
    "Built on the semantic Table parts, so headers, rows and cells keep native table semantics.",
    "Sortable headers contain a button and carry aria-sort (ascending, descending or none). Click to cycle ascending, descending, off; Shift-click adds a secondary sort.",
    "The header checkbox selects every row on the current page and shows the mixed state when only some are selected. Row checkboxes are named by `labels.selectRow`.",
    "While `loading` the table has aria-busy and a status region announces `labels.loading`. Skeleton rows are hidden from assistive technology.",
    "With `virtualize`, the table sets aria-rowcount to the full row count and each rendered row sets aria-rowindex, so screen readers report the true position even though most rows are not in the DOM.",
    "The scroll wrapper is keyboard focusable and named by `labels.scrollRegion`. Translate every built-in string through `labels`.",
    "Paging controls are a Pagination landmark named by `labels.pagination`; page buttons are named by `labels.pageButton` and the current page carries aria-current.",
  ],
  cssVars: {
    "--jp-table-radius": "Corner radius of the table wrapper. Defaults to --jp-radius-md.",
    "--jp-table-cell-padding-block":
      "Vertical cell padding. Defaults to the value set by `density`.",
    "--jp-table-cell-padding-inline":
      "Horizontal cell padding. Defaults to the value set by `density`.",
  },
  usage: {
    do: [
      "Define `columns` and `data` outside the component, or memoise them; new arrays on every render reset paging.",
      "Pass `getRowId` with a stable id so selection survives sorting, filtering and paging.",
      "Use `virtualize` with `rowHeight` and `maxHeight` for thousands of rows instead of paging.",
    ],
    dont: [
      "Don't put wrapping content in cells when `virtualize` is on; rows have a fixed height.",
      "Don't use DataTable for a handful of static rows; use Table.",
    ],
  },
  related: ["Table", "SearchInput", "Checkbox", "Select", "EmptyState", "Skeleton", "Pagination"],
});
