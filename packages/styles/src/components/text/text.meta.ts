import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "Text",
  category: "typography",
  description:
    "Body text with size, tone and weight from the design tokens, plus single-line truncation and multi-line clamping.",
  parts: ["Text"],
  a11y: [
    "Choose `as` for meaning: `strong` and `em` convey emphasis, `label` needs `htmlFor` pointing at a control.",
    "Tone is never the only signal; pair success, warning and danger text with words or icons.",
    "Truncated text hides content visually only; give it a `title` or a full-text alternative when the end matters.",
  ],
  usage: {
    do: ["Use `muted` for secondary copy and `subtle` for hints, not for essential content."],
    dont: ['Don\'t use `as="div"` for text that is really a paragraph.'],
  },
  related: ["Heading", "Lead", "Prose"],
  playground: {
    props: { size: "md", tone: "default" },
    children: "Changes are saved automatically.",
  },
});
