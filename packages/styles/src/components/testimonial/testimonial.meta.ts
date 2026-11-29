import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "Testimonial",
  category: "marketing",
  description:
    "A customer quote with author name, role, avatar and optional company logo. Large and centred on its own; use TestimonialGrid to show several as cards.",
  parts: ["Testimonial", "TestimonialGrid"],
  a11y: [
    "Built from figure, blockquote and figcaption, so the quote and its attribution are associated for assistive technology.",
    "The decorative opening quotation mark is generated in CSS with empty alternative text and is not read.",
    "Give avatar images an empty `alt` when the author's name is already shown, and give the company logo an accessible name only when the role does not name the company.",
  ],
  cssVars: {
    "--jp-testimonial-max": "Maximum width of a stand-alone Testimonial. Defaults to 48rem.",
    "--jp-testimonial-gap": "Gap between cards in a TestimonialGrid.",
    "--jp-testimonial-radius":
      "Corner radius of a card in a TestimonialGrid. Defaults to --jp-radius-xl.",
  },
  usage: {
    do: [
      "Quote a specific result in the customer's own words, and attribute it to a real person with a role.",
      "Use a single Testimonial to break up a long page and a TestimonialGrid for a wall of proof.",
    ],
    dont: [
      "Don't paraphrase the quote or attach one to someone who did not say it.",
      "Don't mix long and one-line quotes in one grid; the cards will look uneven.",
    ],
  },
  related: ["LogoCloud", "Marquee", "Card", "Blockquote"],
  playground: {
    props: { author: "Priya Raman", authorRole: "VP Engineering, Northwind" },
    children: "We cut our release time from a day to ten minutes.",
  },
});
