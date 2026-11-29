import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "Blockquote",
  category: "typography",
  description:
    "A quotation set apart with a leading rule, with an optional citation part for the source.",
  parts: ["Blockquote", "BlockquoteCitation"],
  a11y: [
    "Renders a native <blockquote>; screen readers announce it as a quote.",
    "For a quote from a web source, pass its address in the `cite` attribute.",
    "BlockquoteCitation renders a <footer>; the leading dash is decorative CSS, so write the name of the source in the content.",
  ],
  cssVars: {
    "--jp-blockquote-border-width": "Width of the leading rule. Defaults to --jp-space-1.",
  },
  usage: {
    do: ["Put the quote text in paragraphs and the attribution in BlockquoteCitation."],
    dont: ["Don't use it purely for indentation or callouts."],
  },
  related: ["Prose", "Text"],
  playground: { children: "Simplicity is the ultimate sophistication." },
});
