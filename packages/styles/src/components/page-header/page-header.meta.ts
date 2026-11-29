import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "PageHeader",
  category: "layout",
  description:
    "The title area at the top of a page: an optional breadcrumb, a heading, a description, meta information and an actions slot.",
  parts: ["PageHeader"],
  a11y: [
    "The title is a real heading (h1 by default). Use one h1 per page and lower `level` for headers inside sections.",
    "Renders a <header>. Inside <main> or <section> it has no landmark role, so it does not duplicate the page banner.",
    'The breadcrumb slot is passed through as-is; wrap it in <nav aria-label="Breadcrumb"> yourself.',
    "Actions come after the title in the DOM, so keyboard users reach the page heading before its controls.",
  ],
  cssVars: {
    "--jp-page-header-heading-basis":
      "Width at which the actions wrap below the title. Defaults to 20rem.",
  },
  usage: {
    do: ["Put the single most important action first in `actions`."],
    dont: ["Don't put long content in `meta`; keep it to badges, dates and counts."],
  },
  related: ["Section", "Stack", "Inline"],
});
