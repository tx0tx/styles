import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "Marquee",
  category: "marketing",
  description:
    "Content that scrolls endlessly along one line, for logos, quotes or tags. It pauses on hover and focus and becomes a static wrapping row for people who prefer reduced motion.",
  parts: ["Marquee"],
  a11y: [
    "The loop needs a second copy of the content. That copy is `aria-hidden` and `inert`, so screen readers read each item once and its links and buttons are not in the tab order.",
    "Motion pauses while the pointer is over the marquee or focus is inside it. Moving content that lasts more than five seconds should also be stoppable by keyboard and touch users, which a CSS-only component cannot offer; use Marquee for decoration or supplementary content only, never for information people must read.",
    "With `prefers-reduced-motion: reduce` there is no animation: items wrap in a centred static row and the duplicate is removed from the layout.",
    'The root is a group; give it an `aria-label` that says what the items are, such as "Customers".',
    "Items are a list, so the count is announced once.",
  ],
  cssVars: {
    "--jp-marquee-duration": "Time of one pass. Overrides `speed`.",
    "--jp-marquee-gap": "Space between items. Defaults to --jp-space-12.",
  },
  usage: {
    do: [
      "Use it for customer logos or short social proof that is also available elsewhere on the page.",
      "Keep items similar in height and give the root an `aria-label`.",
    ],
    dont: [
      "Don't put essential content, forms or long text in a marquee.",
      "Don't run two marquees close together in opposite directions; it reads as noise.",
    ],
  },
  related: ["LogoCloud", "Testimonial", "StatsBand"],
  playground: {
    props: { direction: "left", speed: "normal", "aria-label": "Highlights" },
    children: "Ship faster",
  },
});
