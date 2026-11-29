import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "ButtonGroup",
  category: "actions",
  description:
    "Places related buttons together. Set `attached` to fuse them into one segmented control with shared borders. For a pressed/unpressed choice use ToggleGroup instead.",
  a11y: [
    'Renders role="group"; `aria-label` is required so screen readers announce what the buttons have in common.',
    "Each child stays an independent button in the tab order; the group adds no arrow-key behaviour.",
    "Visual order follows DOM order, including in right-to-left layouts, where the attached corners flip.",
  ],
  cssVars: {
    "--jp-button-group-gap": "Space between buttons when not attached. Defaults to --jp-space-2.",
  },
  usage: {
    do: [
      "Use the same variant and size for every button in an attached group.",
      'Use orientation="vertical" for narrow sidebars.',
    ],
    dont: [
      "Don't mix a primary action with unrelated secondary actions in one attached group.",
      "Don't attach more than about five buttons; use a menu or ToggleGroup.",
    ],
  },
  related: ["Button", "IconButton", "SplitButton", "ToggleGroup"],
  playground: { props: { "aria-label": "Document actions", attached: true } },
});
