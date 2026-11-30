import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "ToggleGroup",
  category: "actions",
  description:
    "A set of toggle buttons that share selection. Single-select works like a segmented control; `multiple` suits formatting toolbars. Built on Base UI ToggleGroup.",
  parts: ["ToggleGroup", "ToggleGroupItem"],
  a11y: [
    'Renders role="group"; name it with `aria-label` or `aria-labelledby`.',
    "The group is a single tab stop; arrow keys (following `orientation`) move focus between items, and Space or Enter toggles the focused item.",
    "Each item exposes aria-pressed. In single mode pressing the pressed item releases it, leaving nothing selected.",
    "Icon-only items need an `aria-label`.",
    "In forced-colors mode pressed items use the system Highlight colours.",
  ],
  cssVars: {
    "--jp-toggle-group-gap": "Space between items for the ghost variant. Defaults to --jp-space-1.",
    "--jp-toggle-radius": "Corner radius of each item, inherited from Toggle.",
  },
  usage: {
    do: [
      "Use single mode for mutually exclusive views such as list, grid and board.",
      "Use `multiple` for independent options such as bold, italic and underline.",
    ],
    dont: [
      "Don't use for navigation between pages or routes; use Tabs.",
      "Don't use a single-mode group when exactly one value must always be selected; use RadioGroup.",
    ],
  },
  related: ["Toggle", "ButtonGroup", "Tabs"],
  playground: { props: { "aria-label": "Layout", defaultValue: ["list"] } },
});
