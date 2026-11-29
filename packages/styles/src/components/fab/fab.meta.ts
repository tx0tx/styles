import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "Fab",
  category: "actions",
  description:
    "A floating action button pinned to a corner of the viewport for the one primary action of a screen, such as compose or add. Use `extended` to show the label beside the icon.",
  a11y: [
    "`label` is required: it is the visible text when `extended` and the aria-label otherwise, so the button always has an accessible name.",
    "It is a real button in the DOM at the position you render it. Fixed positioning does not change tab order, so render it last in the page if it should be the last stop.",
    "Corners are logical (`end` follows reading direction), so they flip in right-to-left layouts.",
    "Make sure it does not cover content or other controls at small sizes and at 400% zoom.",
  ],
  cssVars: {
    "--jp-fab-radius": "Corner radius. Defaults to --jp-radius-full.",
    "--jp-fab-offset": "Distance from the viewport edges. Defaults to --jp-space-6.",
  },
  usage: {
    do: [
      "Use at most one per screen, for the most common action.",
      "Prefer the extended form when the icon alone could be ambiguous.",
    ],
    dont: [
      "Don't use it for destructive actions.",
      "Don't use several; a toolbar or SplitButton scales better.",
    ],
  },
  related: ["Button", "IconButton"],
  playground: { props: { label: "New message", position: "static" } },
});
