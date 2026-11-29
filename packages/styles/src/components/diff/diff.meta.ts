import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "Diff",
  category: "data-display",
  description:
    "A line-by-line comparison of two texts in a unified or side-by-side view, with line numbers and +/- markers. Use it for config changes, document revisions and review summaries.",
  parts: ["Diff"],
  a11y: [
    'Colour is never the only signal: every changed line carries a visible + or - marker, and screen readers hear "Added:" or "Removed:" before it. Translate both through `addedLabel` and `removedLabel`.',
    "The diff scrolls inside a focusable region named by `label`, so keyboard users can scroll wide lines.",
    "Line numbers and markers are excluded from text selection, so copying a selection yields only the text.",
    "In forced-colors mode changed lines are underlined (wavy for removals) because backgrounds are dropped.",
    "Server-safe: no client JavaScript.",
  ],
  cssVars: {
    "--jp-diff-radius": "Corner radius. Defaults to --jp-radius-lg.",
  },
  usage: {
    do: [
      "Use `split` on wide screens and `unified` in narrow containers.",
      'Give each diff a specific `label`, such as "Changes to nginx.conf".',
    ],
    dont: ["Don't diff very large files in the browser; compute and paginate on the server."],
  },
  related: ["CodeBlock", "Code"],
  playground: {
    props: {
      oldText: "port: 80\nhost: localhost\n",
      newText: "port: 8080\nhost: localhost\ntls: true\n",
    },
  },
});
