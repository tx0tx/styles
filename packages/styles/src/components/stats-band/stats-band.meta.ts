import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "StatsBand",
  category: "marketing",
  description:
    "A band of large numbers with short labels, two per row on narrow widths and one divided row when wide.",
  parts: ["StatsBand"],
  a11y: [
    "Figures are a description list: each label is the term and each number its value, so a screen reader announces them as pairs.",
    'The number is shown above its label visually but follows it in reading order; write labels that make sense before the number, such as "Uptime, last 12 months".',
    "Numbers are static text; if they animate on scroll, respect `prefers-reduced-motion` and keep the final value in the markup.",
  ],
  cssVars: {
    "--jp-stats-band-padding": "Vertical padding of the band.",
  },
  usage: {
    do: [
      "Use real, dated figures and say what they cover in the label.",
      "Keep to three or four stats so the single-row layout stays legible.",
    ],
    dont: [
      "Don't put sentences in the value; it should be a number and a unit.",
      "Don't mix scales, such as a percentage next to a count of millions, without labels that explain them.",
    ],
  },
  related: ["LogoCloud", "Testimonial", "FeatureGrid"],
  playground: {
    props: {
      tone: "default",
      stats: [
        { value: "99.99%", label: "Uptime" },
        { value: "4,000+", label: "Teams" },
      ],
    },
  },
});
