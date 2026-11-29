import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "Logo",
  category: "brand",
  description:
    "The brand logo as inline SVG. It draws with theme tokens, so it follows light, dark and any custom theme without separate image files.",
  a11y: [
    "Exposed as a single image named after the brand. Override with `label`.",
    'Pass label="" when the logo sits next to the brand name in text, so the name is not announced twice.',
    "When the logo is a home link, put it inside the <a>; the link takes its name from the logo.",
  ],
  usage: {
    do: [
      "Use `primary` when there is room and `mark` for small or square spaces.",
      "Use `mono` on coloured backgrounds, set to a text colour with enough contrast.",
      "Keep clear space of half the mark's height around the logo.",
    ],
    dont: [
      "Don't stretch, recolour or add effects to the logo.",
      "Don't render it below the minimum width in the brand book.",
    ],
  },
  related: ["Button"],
  playground: {},
});
