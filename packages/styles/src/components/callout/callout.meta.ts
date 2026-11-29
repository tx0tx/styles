import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "Callout",
  category: "feedback",
  description:
    "An editorial note, tip or warning for documentation and long-form content. It is static content, not a live message; use Alert for feedback about what just happened.",
  parts: ["Callout"],
  a11y: [
    'Renders role="note" and is not a live region, so nothing is announced when it appears.',
    'The tone is shown by colour and icon only, so state it in the title ("Tip", "Warning") or in the text; the icon is hidden from assistive technology.',
    "It renders no heading, so it does not disturb the page outline. Use real headings in the content if you need them.",
    "Server-safe: no client JavaScript.",
  ],
  cssVars: {
    "--jp-callout-radius": "Corner radius. Defaults to --jp-radius-md.",
  },
  usage: {
    do: [
      "Use `warning` and `danger` sparingly so they keep their weight.",
      "Start the title with the kind of note: Tip, Note, Warning.",
    ],
    dont: [
      "Don't use a Callout for errors from a user action; use Alert.",
      "Don't put long sections of content inside; keep it to a few sentences.",
    ],
  },
  related: ["Alert", "Banner"],
  playground: { props: { title: "Note" }, children: "Tokens are read at runtime, not build time." },
});
