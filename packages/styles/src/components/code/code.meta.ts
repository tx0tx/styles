import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "Code",
  category: "typography",
  description:
    "Inline code for commands, identifiers, file names and values that appear inside a sentence.",
  parts: ["Code"],
  a11y: [
    "Renders a native <code> element; screen readers read it as ordinary text, so don't rely on the monospace look alone to convey meaning.",
    "Long values wrap instead of overflowing the line.",
  ],
  cssVars: {
    "--jp-code-radius": "Corner radius. Defaults to --jp-radius-sm.",
  },
  usage: {
    do: ["Use it for short snippets inside text, such as `npm install`."],
    dont: ["Don't use it for multi-line blocks; use a preformatted code block."],
  },
  related: ["Kbd", "Prose"],
  playground: { children: "pnpm install" },
});
