import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "Stack",
  category: "layout",
  description:
    "A vertical flex column with token-based spacing and optional dividers. Use it for forms, card bodies and any top-to-bottom flow.",
  parts: ["Stack"],
  a11y: [
    "Renders a plain <div>; visual order always matches DOM order, so reading order is unchanged.",
    "Dividers are borders on the children, not elements, so screen readers do not announce them.",
  ],
  cssVars: {
    "--jp-stack-gap": "Space between children. Set by the `gap` prop.",
    "--jp-stack-divider-color": "Colour of the dividers. Defaults to --jp-color-border.",
  },
  usage: {
    do: ["Use `gap` steps from the space scale instead of margins on children."],
    dont: ["Don't use dividers to separate list items that already have semantic list markup."],
  },
  related: ["Inline", "Grid", "Divider"],
  playground: { children: "Stacked content" },
});
