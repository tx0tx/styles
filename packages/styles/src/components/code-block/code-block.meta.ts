import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "CodeBlock",
  category: "data-display",
  description:
    "Multi-line code with an optional filename bar, line numbers, highlighted lines, a wrap toggle and a copy button. It bundles no syntax highlighter: pass plain text, or tokens you produced yourself.",
  parts: ["CodeBlock"],
  a11y: [
    "The code scrolls inside a focusable region named by `title` (or `regionLabel`), so keyboard users can scroll long or wide code with the arrow keys.",
    "Line numbers are hidden from assistive technology and excluded from text selection, so copying yields clean code.",
    "A highlighted line gets an accent bar and background; the bar is a shape cue, not colour alone, and in forced-colors mode it uses the Highlight system colour.",
    "The wrap button exposes its state with aria-pressed. The copy button announces success or failure in a live region.",
    "Syntax colours from your own tokenizer must have enough contrast on --jp-color-bg-subtle in both colour schemes.",
  ],
  cssVars: {
    "--jp-code-block-radius": "Corner radius. Defaults to --jp-radius-lg.",
  },
  usage: {
    do: [
      "Pass tokenised code as one child per line: <span>keyword</span> spans inside a fragment or span per line.",
      "Use `copyValue` to copy a command without its prompt character.",
    ],
    dont: [
      "Don't pass HTML strings; there is no innerHTML. Pass React nodes.",
      "Don't use it for a short inline snippet; use Code.",
    ],
  },
  related: ["Code", "CopyButton", "Kbd"],
  playground: {
    props: { lineNumbers: true, wrapToggle: true, title: "install.sh" },
    children: "pnpm add @jplimack/styles",
  },
});
