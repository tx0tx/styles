import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "Footer",
  category: "navigation",
  description:
    "A site footer with a brand slot, titled columns of links and a legal row. It has no client code, so it renders in server components.",
  parts: ["Footer", "FooterColumn", "FooterBottom"],
  a11y: [
    "Footer renders a <footer>, which is the page's contentinfo landmark when it is not inside another sectioning element.",
    "Each FooterColumn is a <nav> named by its title, so screen-reader users can jump between columns by landmark.",
    "Column titles are real headings; set `headingLevel` so they fit the page outline.",
    "Links come from the caller: use Link so external links announce that they open a new tab.",
  ],
  cssVars: {
    "--jp-footer-padding-block": "Vertical padding. Defaults to --jp-space-12.",
    "--jp-footer-padding-inline": "Horizontal padding. Defaults to --jp-space-6.",
  },
  usage: {
    do: [
      "Group links under short column titles such as Product, Company and Legal.",
      "Put copyright and legal links in FooterBottom, after the columns.",
    ],
    dont: [
      "Don't repeat the whole primary navigation; link the pages people look for at the end of a page.",
      "Don't nest it inside <main>; it belongs beside it so it stays the contentinfo landmark.",
    ],
  },
  related: ["Navbar", "AppShell", "Link"],
});
