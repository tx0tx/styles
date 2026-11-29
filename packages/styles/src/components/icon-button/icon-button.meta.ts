import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "IconButton",
  category: "actions",
  description:
    "A square or round button that shows a single icon. It is a Button underneath, so it shares the variant, tone and size vocabulary and its loading and disabled behaviour.",
  a11y: [
    "`aria-label` is required in the type: with no visible text it is the button's only accessible name.",
    'Name the action ("Delete comment"), not the icon ("Trash").',
    "Loading replaces the icon with a spinner, sets aria-busy and keeps the button focusable.",
    "Use a Tooltip when the icon alone may be ambiguous to sighted users.",
  ],
  cssVars: {
    "--jp-icon-button-radius": "Corner radius of the square shape. Defaults to --jp-radius-md.",
    "--jp-button-radius": "Inherited from Button; the round shape ignores it.",
  },
  usage: {
    do: [
      "Use for familiar, single-meaning actions such as close, edit or copy.",
      'Use shape="round" for toolbars and floating controls, square for dense tables.',
    ],
    dont: [
      "Don't rely on the icon alone for a destructive action; add a confirmation.",
      "Don't put text inside; use Button with startIcon instead.",
    ],
  },
  related: ["Button", "CopyButton", "Fab"],
  playground: { props: { "aria-label": "Add item" } },
});
