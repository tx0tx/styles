import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "Card",
  category: "data-display",
  description:
    "A surface that groups related content and actions: a summary, a form section, a list item with detail.",
  parts: ["Card", "CardHeader", "CardTitle", "CardDescription", "CardContent", "CardFooter"],
  a11y: [
    "CardTitle renders a real heading; set `level` so it fits the page outline.",
    "Card has no role. When the card is a landmark, render it inside <section aria-labelledby> or <article>.",
    "For a fully clickable card, put one link in the title and set `interactive`; do not nest buttons inside a link.",
  ],
  cssVars: {
    "--jp-card-radius": "Corner radius. Defaults to --jp-radius-lg.",
    "--jp-card-padding": "Inner spacing used when `padding` is `md`.",
  },
  usage: {
    do: ["Use `elevated` for content that floats above the page, `filled` for quiet grouping."],
    dont: ["Don't nest cards more than one level deep."],
  },
  related: ["Badge", "Button"],
  playground: {
    props: { style: { padding: "1.5rem", maxWidth: "20rem" } },
    children: "A surface for related content.",
  },
});
