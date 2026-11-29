import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "List",
  category: "typography",
  description:
    "Ordered, unordered or unmarked lists with adjustable spacing, and list items that can carry a leading icon.",
  parts: ["List", "ListItem"],
  a11y: [
    "Renders native <ul> or <ol> so screen readers announce the item count and position.",
    'A list with `marker="none"` keeps an explicit list role, because Safari otherwise drops list semantics when the markers are removed.',
    "ListItem icons are decorative and hidden from assistive technology; the item text must carry the meaning.",
    "Use `ordered` only when sequence matters.",
  ],
  cssVars: {
    "--jp-list-indent": "Inline start padding of a marked list. Defaults to --jp-space-6.",
  },
  usage: {
    do: ['Use `spacing="relaxed"` for items that are full sentences.'],
    dont: ['Don\'t use `marker="none"` for navigation; use a navigation component.'],
  },
  related: ["Text", "Prose"],
  playground: { props: { ordered: false, spacing: "normal" } },
});
