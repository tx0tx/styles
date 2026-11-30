import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "DescriptionList",
  category: "data-display",
  description:
    "A native description list of terms and details for record properties, settings summaries and metadata. Use `stacked` in narrow containers.",
  parts: ["DescriptionList", "DescriptionTerm", "DescriptionDetails"],
  a11y: [
    "Renders <dl>, <dt> and <dd>, which assistive technology announces as a list of term and definition pairs.",
    "Keep terms and details as direct children of the list, in order. Screen readers rely on that pairing.",
    "Dividers are decoration; the pairing does not depend on them.",
    "Server-safe: no client JavaScript.",
  ],
  usage: {
    do: [
      "Give one term one set of details in `horizontal`; use `stacked` when a term has several details.",
      "Use it instead of a two-column table when the data is a record, not a grid.",
    ],
    dont: [
      "Don't wrap entries in <div>s: the horizontal layout expects terms and details as direct children.",
    ],
  },
  related: ["List", "Card"],
  playground: { props: { layout: "horizontal", dividers: true, style: { maxWidth: "32rem" } } },
});
