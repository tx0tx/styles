import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "Container",
  category: "layout",
  description:
    "A centred, max-width wrapper with inline padding. Use it to give page content a readable line length at every viewport width.",
  parts: ["Container"],
  a11y: [
    "Renders a plain <div> with no role, so it adds nothing to the accessibility tree.",
    "Wrap it in <main> or <section> when the content needs a landmark.",
  ],
  cssVars: {
    "--jp-container-max": "Maximum inline size. Overrides the width chosen by `size`.",
    "--jp-container-padding": "Inline padding. Set by the `padding` prop.",
  },
  usage: {
    do: ["Nest a Container inside full-bleed Sections so backgrounds reach the viewport edge."],
    dont: ["Don't nest Containers; the inner one only adds padding."],
  },
  related: ["Section", "Stack"],
  playground: { children: "Content with a readable line length." },
});
