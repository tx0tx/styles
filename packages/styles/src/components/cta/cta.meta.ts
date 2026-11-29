import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "CTA",
  category: "marketing",
  description:
    "A call-to-action band with a headline, one supporting line and actions, in a quiet, accent or inverted tone.",
  parts: ["CTA"],
  a11y: [
    "The title is a real heading; set `level` to fit the page outline.",
    "The band is a section without a landmark name; add `aria-labelledby` only if you want it listed as a region.",
    'On `accent` and `inverted` tones the text uses the matching foreground token, so contrast holds in light and dark; pick Buttons that contrast with the panel (for example `tone="neutral"`).',
    "Under forced colours the panel falls back to the system canvas with a visible border.",
  ],
  cssVars: {
    "--jp-cta-padding": "Vertical space around the panel.",
    "--jp-cta-radius": "Corner radius of the panel. Defaults to --jp-radius-xl.",
  },
  usage: {
    do: [
      "Ask for one thing, with a primary action that says what happens next.",
      'Use `align="start"` for a banner near the end of a page and `center` for a final ask.',
    ],
    dont: ["Don't stack more than two actions.", "Don't place two CTA bands next to each other."],
  },
  related: ["Hero", "Newsletter", "Button", "Section"],
  playground: { props: { title: "Ready when you are", tone: "subtle", align: "center" } },
});
