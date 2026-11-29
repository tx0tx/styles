import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "Heading",
  category: "typography",
  description:
    "A heading whose semantic level (h1 to h6) is chosen separately from its visual size, so the document outline and the design can each be right.",
  parts: ["Heading"],
  a11y: [
    "Renders a real heading element; screen reader users navigate by level, so keep levels in order and never skip one to get a size.",
    "Use `size` to change appearance without touching the outline.",
    "Exactly one h1 per page is the usual convention; the caller decides.",
  ],
  cssVars: {
    "--jp-heading-weight": "Font weight. Defaults to --jp-weight-semibold.",
  },
  usage: {
    do: [
      "Pick `level` from the page outline, then `size` from the layout.",
      "Use `balance` on short, centred headings that may wrap.",
    ],
    dont: ["Don't pick a level because it looks right; use `size` instead."],
  },
  related: ["Text", "Lead"],
  playground: { props: { level: 2 }, children: "Ship faster with fewer surprises" },
});
