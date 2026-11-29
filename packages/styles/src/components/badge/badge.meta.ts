import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "Badge",
  category: "data-display",
  description:
    "A short, non-interactive label for a status, category or count. Use it beside the thing it describes.",
  a11y: [
    "Colour is never the only signal: the badge text must state the status in words.",
    'Renders a <span> with no role. For a live-updating status, wrap it in an element with role="status".',
    "All tone and variant combinations meet WCAG AA contrast in both colour schemes.",
  ],
  cssVars: {
    "--jp-badge-radius": "Corner radius. Defaults to a full pill.",
  },
  usage: {
    do: [
      "Keep the label to one or two words.",
      "Use `dot` for live states such as Online or Recording.",
    ],
    dont: ["Don't make a badge clickable; use a Button or a link instead."],
  },
  related: ["Button"],
  playground: { children: "Active" },
});
