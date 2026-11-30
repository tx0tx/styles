import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "BrandSection",
  category: "brand",
  description:
    "A labelled section of a brand book or guidelines page: a ruled heading that can be linked to, an optional lead and the content.",
  parts: ["BrandSection"],
  a11y: [
    "A <section> named by its heading through aria-labelledby, so it is a region landmark.",
    "Pick `level` to fit the page outline; keep `id` unique on the page.",
  ],
  cssVars: {
    "--jp-brand-section-gap": "Space after the section. Defaults to --jp-space-12.",
  },
  usage: {
    do: ["Give every section an id so the brand book can deep-link to it."],
    dont: ["Don't use it for marketing page bands; use Section."],
  },
  related: ["Section", "PageHeader", "Heading"],
  playground: {
    props: { id: "playground-section", title: "Clear space" },
    children: "Keep empty space equal to half the mark's height on every side.",
  },
});
