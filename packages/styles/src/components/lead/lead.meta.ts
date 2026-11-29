import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "Lead",
  category: "typography",
  description:
    "A larger introductory paragraph that sits under a page or section heading and summarises what follows.",
  parts: ["Lead"],
  a11y: [
    "Renders a plain paragraph with no extra semantics; place it directly after the heading it introduces.",
    "The muted colour keeps AA contrast on the page background in both schemes.",
  ],
  cssVars: {
    "--jp-lead-size": "Font size. Defaults to --jp-text-xl.",
  },
  usage: {
    do: ["Use one lead per page or section, right after its heading."],
    dont: ["Don't stack several leads or use one for body copy."],
  },
  related: ["Heading", "Text"],
  playground: { children: "Everything you need to understand how billing works, in one place." },
});
