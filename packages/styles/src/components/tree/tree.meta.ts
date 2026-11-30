import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "Tree",
  category: "data-display",
  description:
    "A hierarchical list with expandable branches and single selection, for file browsers, navigation trees and nested categories.",
  parts: ["Tree", "TreeItem"],
  a11y: [
    "Implements the WAI-ARIA tree pattern: role=tree with role=treeitem items, aria-level, aria-expanded on branches and aria-selected on every item.",
    "The tree is one tab stop (roving tabindex). Arrow Up and Down move between visible items, Home and End jump to the first and last, Arrow Right expands a branch or enters it, Arrow Left collapses it or moves to the parent, Enter and Space select. In a right-to-left layout Arrow Left and Right swap.",
    "Type-ahead jumps to the next visible item whose label starts with the typed text; turn it off with `typeAhead={false}`.",
    "Name the tree with `aria-label` or `aria-labelledby`. Icons and the chevron are hidden from assistive technology, so the label must carry the meaning.",
    "Disabled items are announced as disabled and skipped by arrow-key navigation. Selected state uses system colours in forced-colors mode.",
    "Collapsed branches are not rendered, so they cost nothing and are not in the accessibility tree.",
  ],
  cssVars: {
    "--jp-tree-indent": "Indentation per level. Defaults to --jp-space-4.",
    "--jp-tree-radius": "Corner radius of an item. Defaults to --jp-radius-md.",
  },
  usage: {
    do: [
      "Use stable, unique `value`s; they key expansion and selection.",
      "Use `badge` for counts and `icon` to tell branches from leaves.",
    ],
    dont: [
      "Don't use Tree for site navigation with many links; a nested list of links is simpler for assistive technology.",
      "Don't put interactive controls inside an item's label.",
    ],
  },
  related: ["List", "Accordion", "Badge"],
});
