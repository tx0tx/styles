import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "FAQ",
  category: "marketing",
  description:
    "A list of frequently asked questions as native disclosures, in a single column or beside the title in two columns.",
  parts: ["FAQ"],
  a11y: [
    "Each question is a native `summary` inside `details`, so Enter and Space toggle it, the open state is announced, and the answer is found by in-page search.",
    "The plus marker is decorative and hidden from assistive technology; it rotates as a second, non-colour cue for the open state.",
    "The title is a real heading; set `level` to fit the page outline.",
    "Questions have a visible focus ring. Set `group` for exclusive behaviour, which browsers without support simply ignore.",
  ],
  cssVars: {
    "--jp-faq-padding": "Vertical padding of the section.",
  },
  usage: {
    do: [
      "Write questions the way visitors ask them and answer in the first sentence.",
      "Use `two-column` for six or more questions; a short list reads better in one column.",
    ],
    dont: [
      "Don't hide critical information, such as pricing limits, only inside an answer.",
      "Don't put interactive forms inside an answer.",
    ],
  },
  related: ["CTA", "PricingTable", "Accordion"],
  playground: {
    props: {
      title: "Questions, answered",
      layout: "single",
      items: [{ question: "Is there a free plan?", answer: "Yes, for up to three projects." }],
    },
  },
});
