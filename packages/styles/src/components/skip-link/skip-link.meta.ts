import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "SkipLink",
  category: "navigation",
  description:
    "A link that is invisible until a keyboard user tabs to it, then jumps past repeated navigation to the main content. Put it first in the page.",
  a11y: [
    "It must be the first focusable element on the page, so one Tab press reveals it.",
    "The target element needs the matching `id` and `tabIndex={-1}` so focus actually moves there in every browser; AppShellMain does both.",
    "It is positioned off-screen, not display:none, so it stays in the tab order and is announced as a link.",
    "The label is its children; translate it with the rest of the UI.",
  ],
  cssVars: {
    "--jp-skip-link-radius": "Corner radius. Defaults to --jp-radius-md.",
  },
  usage: {
    do: [
      "Render one per page, before the header.",
      "Point it at the element that holds the page's primary content.",
    ],
    dont: [
      "Don't hide it with display:none or visibility:hidden; keyboard users could never reach it.",
    ],
  },
  related: ["AppShell", "VisuallyHidden"],
  playground: { props: { targetId: "main" }, children: "Skip to main content" },
});
